const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');
async function run() {
  const { data: users } = await s.from('users').select('*');
  const uplinerRef = '905018';
  const levelAReferrals = users.filter(u => u.referredBy === uplinerRef);
  const levelAIds = levelAReferrals.map(u => u.referralCode);
  const levelBReferrals = users.filter(u => u.referredBy && levelAIds.includes(u.referredBy));
  const levelBIds = levelBReferrals.map(u => u.referralCode);
  const levelCReferrals = users.filter(u => u.referredBy && levelBIds.includes(u.referredBy));
  const allTeamUsers = [...levelAReferrals, ...levelBReferrals, ...levelCReferrals];
  
  console.log("A:", levelAReferrals.length);
  console.log("B:", levelBReferrals.length);
  console.log("C:", levelCReferrals.length);
  console.log("Total:", allTeamUsers.length);
  console.log("Is 914395 in A?", levelAReferrals.some(u => u.referralCode === '914395'));
}
run();
