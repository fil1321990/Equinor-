const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const target = `                      const calculatedDailyReturn = getDailyIncome(mockInv, currentUser, users, investments);
                      const totalIncome = Number((calculatedDailyReturn * (plan.total_duration_days || plan.days || 1)).toFixed(2));`;

const replacement = `                      const calculatedDailyReturn = getDailyIncome(mockInv, currentUser, users, investments);
                      let totalIncome = Number((calculatedDailyReturn * (plan.total_duration_days || plan.days || 1)).toFixed(2));
                      let displayCycle = plan.total_duration_days || plan.days;
                      if (plan.name.toLowerCase() === 'vip member exclusive project' && currentUser) {
                        let userLevelName = VIP_LEVELS[currentUser.vipLevelIndex || 0]?.name || "VIP0";
                        if (userLevelName === "VIP0") userLevelName = "VIP1";
                        const tier = VIP_MEMBER_EXCLUSIVE_TIERS[userLevelName];
                        if (tier) {
                          totalIncome = tier.totalRevenue;
                          if (tier.dailyIncome > 0) displayCycle = tier.totalRevenue / tier.dailyIncome;
                        }
                      }`;

code = code.replace(target, replacement);

const target2 = `                              <div className="flex items-center justify-end font-bold text-[#1A1A1A] text-[12px] whitespace-nowrap">
                                Cycle: {plan.total_duration_days || plan.days} Days
                              </div>`;

const replacement2 = `                              <div className="flex items-center justify-end font-bold text-[#1A1A1A] text-[12px] whitespace-nowrap">
                                Cycle: {displayCycle} Days
                              </div>`;

code = code.replace(target2, replacement2);
fs.writeFileSync('src/App.tsx', code);
