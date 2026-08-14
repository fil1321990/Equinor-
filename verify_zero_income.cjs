const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');
async function run() {
  const { data: invs } = await s.from('investments').select('*').eq('planName', 'Dogger bank ');
  console.log("Found investments:", invs.length);
  
  const userIds = invs.map(i => i.userId);
  const { data: trans } = await s.from('transactions').select('*').in('userId', userIds).eq('type', 'income');
  console.log("Total income transactions for all these users:", trans.length);
  
  if (trans.length > 0) {
    console.log("Sample income transactions:", trans.slice(0, 5));
  }
}
run();
