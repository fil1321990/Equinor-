const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function run() {
  const { data: prods } = await s.from('products').select('*');
  const vipTeamProd = prods.find(p => p.name.toLowerCase() === 'vip team exclusive project');
  
  if (vipTeamProd) {
     let newDesc = vipTeamProd.description.replace(/30 people/g, '10 people')
                                          .replace(/30 members/g, '10 members')
                                          .replace(/VIP9/g, ''); // just in case
     // Update it
     await s.from('products').update({ description: newDesc }).eq('id', vipTeamProd.id);
     console.log("Updated description to:", newDesc);
  }
}
run();
