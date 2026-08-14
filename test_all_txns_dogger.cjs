const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');
async function run() {
  const { data: invs } = await s.from('investments').select('*').eq('planName', 'Dogger bank ').limit(5);
  const userIds = invs.map(i => i.userId);
  const { data: trans } = await s.from('transactions').select('*').in('userId', userIds);
  console.log("Types:", [...new Set(trans.map(t => t.type))]);
  console.log("Sample txns:", trans.slice(0, 5));
}
run();
