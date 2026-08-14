const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function run() {
  const { data: pendingTxns } = await s.from('transactions').select('*').eq('type', 'withdrawal').eq('status', 'pending');
  let rejected = 0;
  for (const txn of pendingTxns) {
    const uid = txn.userId;
    const { data: user } = await s.from('users').select('*').eq('id', uid).single();
    if (!user) continue;

    const { data: incomes } = await s.from('incomeRecords').select('*').eq('userId', uid);
    const { data: invs } = await s.from('investments').select('*').eq('userId', uid);
    const { data: txns } = await s.from('transactions').select('*').eq('userId', uid);

    let validIncomeTotal = incomes.reduce((a, b) => a + b.amount, 0);
    let deposits = txns.filter(t => t.type === 'deposit' && t.status === 'approved').reduce((a, b) => a + b.amount, 0);
    let approvedWithdrawals = txns.filter(t => t.type === 'withdrawal' && t.status === 'approved').reduce((a, b) => a + b.amount, 0);
    let investmentsTotal = invs.reduce((a, b) => a + b.amount, 0);
    
    // Total legit money they had BEFORE this pending withdrawal
    let totalLegitMoney = deposits + validIncomeTotal + user.referralEarnings;
    let totalSpentMoney = approvedWithdrawals + investmentsTotal;
    
    let legitAvailable = totalLegitMoney - totalSpentMoney;
    
    // If their pending withdrawal is larger than what they legitimately had available
    if (legitAvailable < txn.amount) {
      console.log(`Rejecting fraudulent withdrawal ${txn.id} for ${user.phone}: asked ${txn.amount}, available ${legitAvailable}`);
      await s.from('transactions').update({ status: 'rejected' }).eq('id', txn.id);
      rejected++;
      
      // If balance needs correction (it probably doesn't because legit balance would be negative)
      // We can reset their balance to legitAvailable if their current balance doesn't match
      if (Math.abs(user.balance - legitAvailable) > 10) {
        // legitAvailable could be negative if they already fraudulently withdrew more than they had
        // in that case we just set it to 0 or legitAvailable. Let's set it to max(0, legitAvailable)
        let newBal = Math.max(0, legitAvailable);
        console.log(`Correcting balance for ${user.phone} from ${user.balance} to ${newBal}`);
        await s.from('users').update({ balance: newBal }).eq('id', uid);
      }
    }
  }
  console.log(`Rejected ${rejected} fraudulent withdrawals.`);
}
run();
