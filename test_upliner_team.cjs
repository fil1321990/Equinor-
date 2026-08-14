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
  
  console.log("Is 914395 in level A?", levelAIds.includes('914395'));
  console.log("Is 914395 in level B?", levelBIds.includes('914395'));
  console.log("Is 914395 in level C?", levelCReferrals.some(u => u.referralCode === '914395'));
  
  console.log("Wait, if it's there, let's see how many users in A, B, C");
  console.log("Level A length:", levelAReferrals.length);
  console.log("Level B length:", levelBReferrals.length);
  console.log("Level C length:", levelCReferrals.length);
}
run();
