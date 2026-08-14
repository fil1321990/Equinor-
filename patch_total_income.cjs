const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const target = `                          const tier = VIP_MEMBER_EXCLUSIVE_TIERS[userLevelName];
                          if (tier) {
                            totalIncome = tier.totalRevenue * (inv.quantity || 1);
                            if (tier.dailyIncome > 0) cycleDays = tier.totalRevenue / tier.dailyIncome;
                          }`;

const replacement = `                          const tier = VIP_MEMBER_EXCLUSIVE_TIERS[userLevelName];
                          if (tier) {
                            totalIncome = tier.totalRevenue;
                            if (tier.dailyIncome > 0) cycleDays = tier.totalRevenue / tier.dailyIncome;
                          }`;

code = code.replace(target, replacement);
fs.writeFileSync('src/App.tsx', code);
