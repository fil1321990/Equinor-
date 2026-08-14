const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://vacpndyyddotnkcjegci.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg';
const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  const ids = [
    "806050", "160669", "916310", "290465", "354704", 
    "485160", "831443", "223819", "349017", "923316",
    "402116", "716821", "833123", "440778", "508071",
    "556206", "251678", "957086", "555690", "984072",
    "597679", "232893", "233199", "832264", "536092",
    "644539"
  ];
  
  const { data: users, error } = await supabase.from('users').select('id, referralCode').in('referralCode', ids);
  if (error) {
    console.error("Error fetching users:", error);
    return;
  }
  
  console.log(`Found ${users.length} users.`);
  const userIds = users.map(u => u.id);
  
  const { data: txs, error: txError } = await supabase.from('transactions')
    .select('*')
    .in('userId', userIds)
    .eq('type', 'withdrawal')
    .eq('status', 'pending');
    
  if (txError) {
    console.error("Error fetching transactions:", txError);
    return;
  }
  
  console.log(`Found ${txs.length} pending withdrawal transactions.`);
  
  let approvedCount = 0;
  for (const tx of txs) {
    const { error: updateError } = await supabase.from('transactions').update({ status: 'approved' }).eq('id', tx.id);
    if (updateError) {
      console.error(`Error updating tx ${tx.id}:`, updateError);
    } else {
      approvedCount++;
    }
  }
  
  console.log(`Successfully approved ${approvedCount} withdrawals.`);
}

run();
