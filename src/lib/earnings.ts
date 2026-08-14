import type { Investment, User } from "../store";
import { VIP_LEVELS, VIP_MEMBER_EXCLUSIVE_TIERS } from "../services/vip";

export function getDailyIncome(
  investment: Investment,
  user: User | undefined,
  allUsers: User[],
  allInvestments: Investment[]
): number {
  const durationMs = (investment.startDate && investment.endDate) ? (new Date(investment.endDate).getTime() - new Date(investment.startDate).getTime()) : 0;
  const durationDays = Math.round(durationMs / (1000 * 3600 * 24)) || investment.total_duration_days || 1;
  
  let dailyIncome = 0;

  if (investment.fixedDailyReturn != null && Number(investment.fixedDailyReturn) > 0) {
    dailyIncome = Number(investment.fixedDailyReturn) * (investment.quantity || 1);
  } else {
    let roi = Number(investment.expectedRoi || 0);
    // Sanitize accidental timestamp ROI values (> 10000%)
    if (roi > 10000 || roi < -100) roi = 12;
    const totalAmount = Number(investment.amount || 0);
    dailyIncome = (totalAmount * (1 + roi / 100)) / Math.max(1, durationDays);
  }

  if ((investment.planName || "").toLowerCase() === "vip member exclusive project") {
    let effIdx = user ? Math.max(user.vipLevelIndex || 0, 1) : 1;
    let userLevelName = VIP_LEVELS[effIdx]?.name || "VIP1";
    
    const baseDaily = VIP_MEMBER_EXCLUSIVE_TIERS[userLevelName]?.dailyIncome || 280;
    dailyIncome = baseDaily;
  }

  if ((investment.planName || "").toLowerCase() === "vip team exclusive project" && user && investment.id !== "mock") {
    const aLevelSubordinateUids = allUsers
      .filter((u) => {
        if (!u.referredBy) return false;
        const ref = String(u.referredBy).trim();
        return ref === String(user.referralCode || "").trim() || ref === String(user.id || "").trim() || ref === String(user.phone || "").trim();
      })
      .map((u) => u.id);
    let subordinateTotalDailyIncome = 0;
            
    // Calculate total daily income of all A-level subordinates
    const subordinateInvestments = allInvestments.filter(
      (inv) => aLevelSubordinateUids.includes(inv.userId) && inv.status === 'active'
    );
            
    for (const subInv of subordinateInvestments) {
      const subUser = allUsers.find(u => u.id === subInv.userId);
      subordinateTotalDailyIncome += getDailyIncome(subInv, subUser, [], []);
    }
    const bonus = subordinateTotalDailyIncome * 0.01;
    const baseReturn = investment.fixedDailyReturn != null ? Number(investment.fixedDailyReturn) : 300;
    dailyIncome = (baseReturn + bonus);
  }

  dailyIncome = Number(Math.max(0, dailyIncome).toFixed(2));
  return dailyIncome;
}
