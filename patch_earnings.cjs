const fs = require('fs');
let code = fs.readFileSync('src/lib/earnings.ts', 'utf8');

const target = `  if ((investment.planName || "").toLowerCase() === "vip member exclusive project") {
    let userLevelName = user ? (VIP_LEVELS[user.vipLevelIndex || 0]?.name || "VIP0") : "VIP0";
    if (userLevelName === "VIP0") userLevelName = "VIP1"; // Show at least VIP1 rates for preview/UI
    dailyIncome = (VIP_MEMBER_EXCLUSIVE_TIERS[userLevelName]?.dailyIncome || 0) * (investment.quantity || 1);
  }`;

const replacement = `  if ((investment.planName || "").toLowerCase() === "vip member exclusive project") {
    let userLevelName = user ? (VIP_LEVELS[user.vipLevelIndex || 0]?.name || "VIP0") : "VIP0";
    if (userLevelName === "VIP0") userLevelName = "VIP1"; // Show at least VIP1 rates for preview/UI
    dailyIncome = (VIP_MEMBER_EXCLUSIVE_TIERS[userLevelName]?.dailyIncome || 0); // Force quantity 1 since it was corrupted
  }`;

code = code.replace(target, replacement);
fs.writeFileSync('src/lib/earnings.ts', code);
