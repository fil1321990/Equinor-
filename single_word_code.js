import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://vacpndyyddotnkcjegci.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg';
const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

async function run() {
  const code = "WINNER";
  
  const payload = {
    name: code,
    title: '[]',
    type: 'redemption_code',
    roi: Date.now(),
    min: 16000,
    maxQuota: 1,
    days: 0,
  };
  
  const { data, error } = await supabase.from('products').insert([payload]).select();
  if (error) {
    console.error("Error creating code:", error);
  } else {
    console.log("Successfully created single-word redemption code:", code);
  }
}
run();
