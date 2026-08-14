const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function run() {
  const { data: inv } = await s.from('investments').select('*').eq('id', '407e5a7c-6d3d-4d6b-9b52-ec2c2ee6d41d').single();
  const { data: user } = await s.from('users').select('*').eq('id', 'f2ea54d4-3189-4b5b-b45b-e4716dff926a').single();
  console.log("Inv last collected:", inv.lastCollectedDate);
}
run();
