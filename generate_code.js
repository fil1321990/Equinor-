import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://vacpndyyddotnkcjegci.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg';
const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

async function run() {
  const code = "GIFT16K-" + Math.floor(1000 + Math.random() * 9000);
  
  const payload = {
    name: code,
    title: '[]', // claimedBy array
    type: 'redemption_code',
    roi: Date.now(), // creation timestamp
    min: 16000, // amount
    max: 1, // max claims
    duration: 0, // never expires (0 means infinite based on UI logic or maybe large number? Let's use 14400 minutes = 10 days)
    cycleType: 'hours',
    price: 0
  };
  
  const { data, error } = await supabase.from('products').insert([payload]).select();
  if (error) {
    console.error("Error creating code:", error);
  } else {
    console.log("Successfully created redemption code:", code);
  }
}
run();
