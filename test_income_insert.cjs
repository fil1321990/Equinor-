const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');
async function run() {
  const { data, error } = await s.from('incomeRecords').insert({
    userId: '4f224c20-8c65-424d-a010-7891da172d57',
    investmentId: '114bc8ad-e39d-45bc-93b4-b72430d19133',
    planName: 'Dogger bank ',
    amount: 600,
    date: new Date().toISOString()
  });
  console.log("Insert result:", error || "Success");
}
run();
