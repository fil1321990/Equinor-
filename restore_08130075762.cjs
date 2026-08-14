const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function run() {
  const { data: user } = await s.from('users').select('*').eq('phone', '08130075762').single();
  if (!user) return console.log("User not found");

  // 1. Enable account
  await s.from('users').update({ disabled: false }).eq('id', user.id);
  console.log("Account enabled");

  // 2. Approve deposit
  const { data: txns } = await s.from('transactions').select('*').eq('userId', user.id).eq('amount', 45000);
  for (const txn of txns) {
    if (txn.status === 'rejected') {
      await s.from('transactions').update({ status: 'approved' }).eq('id', txn.id);
      console.log("Deposit approved:", txn.id);
    }
  }
  
  // 3. Insert the investment back
  const startDate = new Date('2026-07-29T10:14:21.177Z');
  const endDate = new Date(startDate.getTime() + 400 * 24 * 3600 * 1000); // 400 days
  
  const { data: inv } = await s.from('investments').insert({
    userId: user.id,
    planName: ' EQ PRIME TOWER EQUITY',
    amount: 45000,
    expectedRoi: 630000,
    fixedDailyReturn: 900,
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
    status: 'active',
    tPlusDays: 1,
    quantity: 1
  }).select().single();
  
  console.log("Restored investment:", inv.id);
  
  // 4. Calculate incomes to restore
  // It's been ~2 days since July 29th.
  let incomeTotal = 0;
  for (let i = 1; i <= 2; i++) {
    const d = new Date(startDate.getTime() + i * 24 * 3600 * 1000);
    if (d <= new Date()) {
      await s.from('incomeRecords').insert({
        userId: user.id,
        investmentId: inv.id,
        planName: ' EQ PRIME TOWER EQUITY',
        amount: 900,
        date: d.toISOString()
      });
      incomeTotal += 900;
    }
  }
  console.log("Added incomes:", incomeTotal);

  // 5. Update lastCollectedDate
  const newLastCollectedDate = new Date(startDate.getTime() + 2 * 24 * 3600 * 1000);
  await s.from('investments').update({ lastCollectedDate: newLastCollectedDate.toISOString() }).eq('id', inv.id);

  // 6. Update balance
  // Balance = Deposit (45000) - Investment (45000) + Income (1800) = 1800
  const balance = incomeTotal;
  await s.from('users').update({ balance }).eq('id', user.id);
  console.log("Balance updated to:", balance);
  
}
run();
