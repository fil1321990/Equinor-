import { getDailyIncome } from "./src/lib/earnings";
import { VIP_LEVELS, VIP_MEMBER_EXCLUSIVE_TIERS } from "./src/services/vip";

console.log("VIP1 Tier Data:", VIP_MEMBER_EXCLUSIVE_TIERS["VIP1"]);

const mockInv: any = {
  planName: "VIP member exclusive project",
  amount: 0,
  expectedRoi: 0,
  fixedDailyReturn: 280,
  total_duration_days: 500,
  quantity: 1
};
const mockUser: any = {
  vipLevelIndex: 1, // VIP1
};
const result = getDailyIncome(mockInv, mockUser, [], []);
console.log("Calculated Daily Return:", result);
