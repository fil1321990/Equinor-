const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');
async function run() {
  const { data: user } = await s.from('users').select('*').eq('id', 'd7ca5dd0-e9e9-4b58-a6df-c2e43c853504').single();
  const { data: invs } = await s.from('investments').select('*').eq('userId', user.id);
  const { data: trans } = await s.from('transactions').select('*').eq('userId', user.id);
  console.log("Balance:", user.balance);
  console.log("Transactions:", trans);
  console.log("Investments:", invs);
}
run();
