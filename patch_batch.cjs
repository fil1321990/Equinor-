const fs = require('fs');
let store = fs.readFileSync('src/store.tsx', 'utf8');

const targetRegex = /const batchCollectEarnings = async \([\s\S]*?return \{ success: true, amount: totalToAdd \};\n  \};/m;

const replacement = `const batchCollectEarnings = async (investmentIds: string[]): Promise<{ success: boolean; amount?: number }> => {
    if (!currentUser) return { success: false };
    
    const validInvestments: any[] = [];
    let totalToAdd = 0;
    const now = new Date();
    const msInADay = 1000 * 3600 * 24;
    const updates: any[] = [];
    const incomeRecordsToInsert: any[] = [];
    
    for (const investmentId of investmentIds) {
      if (!(window as any).activeCollections) (window as any).activeCollections = new Set();
      if ((window as any).activeCollections.has(investmentId)) continue;
      
      const investment = investments.find((inv) => inv.id === investmentId);
      if (!investment || investment.userId !== currentUser.id || investment.status !== "active") continue;
      
      const startDate = new Date(investment.startDate);
      const endDate = new Date(investment.endDate);
      const lastCollected = investment.lastCollectedDate ? new Date(investment.lastCollectedDate) : startDate;
      const tPlusDays = investment.tPlusDays || 1;
      const msInCycle = msInADay * tPlusDays;
      const currentElapsedMs = Math.max(0, now.getTime() - lastCollected.getTime());
      
      const isCycleComplete = currentElapsedMs >= msInCycle || now.getTime() >= endDate.getTime();
      if (!isCycleComplete) continue;
      
      (window as any).activeCollections.add(investmentId);

      const maxAllowedElapsed = Math.min(msInCycle, currentElapsedMs);
      const timeToCollectMs = Math.min(maxAllowedElapsed, endDate.getTime() - lastCollected.getTime());
      const dailyIncome = getDailyIncome(investment, currentUser, users, investments);
      const profitToCollect = (timeToCollectMs / msInADay) * dailyIncome;
      const isFinished = now.getTime() >= endDate.getTime();
      const newStatus = isFinished ? "completed" : "active";
      const newDateStr = now.toISOString();
      const amountToAdd = profitToCollect + (isFinished ? (investment.amount || 0) : 0);
      
      totalToAdd += amountToAdd;
      
      validInvestments.push({
         ...investment,
         status: newStatus,
         lastCollectedDate: newDateStr
      });
      
      updates.push({
         id: investment.id,
         status: newStatus,
         lastCollectedDate: newDateStr
      });
      
      if (amountToAdd > 0) {
         incomeRecordsToInsert.push({
            userId: currentUser.id,
            investmentId: investment.id,
            planName: investment.planName,
            amount: amountToAdd,
            date: newDateStr
         });
      }
    }
    
    if (validInvestments.length === 0) return { success: false };

    // Optimistic UI Update for zero-second response
    setInvestments((prev) => prev.map(inv => {
       const updated = validInvestments.find(v => v.id === inv.id);
       return updated ? updated : inv;
    }));
    setCurrentUser(prev => prev ? { ...prev, balance: prev.balance + totalToAdd } : null);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? { ...u, balance: u.balance + totalToAdd } : u));
    
    // Background DB Update
    (async () => {
       try {
          // 1. Fetch current DB balance and update it ONCE
          const { data: userData } = await supabase.from('users').select('balance').eq('id', currentUser.id).single();
          const currentDbBalance = Number(userData?.balance || 0);
          await supabase.from('users').update({ balance: currentDbBalance + totalToAdd }).eq('id', currentUser.id);
          
          // 2. Update investments
          for (const up of updates) {
             await supabase.from('investments').update({ status: up.status, lastCollectedDate: up.lastCollectedDate }).eq('id', up.id);
          }
          
          // 3. Insert income records
          if (incomeRecordsToInsert.length > 0) {
             await supabase.from('incomeRecords').insert(incomeRecordsToInsert);
          }
       } catch (err) {
          console.error("Background batch update failed", err);
       }
    })();
    
    return { success: true, amount: totalToAdd };
  };`;

if (targetRegex.test(store)) {
  store = store.replace(targetRegex, replacement);
  fs.writeFileSync('src/store.tsx', store);
  console.log("Patched batchCollectEarnings");
} else {
  console.log("Target not found");
}
