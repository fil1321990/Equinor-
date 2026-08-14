const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');
async function run() {
  const { data } = await s.from('users').select('createdAt').order('createdAt', { ascending: true });
  console.log("Total:", data.length);
  const nulls = data.filter(d => !d.createdAt).length;
  console.log("Null createdAt:", nulls);
  
  // check if any are the same
  const counts = {};
  data.forEach(d => {
    if (d.createdAt) counts[d.createdAt] = (counts[d.createdAt] || 0) + 1;
  });
  const dupes = Object.entries(counts).filter(([k,v]) => v > 1);
  console.log("Duplicate createdAt timestamps:", dupes.length);
}
run();
