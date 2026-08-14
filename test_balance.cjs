const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');
async function run() {
  const { data: users } = await s.from('users').select('email, phone, balance');
  const broken = users.filter(u => u.balance < 0 || isNaN(u.balance) || u.balance === null);
  console.log("Broken users:", broken);
  
  for (const u of broken) {
     const newBalance = u.balance < 0 ? 0 : (isNaN(u.balance) || u.balance === null ? 0 : 0);
     await s.from('users').update({ balance: newBalance }).eq('phone', u.phone);
  }
}
run();
