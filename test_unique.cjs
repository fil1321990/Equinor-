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
  const { data } = await fetchAllRows('users', null, false);
  const uniqueIds = new Set(data.map(u => u.id));
  console.log("Total Fetched:", data.length);
  console.log("Unique Ids:", uniqueIds.size);
}
run();
