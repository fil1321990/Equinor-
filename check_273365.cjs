const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function run() {
  const { data: user } = await s.from('users').select('*').eq('referralCode', '273365').single();
  if (!user) return console.log('User not found');
  
  const { data: incomes } = await s.from('incomeRecords').select('*').eq('userId', user.id);
  const { data: invs } = await s.from('investments').select('*').eq('userId', user.id);
  
  console.log(`User: ${user.phone} (${user.referralCode}) - Balance in DB: ${user.balance}`);
  
  let accrued = 0;
  console.log("\nInvestments:");
  invs.forEach(inv => {
     console.log(`- ${inv.id}: ${inv.planName} (Amt: ${inv.amount})`);
     console.log(`  Start: ${inv.startDate}`);
     console.log(`  Last : ${inv.lastCollectedDate}`);
     console.log(`  End  : ${inv.endDate}`);
  });
  
  console.log("\nIncomes (Product Earnings):");
  incomes.filter(i => i.planName && i.planName !== 'Check-in' && i.investmentId !== null).forEach(i => {
     console.log(`- ${i.date}: ${i.amount} (${i.planName})`);
  });
}
run();
