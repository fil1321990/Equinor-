import { supabase } from './src/supabase.js';

async function checkRef() {
  const { data: users } = await supabase.from('users').select('id, name, phone, referralCode, referredBy, balance, vipLevelIndex');
  console.log("=== USERS REFERRAL CODES & REFERRED BY ===");
  users?.forEach(u => {
    console.log(`Phone: ${u.phone} | ReferralCode: ${u.referralCode} | ReferredBy: ${u.referredBy}`);
  });
}

checkRef();
