import { supabase } from './src/supabase.js';

async function inspect() {
  const { data: users, error: uErr } = await supabase.from('users').select('*');
  const { data: investments, error: iErr } = await supabase.from('investments').select('*');
  const { data: products, error: pErr } = await supabase.from('products').select('*');

  console.log("=== USERS COUNT ===", users?.length);
  if (users) {
    users.forEach(u => {
      console.log(`User: ${u.name} | Phone: ${u.phone} | Role: ${u.role} | Balance: ${u.balance} | VIP: ${u.vipLevelIndex}`);
      if (u.balance < 0) console.log("⚠️ NEGATIVE BALANCE DETECTED:", u);
    });
  }

  console.log("\n=== INVESTMENTS COUNT ===", investments?.length);
  if (investments) {
    investments.forEach(inv => {
      console.log(`Inv ID: ${inv.id} | UserID: ${inv.userId} | Plan: ${inv.planName} | Amount: ${inv.amount} | Qty: ${inv.quantity} | ROI: ${inv.expectedRoi}% | FixedDaily: ${inv.fixedDailyReturn} | Status: ${inv.status}`);
      if (inv.amount < 0 || (inv.quantity && inv.quantity < 0)) console.log("⚠️ NEGATIVE INVESTMENT DETECTED:", inv);
    });
  }

  console.log("\n=== PRODUCTS COUNT ===", products?.length);
  if (products) {
    products.forEach(p => {
      console.log(`Product: ${p.name} | Min: ${p.min} | ROI: ${p.roi}% | FixedDaily: ${p.fixedDailyReturn} | Days: ${p.days} | Type: ${p.type}`);
    });
  }
}

inspect();
