import { createClient } from '@supabase/supabase-js';
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg', { auth: { persistSession: false } });

async function run() {
  const { data: users, error } = await supabase.from('users').select('*').order('createdAt', { ascending: false }).limit(5);
  console.log("Recent Users:", users.map(u => ({ phone: u.phone, ref: u.referralCode, name: u.name })));
}
run();
