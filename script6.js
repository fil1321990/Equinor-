import { createClient } from '@supabase/supabase-js';
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg', { auth: { persistSession: false } });

async function run() {
  const { data: users } = await supabase.from('users').select('*');
  const u = users.find(u => u.referralCode === '937744' || String(u.phone).includes('937744') || String(u.referralCode).includes('937744'));
  console.log("Found:", u ? `ID: ${u.id}, Phone: ${u.phone}, Ref: ${u.referralCode}` : "Nope");
}
run();
