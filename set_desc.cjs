const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function run() {
  const newDesc = `Requirements: Teams with at least 10 people are allowed to purchase this item
Details:
Any VIP team user with 10 members can purchase this project.
The project earns 300 Naira per day, with a profit period of 500 days, and a total profit of 150,000 Naira. The principal of 30,000 Naira will be returned upon maturity of the product
Hidden benefits:
All users who purchase this project will immediately start team benefits. In addition to receiving 300 naira per day, they will also receive an additional 1% of the total income of the team's A-level subordinates.
For example: There are 100 A-level subordinates, with a daily income of 10,000 naira. The team leader will receive 100_10000_1%=10,000 naira.
The daily income of this project is: 10,000+300=10,300 naira`;

  const descJson = JSON.stringify({ text: newDesc, color: "" });

  const { data: prods } = await s.from('products').select('*');
  const vipTeamProd = prods.find(p => p.name.toLowerCase() === 'vip team exclusive project');
  
  if (vipTeamProd) {
     await s.from('products').update({ description: descJson }).eq('id', vipTeamProd.id);
     console.log("Updated description");
  } else {
     console.log("Product not found");
  }
}
run();
