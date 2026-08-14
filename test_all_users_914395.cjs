const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');
async function run() {
  let allData = [];
  let i = 0;
  let hasMore = true;
  while (hasMore) {
    let query = s.from('users').select("*").range(i, i + 999).order('createdAt', { ascending: true });
    const { data, error } = await query;
    allData = allData.concat(data);
    i += 1000;
    if (data.length < 1000) hasMore = false;
  }
  
  const downlines = allData.filter(u => String(u.referredBy).trim() === '914395');
  console.log("Downlines count in memory:", downlines.length);
  console.log(downlines.map(u => ({ phone: u.phone, referralCode: u.referralCode, referredBy: u.referredBy })));
}
run();
