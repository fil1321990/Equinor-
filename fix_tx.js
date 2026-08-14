import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://vacpndyyddotnkcjegci.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg';
const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

async function run() {
  const tx = {
    userId: 'a2b512b8-eb0c-4aeb-a7c0-d54f421aea1c',
    amount: 16000,
    type: 'deposit',
    status: 'pending',
    date: new Date().toISOString(),
    reference: 'DEP-' + Math.floor(Math.random() * 1000000000)
  };
  
  const { data: txData, error: txError } = await supabase.from('transactions').insert([tx]).select();
  if (txError) {
    console.error("Error creating tx:", txError);
  } else {
    console.log("Successfully created pending deposit request!");
  }
}
run();
