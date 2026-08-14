import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://vacpndyyddotnkcjegci.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg';
const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

async function run() {
  const { data: users, error } = await supabase.from('users').select('*').eq('referralCode', '493879');
  if (error) {
    console.error("Error finding user:", error);
    return;
  }
  
  let targetUser = users && users.length > 0 ? users[0] : null;
  
  if (!targetUser) {
    // try partial search
    const { data: allUsers } = await supabase.from('users').select('*');
    targetUser = allUsers.find(u => u.referralCode === '493879' || String(u.phone).includes('493879') || u.id.includes('493879'));
  }
  
  if (targetUser) {
    console.log("Found user:", targetUser.id, targetUser.phone, targetUser.referralCode);
    
    // Create deposit
    const tx = {
      userId: targetUser.id,
      amount: 16000,
      type: 'deposit',
      status: 'pending',
      date: new Date().toISOString(),
      reference: 'DEP-' + Math.floor(Math.random() * 1000000000),
      bankName: 'System Generated'
    };
    
    const { data: txData, error: txError } = await supabase.from('transactions').insert([tx]).select();
    if (txError) {
      console.error("Error creating tx:", txError);
    } else {
      console.log("Successfully created pending deposit request!");
    }
  } else {
    console.log("User not found.");
  }
}
run();
