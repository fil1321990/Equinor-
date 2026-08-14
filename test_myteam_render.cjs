const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function run() {
  const { data: users } = await s.from('users').select('*');
  const currentUser = users.find(u => u.referralCode === '905018');
  
  const levelAReferrals = currentUser ? users.filter(u => u.referredBy === currentUser.referralCode) : [];
  const levelAIds = levelAReferrals.map(u => u.referralCode);
  const levelBReferrals = users.filter(u => u.referredBy && levelAIds.includes(u.referredBy));
  const levelBIds = levelBReferrals.map(u => u.referralCode);
  const levelCReferrals = users.filter(u => u.referredBy && levelBIds.includes(u.referredBy));
  const allTeamUsers = [...levelAReferrals, ...levelBReferrals, ...levelCReferrals];
  
  const targetUser = allTeamUsers.find(u => u.referralCode === '914395');
  console.log("Target user found in team:", !!targetUser);
  console.log("Target user level:", levelAIds.includes('914395') ? 'A' : levelBIds.includes('914395') ? 'B' : 'C');
  
  const commissions = []; // mock
  const generatedComm = commissions
    .filter(c => c.userId === currentUser?.id && c.fromUserId === targetUser?.id)
    .reduce((sum, c) => sum + c.amount, 0);
  console.log("Generated comm:", generatedComm);
}
run();
