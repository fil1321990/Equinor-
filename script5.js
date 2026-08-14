import { createClient } from '@supabase/supabase-js';
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg', { auth: { persistSession: false } });

async function run() {
  const { data: txs } = await supabase.from('transactions').select('*').eq('amount', 16000).eq('status', 'pending');
  const userIds = txs.map(t => t.userId);
  const { data: users } = await supabase.from('users').select('*').in('id', userIds);
  console.log("Pending 16k deposits for these users:");
  users.forEach(u => {
    console.log(`- ${u.phone} (ID: ${u.id}) (Ref: ${u.referralCode})`);
  });
}
run();
