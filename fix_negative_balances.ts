import { supabase } from './src/supabase.js';

async function fixBalances() {
  const { data: users } = await supabase.from('users').select('*');
  if (!users) return;

  console.log("=== CHECKING & FIXING USER BALANCES ===");
  for (const u of users) {
    let bal = Number(u.balance || 0);
    if (bal < 0 || isNaN(bal)) {
      bal = 0;
      await supabase.from('users').update({ balance: 0 }).eq('id', u.id);
      console.log(`Fixed negative balance for user ${u.phone || u.id} -> set to ₦0`);
    } else {
      console.log(`User ${u.phone || u.id}: Balance = ₦${bal}`);
    }
  }
}

fixBalances();
