const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

const VIP_LEVELS = [
  { name: 'VIP0', requiredTotal: 0, withdrawalLimit: Infinity, specialsAllowed: false },
  { name: 'VIP1', requiredTotal: 3, withdrawalLimit: Infinity, specialsAllowed: true },
  { name: 'VIP2', requiredTotal: 6, withdrawalLimit: Infinity, specialsAllowed: true },
  { name: 'VIP3', requiredTotal: 9, withdrawalLimit: Infinity, specialsAllowed: true },
  { name: 'VIP4', requiredTotal: 12, withdrawalLimit: Infinity, specialsAllowed: true },
  { name: 'VIP5', requiredTotal: 15, withdrawalLimit: Infinity, specialsAllowed: true },
  { name: 'VIP6', requiredTotal: 18, withdrawalLimit: Infinity, specialsAllowed: true },
  { name: 'VIP7', requiredTotal: 21, withdrawalLimit: Infinity, specialsAllowed: true },
  { name: 'VIP8', requiredTotal: 24, withdrawalLimit: Infinity, specialsAllowed: true },
  { name: 'VIP9', requiredTotal: 27, withdrawalLimit: Infinity, specialsAllowed: true },
  { name: 'VIP10', requiredTotal: 30, withdrawalLimit: Infinity, specialsAllowed: true },
  { name: 'SVIP1', requiredTotal: 35, withdrawalLimit: Infinity, specialsAllowed: true }
].map((curr, i, arr) => {
  const previousTotal = i > 0 ? arr[i - 1].requiredTotal : 0;
  let requiredFromPrev = curr.requiredTotal - previousTotal;
  return { ...curr, levelIndex: i, requiredFromPrev };
});

const VIP_MEMBER_EXCLUSIVE_TIERS = {
  "VIP0": { dailyIncome: 0, totalRevenue: 0 },
  "VIP1": { dailyIncome: 280, totalRevenue: 140000 },
  "VIP2": { dailyIncome: 400, totalRevenue: 200000 }
};

function getDailyIncome(investment, user, allUsers, allInvestments) {
  const durationMs = (investment.startDate && investment.endDate) ? (new Date(investment.endDate).getTime() - new Date(investment.startDate).getTime()) : 0;
  const durationDays = Math.round(durationMs / (1000 * 3600 * 24)) || investment.total_duration_days || 1;
  
  let dailyIncome = 0;
  if (investment.fixedDailyReturn != null && Number(investment.fixedDailyReturn) > 0) {
    dailyIncome = Number(investment.fixedDailyReturn) * (investment.quantity || 1);
  } else {
    let roi = Number(investment.expectedRoi || 0);
    const totalAmount = Number(investment.amount || 0);
    dailyIncome = (totalAmount * (1 + roi / 100)) / Math.max(1, durationDays);
  }
  if ((investment.planName || "").toLowerCase() === "vip member exclusive project") {
    let userLevelName = user ? (VIP_LEVELS[user.vipLevelIndex || 0]?.name || "VIP0") : "VIP0";
    const baseDaily = VIP_MEMBER_EXCLUSIVE_TIERS[userLevelName]?.dailyIncome || 280;
    dailyIncome = baseDaily;
  }
  return dailyIncome;
}

async function run() {
  const { data: invs } = await s.from('investments').select('*').eq('planName', 'VIP member exclusive project');
  const { data: users } = await s.from('users').select('*');
  
  const now = new Date('2026-07-30T22:46:51.989Z'); // Time of the anomaly
  const msInADay = 1000 * 3600 * 24;
  
  for (const investment of invs) {
      if (investment.id !== '407e5a7c-6d3d-4d6b-9b52-ec2c2ee6d41d') continue; // only focus on this one
      const currentUser = users.find(u => u.id === investment.userId);
      
      const startDate = new Date(investment.startDate);
      const endDate = new Date(investment.endDate);
      const lastCollected = investment.lastCollectedDate ? new Date(investment.lastCollectedDate) : startDate;
      const tPlusDays = investment.tPlusDays || 1;
      const msInCycle = msInADay * tPlusDays;
      const currentElapsedMs = Math.max(0, now.getTime() - lastCollected.getTime());
      
      const isCycleComplete = currentElapsedMs >= msInCycle || now.getTime() >= endDate.getTime();
      
      const maxAllowedElapsed = Math.min(msInCycle, currentElapsedMs);
      const timeToCollectMs = Math.min(maxAllowedElapsed, endDate.getTime() - lastCollected.getTime());
      const dailyIncome = getDailyIncome(investment, currentUser, users, invs);
      const profitToCollect = (timeToCollectMs / msInADay) * dailyIncome;
      const isFinished = now.getTime() >= endDate.getTime();
      const amountToAdd = profitToCollect + (isFinished ? (investment.amount || 0) : 0);
      
      console.log({
        timeToCollectMs,
        dailyIncome,
        profitToCollect,
        amountToAdd
      });
  }
}
run();
