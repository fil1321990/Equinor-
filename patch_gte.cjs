const fs = require('fs');
let store = fs.readFileSync('src/store.tsx', 'utf8');

const targetInvest = `      if (amount > currentBalance) {
        alert("Insufficient balance for investment.");
        return;
      }

      const { error: balanceError } = await supabase.from('users').update({ balance: currentBalance - amount }).eq('id', currentUser.id);`;

const replaceInvest = `      if (amount > currentBalance) {
        alert("Insufficient balance for investment.");
        return;
      }

      const { data: bData, error: balanceError } = await supabase.from('users')
        .update({ balance: currentBalance - amount })
        .eq('id', currentUser.id)
        .gte('balance', amount) // Atomic-like lock to prevent negative balance
        .select().single();
        
      if (!bData) {
         alert("Transaction failed due to concurrent update or insufficient balance.");
         return;
      }`;


const targetWithdraw = `      if (amount > currentBalance) {
        return { success: false, message: "Insufficient balance" };
      }
      
      const newBalance = currentBalance - amount;
      const { error } = await supabase.from('users').update({ balance: newBalance }).eq('id', currentUser.id);`;

const replaceWithdraw = `      if (amount > currentBalance) {
        return { success: false, message: "Insufficient balance" };
      }
      
      const newBalance = currentBalance - amount;
      const { data: wData, error } = await supabase.from('users')
        .update({ balance: newBalance })
        .eq('id', currentUser.id)
        .gte('balance', amount) // Atomic-like lock to prevent negative balance
        .select().single();
        
      if (!wData) {
         return { success: false, message: "Withdrawal failed due to concurrent request" };
      }`;


if (store.includes(targetInvest)) {
   store = store.replace(targetInvest, replaceInvest);
   store = store.replace(targetWithdraw, replaceWithdraw);
   fs.writeFileSync('src/store.tsx', store);
   console.log("Patched with gte");
} else {
   console.log("Targets not found");
}
