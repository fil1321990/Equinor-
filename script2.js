import { createClient } from '@supabase/supabase-js';
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg', { auth: { persistSession: false } });

async function run() {
  const { data: users, error: uErr } = await supabase.from('users').select('id, phone, referralCode');
  if (uErr) { console.error("uErr", uErr); return; }
  
  const targetUser = users.find(u => 
    (u.id && u.id.includes('937744')) || 
    (u.phone && String(u.phone).includes('937744')) || 
    (u.referralCode && String(u.referralCode).includes('937744'))
  );
  
  if (targetUser) {
    console.log("Found user matching 937744:", targetUser);
    
    // Find their pending 16k deposit
    const { data: txs } = await supabase.from('transactions').select('*').eq('userId', targetUser.id).eq('status', 'pending').eq('type', 'deposit').eq('amount', 16000);
    
    if (txs && txs.length > 0) {
      console.log("Found pending 16k deposit(s):", txs.map(t => t.id));
      
      // Update it
      const { error: updateErr } = await supabase.from('transactions').update({ status: 'approved' }).eq('id', txs[0].id);
      if (updateErr) {
        console.error("Failed to approve", updateErr);
      } else {
        console.log("Successfully approved deposit!");
        
        // Also we usually need to update user balance? 
        // Wait, does the backend update the balance or do we have to?
        // Let's check App.tsx for deposit approval logic.
      }
    } else {
      console.log("No pending 16k deposit found for this user.");
    }
  } else {
    console.log("No user found matching 937744.");
  }
}
run();
