const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function run() {
  const uid = 'f3db90a0-052c-49da-93e9-47d81dc8a077';
  
  const { data: user } = await s.from('users').select('*').eq('id', uid).single();
  const { data: invs } = await s.from('investments').select('*').eq('userId', uid);
  const { data: incomes } = await s.from('incomeRecords').select('*').eq('userId', uid);
  const { data: txns } = await s.from('transactions').select('*').eq('userId', uid);
  
  console.log("Balance:", user.balance);
  console.log("Invs:", invs.map(i => `${i.planName} Qty: ${i.quantity}`));
  console.log("Incomes count:", incomes.length, "Total:", incomes.reduce((a, b) => a + b.amount, 0));
  console.log("Txns:", txns.map(t => `${t.type} ${t.amount} ${t.status}`));
}
run();
