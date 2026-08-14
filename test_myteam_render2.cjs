const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function fetchAllRows(table, orderBy = null, ascending = false) {
  let allData = [];
  let i = 0;
  let hasMore = true;
  while (hasMore) {
    let query = s.from(table).select("*").range(i, i + 999);
    if (orderBy) query = query.order(orderBy, { ascending });
    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      hasMore = false;
    } else {
      allData = allData.concat(data);
      i += 1000;
      if (data.length < 1000) hasMore = false;
    }
  }
  return { data: allData };
}

async function run() {
  const { data: users } = await fetchAllRows('users');
  const currentUser = users.find(u => u.referralCode === '914395');
  
  const levelAReferrals = currentUser ? users.filter(u => String(u.referredBy).trim() === String(currentUser.referralCode).trim()) : [];
  const levelAIds = levelAReferrals.map(u => u.referralCode);
  const levelBReferrals = users.filter(u => u.referredBy && levelAIds.includes(u.referredBy));
  const levelBIds = levelBReferrals.map(u => u.referralCode);
  const levelCReferrals = users.filter(u => u.referredBy && levelBIds.includes(u.referredBy));
  const allTeamUsers = [...levelAReferrals, ...levelBReferrals, ...levelCReferrals];
  
  const targetUser = allTeamUsers.find(u => u.referralCode === '893271');
  console.log("currentUser (914395) exists:", !!currentUser);
  console.log("Target user (893271) exists in all users:", !!users.find(u=>u.referralCode==='893271'));
  console.log("Target user found in team:", !!targetUser);
  console.log("Target user level:", levelAIds.includes('893271') ? 'A' : levelBIds.includes('893271') ? 'B' : 'C');
}
run();
