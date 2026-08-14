const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const target1 = `                        const dailyIncome = getDailyIncome(inv, currentUser, users, investments);
                        const profitAccrued = (readingElapsedMs / invMsInADay) * dailyIncome;`;

const replacement1 = `                        const dailyIncome = getDailyIncome(inv, currentUser, users, investments);
                        let cycleDays = inv.total_duration_days || inv.days || Math.round((invEnd.getTime() - invStart.getTime()) / (1000 * 3600 * 24));
                        let totalIncome = dailyIncome * cycleDays;
                        if (inv.planName && inv.planName.toLowerCase() === "vip member exclusive project") {
                          let userLevelName = currentUser ? (VIP_LEVELS[currentUser.vipLevelIndex || 0]?.name || "VIP0") : "VIP0";
                          if (userLevelName === "VIP0") userLevelName = "VIP1";
                          const tier = VIP_MEMBER_EXCLUSIVE_TIERS[userLevelName];
                          if (tier) {
                            totalIncome = tier.totalRevenue * (inv.quantity || 1);
                            if (tier.dailyIncome > 0) cycleDays = tier.totalRevenue / tier.dailyIncome;
                          }
                        } else if (inv.planName && inv.planName.toLowerCase() === "eq equity exchange project") {
                          let userLevelName = currentUser ? (VIP_LEVELS[currentUser.vipLevelIndex || 0]?.name || "VIP0") : "VIP0";
                          if (userLevelName === "VIP0") userLevelName = "VIP1";
                          const tier = EQUITY_EXCHANGE_TIERS[userLevelName] || EQUITY_EXCHANGE_TIERS["VIP1"];
                          cycleDays = 1;
                          totalIncome = tier.get24h;
                        }
                        const profitAccrued = (readingElapsedMs / invMsInADay) * dailyIncome;`;

code = code.replace(target1, replacement1);

const target2 = `      <div className="flex flex-col items-center text-center px-1 overflow-hidden">
        <div className="text-[#5B5FEF] font-semibold text-[11px] sm:text-[12px] truncate w-full">{inv.total_duration_days || inv.days || Math.round((invEnd.getTime() - invStart.getTime()) / (1000 * 3600 * 24))} D</div>
        <div className="text-[#5B5FEF] text-[9px] sm:text-[10px] whitespace-nowrap">Cycle</div>
      </div>
      <div className="flex flex-col items-center text-center px-1 overflow-hidden">
        <div className="text-[#5B5FEF] font-semibold text-[11px] sm:text-[12px] truncate w-full">₦{(dailyIncome * (inv.total_duration_days || inv.days || Math.round((invEnd.getTime() - invStart.getTime()) / (1000 * 3600 * 24)))).toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}</div>
        <div className="text-[#5B5FEF] text-[9px] sm:text-[10px] whitespace-nowrap">Total income</div>
      </div>`;

const replacement2 = `      <div className="flex flex-col items-center text-center px-1 overflow-hidden">
        <div className="text-[#5B5FEF] font-semibold text-[11px] sm:text-[12px] truncate w-full">{cycleDays} D</div>
        <div className="text-[#5B5FEF] text-[9px] sm:text-[10px] whitespace-nowrap">Cycle</div>
      </div>
      <div className="flex flex-col items-center text-center px-1 overflow-hidden">
        <div className="text-[#5B5FEF] font-semibold text-[11px] sm:text-[12px] truncate w-full">₦{totalIncome.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}</div>
        <div className="text-[#5B5FEF] text-[9px] sm:text-[10px] whitespace-nowrap">Total income</div>
      </div>`;

code = code.replace(target2, replacement2);
fs.writeFileSync('src/App.tsx', code);
