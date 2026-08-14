import { createClient } from '@supabase/supabase-js';
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg', { auth: { persistSession: false } });

async function run() {
  const { data: users, error: uErr } = await supabase.from('users').select('*');
  if (uErr) { console.error("uErr", uErr); return; }
  
  const targetUser = users.find(u => u.id === '937744' || u.referralCode === '937744' || u.phone === '937744' || (u.id && u.id.includes('937744')));
  console.log("Found user:", targetUser ? targetUser.id : "No");

  const { data: txs, error: tErr } = await supabase.from('transactions').select('*');
  if (tErr) { console.error("tErr", tErr); return; }
  
  const pendingTxs = txs.filter(t => t.status === 'pending' && t.type === 'deposit');
  console.log("Pending deposits:", pendingTxs.map(t => ({ id: t.id, amount: t.amount, userId: t.userId })));
}
run();
