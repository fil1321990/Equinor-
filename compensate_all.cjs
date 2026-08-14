const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');
async function run() {
  const { data: invs } = await s.from('investments').select('*').eq('planName', 'Dogger bank ');
  const { data: users } = await s.from('users').select('*');
  let compensatedUsers = 0;
  for (const inv of invs) {
    if (inv.fixedDailyReturn === 600 && inv.amount === 16000 && inv.lastCollectedDate) {
      const start = new Date(inv.startDate).getTime();
      const last = new Date(inv.lastCollectedDate).getTime();
      let days = Math.floor((last - start) / 86400000) + 1; 
      if (days > 0) {
        let missingPerDay = 225; 
        let compensation = days * missingPerDay;
        
        let user = users.find(u => u.id === inv.userId);
        if (user) {
          console.log(`Compensating user ${user.phone} with ${compensation} for ${days} days...`);
          await s.from('users').update({ balance: user.balance + compensation }).eq('id', user.id);
          compensatedUsers++;
        }
      }
    }
  }
  console.log("Total compensated users:", compensatedUsers);
}
run();
