const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');
async function run() {
  const { data: user } = await s.from('users').select('*').eq('referralCode', '914395').single();
  const { data: upliner } = await s.from('users').select('*').eq('referralCode', '905018').single();
  
  if (upliner) {
    const { data: teamA } = await s.from('users').select('referralCode, referredBy, phone').eq('referredBy', upliner.referralCode);
    console.log("Team A for upliner:", teamA.length, teamA.find(u => u.phone === '09157461202'));
  }
}
run();
