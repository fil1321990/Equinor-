const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function run() {
  const { data: pendingTxns } = await s.from('transactions').select('*').eq('type', 'withdrawal').eq('status', 'pending');
  // Get unique users
  const userIds = [...new Set(pendingTxns.map(t => t.userId))];
  
  for (const uid of userIds) {
    const { data: user } = await s.from('users').select('*').eq('id', uid).single();
    if (!user) continue;

    const { data: incomes } = await s.from('incomeRecords').select('*').eq('userId', uid);
    const { data: invs } = await s.from('investments').select('*').eq('userId', uid);
    const { data: txns } = await s.from('transactions').select('*').eq('userId', uid);

    let validIncomeTotal = incomes.reduce((a, b) => a + b.amount, 0);
    let deposits = txns.filter(t => t.type === 'deposit' && t.status === 'approved').reduce((a, b) => a + b.amount, 0);
    let approvedWithdrawals = txns.filter(t => t.type === 'withdrawal' && t.status === 'approved').reduce((a, b) => a + b.amount, 0);
    let pendingWithdrawals = txns.filter(t => t.type === 'withdrawal' && t.status === 'pending').reduce((a, b) => a + b.amount, 0);
    let investmentsTotal = invs.reduce((a, b) => a + b.amount, 0);
    
    let totalLegitMoney = deposits + validIncomeTotal + user.referralEarnings;
    let totalSpentMoney = approvedWithdrawals + investmentsTotal;
    let legitAvailable = totalLegitMoney - totalSpentMoney;
    
    if (legitAvailable < pendingWithdrawals) {
       console.log(`User ${user.phone} has pending ${pendingWithdrawals} but only ${legitAvailable} legit available. Rejecting ALL pending.`);
       const { data: userPending } = await s.from('transactions').select('*').eq('userId', uid).eq('type', 'withdrawal').eq('status', 'pending');
       for (const pt of userPending) {
           await s.from('transactions').update({ status: 'rejected' }).eq('id', pt.id);
       }
       // recalculate new pending (0)
       pendingWithdrawals = 0;
    }
    
    let correctBalance = totalLegitMoney - totalSpentMoney - pendingWithdrawals;
    if (correctBalance < 0) correctBalance = 0; // Don't give them negative balance in UI
    
    if (Math.abs(user.balance - correctBalance) > 10) {
      console.log(`Fixing balance for ${user.phone} from ${user.balance} to ${correctBalance}`);
      await s.from('users').update({ balance: correctBalance }).eq('id', uid);
    }
  }
}
run();
