const fs = require('fs');
let code = fs.readFileSync('src/store.tsx', 'utf8');

const target = `  const requestWithdrawal = async (
    amount: number,
    bankDetails: { bankName: string; accountNumber: string; accountName?: string },
  ): Promise<{ success: boolean; message?: string }> => {
    if (!currentUser) return { success: false, message: "Not logged in" };
    if (currentUser.withdrawalRestricted) {
      return { success: false, message: "Withdrawals are temporarily restricted for this account." };
    }
    if (amount > currentUser.balance) {
      return { success: false, message: "Insufficient balance" };
    }
    const { error } = await supabase.from('users').update({ balance: currentUser.balance - amount }).eq('id', currentUser.id);
    if (error) {
       return { success: false, message: "Withdrawal failed" };
    }

    // Deduct pending requested withdrawal
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id ? { ...u, balance: u.balance - amount } : u,
      ),
    );
    setCurrentUser((prev) =>
      prev ? { ...prev, balance: prev.balance - amount } : prev,
    );`;

const replacement = `  const requestWithdrawal = async (
    amount: number,
    bankDetails: { bankName: string; accountNumber: string; accountName?: string },
  ): Promise<{ success: boolean; message?: string }> => {
    if (!currentUser || (window as any).isWithdrawing) return { success: false, message: "Not logged in or request pending" };
    (window as any).isWithdrawing = true;
    try {
      if (currentUser.withdrawalRestricted) {
        return { success: false, message: "Withdrawals are temporarily restricted for this account." };
      }
      const { data: latestUser } = await supabase.from('users').select('balance').eq('id', currentUser.id).single();
      const currentBalance = Number(latestUser?.balance || currentUser.balance || 0);

      if (amount > currentBalance) {
        return { success: false, message: "Insufficient balance" };
      }
      
      const newBalance = currentBalance - amount;
      const { error } = await supabase.from('users').update({ balance: newBalance }).eq('id', currentUser.id);
      if (error) {
         return { success: false, message: "Withdrawal failed" };
      }

      // Deduct pending requested withdrawal safely
      setUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id ? { ...u, balance: newBalance } : u,
        ),
      );
      setCurrentUser((prev) =>
        prev ? { ...prev, balance: newBalance } : prev,
      );`;

code = code.replace(target, replacement);

const target2 = `    setTransactions((prev) => [...prev, dbTx]);
    return { success: true };
  };`;

const replacement2 = `    setTransactions((prev) => [...prev, dbTx]);
    return { success: true };
    } finally {
      (window as any).isWithdrawing = false;
    }
  };`;
code = code.replace(target2, replacement2);
fs.writeFileSync('src/store.tsx', code);
