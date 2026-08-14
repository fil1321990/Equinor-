const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

const restores = {
  '08104008505': 3415200,
  '09062209220': 22025,
  '08050602642': 1540,
  '07031368695': 2070,
  '8087477048': 1195,
  '08030917546': 2470,
  '08037600538': 63900,
  '09079959413': 219530,
  '09116184935': 800,
  '07065096988': 1275,
  '09064817150': 8080,
  '07033790834': 2250,
  '08161582725': 1805,
  '08022277825': 4000,
  '09066017678': 0,
  '09046141321': 640,
  '8140980325': 0,
  '8139567241': 0,
  '8032571353': 0,
  
  // From fix_all_balances_again.cjs:
  '09157461202': 1350,
  '07038662863': 200,
  '09013331925': 1125,
  '08100013256': 1450,
  '09060865654': 1250,
  '09069765384': 2225,
  '08111310900': 1225,
  '08072359925': 4235,
  '08037217238': 1050,
  '07040369175': 900,
  '08023854184': 825,
  '08100152727': 200,
  '08052643838': 15600,
  '09011013018': 1000,
  '09121256655': 600,
  '7047987524': 900,
  '09050333331': 3525,
  '08065795373': 1250,
};

async function run() {
  for (const [phone, balance] of Object.entries(restores)) {
    console.log(`Restoring ${phone} to ${balance}`);
    await s.from('users').update({ balance }).eq('phone', phone);
  }
}
run();
