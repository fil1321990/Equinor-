const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');
async function run() {
  const { data: dbMatches } = await s.from('users').select('referralCode, referredBy, phone').eq('referredBy', '905018');
  console.log("DB Matches:", dbMatches.length);
  
  let allData = [];
  let i = 0;
  let hasMore = true;
  while (hasMore) {
    let query = s.from('users').select("*").range(i, i + 999);
    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      hasMore = false;
    } else {
      allData = allData.concat(data);
      i += 1000;
      if (data.length < 1000) hasMore = false;
    }
  }
  const memMatches = allData.filter(u => u.referredBy === '905018');
  console.log("Memory Matches:", memMatches.length);
  
  // What is the difference?
  const dbIds = dbMatches.map(u => u.referralCode).sort();
  const memIds = memMatches.map(u => u.referralCode).sort();
  console.log("DB Ids:", dbIds);
  console.log("Mem Ids:", memIds);
}
run();
