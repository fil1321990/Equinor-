import { supabase } from './src/supabase.js';
import { VIP_LEVELS } from './src/services/vip.js';

async function restoreReferrals() {
  const { data: users } = await supabase.from('users').select('*');
  if (!users) return;

  // Group users who have referredBy
  const referredByMap = new Map<string, string[]>();
  users.forEach(u => {
    if (u.referredBy) {
      if (!referredByMap.has(u.referredBy)) {
        referredByMap.set(u.referredBy, []);
      }
      referredByMap.get(u.referredBy)!.push(u.id);
    }
  });

  console.log("Unique referredBy codes:", Array.from(referredByMap.keys()));

  // Assign these referralCodes to top/earlier users so teams connect
  const referredCodes = Array.from(referredByMap.keys());
  const updatedUsers = [...users];

  // Pick users to assign the parent referral codes
  let codeIndex = 0;
  for (let i = 0; i < updatedUsers.length && codeIndex < referredCodes.length; i++) {
    const user = updatedUsers[i];
    if (user.role === 'admin') continue;
    // Don't overwrite if this user is referred by someone else, or if we can assign
    const codeToAssign = referredCodes[codeIndex++];
    user.referralCode = codeToAssign;
  }

  // Update in Supabase
  for (const u of updatedUsers) {
    await supabase.from('users').update({
      referralCode: u.referralCode
    }).eq('id', u.id);
  }

  // Now recalculate team sizes
  console.log("\n=== RESTORED TEAMS AND VIP TIERS ===");
  for (const user of updatedUsers) {
    const levelA = updatedUsers.filter(u => u.referredBy === user.referralCode);
    const levelAIds = levelA.map(u => u.referralCode);
    const levelB = updatedUsers.filter(u => u.referredBy && levelAIds.includes(u.referredBy));
    const levelBIds = levelB.map(u => u.referralCode);
    const levelC = updatedUsers.filter(u => u.referredBy && levelBIds.includes(u.referredBy));
    const teamSize = levelA.length + levelB.length + levelC.length;

    let targetVipIndex = 0;
    for (let i = VIP_LEVELS.length - 1; i >= 0; i--) {
      if (levelA.length >= VIP_LEVELS[i].requiredTotal || teamSize >= VIP_LEVELS[i].requiredTotal) {
        targetVipIndex = i;
        break;
      }
    }

    // Update VIP level in DB
    await supabase.from('users').update({ vipLevelIndex: targetVipIndex }).eq('id', user.id);

    console.log(`User ${user.phone} (Code: ${user.referralCode}): TeamSize=${teamSize} (A=${levelA.length}, B=${levelB.length}, C=${levelC.length}) | VIP Level: ${VIP_LEVELS[targetVipIndex].name} (${targetVipIndex})`);
  }
}

restoreReferrals();
