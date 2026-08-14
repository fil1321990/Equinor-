const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function fetchAllRows(table, orderBy = null, ascending = false) {
  let allData = [];
  let i = 0;
  let hasMore = true;
  while (hasMore) {
    let query = supabase.from(table).select("*").range(i, i + 999);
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
  console.log("Fetched users length:", users.length);
  
  const uplinerRef = '905018';
  const levelAReferrals = users.filter(u => u.referredBy === uplinerRef);
  console.log("Team A for upliner:", levelAReferrals.length);
  console.log("Is 914395 in A?", levelAReferrals.some(u => u.referralCode === '914395'));
}
run();
