import { supabase } from './src/supabase.js';
import { VIP_LEVELS } from './src/services/vip.js';

async function checkTeams() {
  const { data: users } = await supabase.from('users').select('*');
  if (!users) return;

  console.log("=== CALCULATING TEAMS AND RECOMMENDED VIP TIERS ===");
  for (const user of users) {
    const levelA = users.filter(u => u.referredBy === user.referralCode);
    const levelAIds = levelA.map(u => u.referralCode);
    const levelB = users.filter(u => u.referredBy && levelAIds.includes(u.referredBy));
    const levelBIds = levelB.map(u => u.referralCode);
    const levelC = users.filter(u => u.referredBy && levelBIds.includes(u.referredBy));
    const teamSize = levelA.length + levelB.length + levelC.length;

    // Calculate VIP index from Level A referrals or total team size
    let targetVipIndex = 0;
    for (let i = VIP_LEVELS.length - 1; i >= 0; i--) {
      if (levelA.length >= VIP_LEVELS[i].requiredTotal) {
        targetVipIndex = i;
        break;
      }
    }

    console.log(`User ${user.phone || user.id} (Code: ${user.referralCode}): TeamSize=${teamSize} (A=${levelA.length}, B=${levelB.length}, C=${levelC.length}) | Current VIP=${user.vipLevelIndex || 0} | Calculated VIP=${targetVipIndex} (${VIP_LEVELS[targetVipIndex].name})`);
  }
}

checkTeams();
