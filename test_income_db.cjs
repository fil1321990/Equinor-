const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');
async function run() {
  const { data: inv } = await s.from('investments').select('*').eq('id', 'e78e9a97-e630-4b41-a27a-c081903274db').single();
  let dailyIncome = 0;
  if (inv.fixedDailyReturn != null && Number(inv.fixedDailyReturn) > 0) {
    dailyIncome = Number(inv.fixedDailyReturn) * (inv.quantity || 1);
  }
  console.log("Calculated:", dailyIncome);
}
run();
