import { supabase } from './src/supabase.js';

async function inspect() {
  const { data: users } = await supabase.from('users').select('*');
  const { data: investments } = await supabase.from('investments').select('*');
  const { data: transactions } = await supabase.from('transactions').select('*');
  const { data: products } = await supabase.from('products').select('*');

  console.log(`Users count: ${users?.length || 0}`);
  console.log(`Investments count: ${investments?.length || 0}`);
  console.log(`Transactions count: ${transactions?.length || 0}`);
  console.log(`Products count: ${products?.length || 0}`);

  console.log("\n=== USERS SUMMARY ===");
  users?.forEach(u => {
    console.log(`User: ${u.id} | Phone: ${u.phone || 'N/A'} | Role: ${u.role} | Balance: ₦${u.balance} | VIP: VIP${u.vipLevelIndex || 0} | ReferredBy: ${u.referredBy || 'None'}`);
  });

  if (investments && investments.length > 0) {
    console.log("\n=== INVESTMENTS SUMMARY ===");
    investments.forEach(inv => {
      console.log(`Inv ID: ${inv.id} | UserID: ${inv.userId} | Plan: ${inv.planName} | Amount: ₦${inv.amount} | Status: ${inv.status} | Start: ${inv.startDate}`);
    });
  } else {
    console.log("\nNO INVESTMENTS FOUND IN SUPABASE DATABASE.");
  }
}

inspect();
