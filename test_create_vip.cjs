const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');
async function run() {
  const amount = 0;
  const currentBalance = 970;
  const userId = '76b57274-05fb-45bf-bb61-c213dbfb343e';
  const { data: bData, error: balanceError } = await s.from('users')
        .update({ balance: currentBalance - amount })
        .eq('id', userId)
        .gte('balance', amount)
        .select().single();
  console.log("Balance result:", bData, balanceError);
}
run();
