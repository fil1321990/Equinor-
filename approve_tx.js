import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://vacpndyyddotnkcjegci.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg';
const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

async function run() {
  // Get the user to get their current balance
  const { data: users, error: uErr } = await supabase.from('users').select('*').eq('referralCode', '493879');
  if (uErr || !users || users.length === 0) {
    console.error("User not found:", uErr);
    return;
  }
  const user = users[0];

  // Find their pending 16k deposit
  const { data: txs, error: tErr } = await supabase.from('transactions')
    .select('*')
    .eq('userId', user.id)
    .eq('status', 'pending')
    .eq('type', 'deposit')
    .eq('amount', 16000);
    
  if (tErr || !txs || txs.length === 0) {
    console.error("Pending 16k deposit not found:", tErr);
    return;
  }
  const txToApprove = txs[0];

  // 1. Update the transaction to approved
  const { error: updateTxErr } = await supabase.from('transactions')
    .update({ status: 'approved' })
    .eq('id', txToApprove.id);
    
  if (updateTxErr) {
    console.error("Failed to approve transaction:", updateTxErr);
    return;
  }
  
  // 2. Update the user's balance
  const newBalance = (user.balance || 0) + 16000;
  const { error: updateUserErr } = await supabase.from('users')
    .update({ balance: newBalance })
    .eq('id', user.id);
    
  if (updateUserErr) {
    console.error("Failed to update user balance:", updateUserErr);
  } else {
    console.log(`Successfully approved! User balance updated from ${user.balance} to ${newBalance}`);
  }
}
run();
