const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function run() {
  const { data, error } = await s.from('incomeRecords').insert({
    userId: '53f2c4d3-d374-44e5-9139-9cc710aafce6',
    amount: 50,
    planName: 'Task Bonus (test)',
    date: new Date().toISOString()
  }).select();
  console.log(error || "Success", data);
}
run();
