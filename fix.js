const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// Use regex replacements safely
content = content.replace(/\{cost\.toLocaleString\(\)\}/g, '{Number(cost || 0).toLocaleString()}');
content = content.replace(/\$\{cost\.toLocaleString\(\)\}/g, '${Number(cost || 0).toLocaleString()}');
content = content.replace(/\{plan\.min\.toLocaleString\(\)\}/g, '{Number(plan.min || 0).toLocaleString()}');
content = content.replace(/\{get24h\.toLocaleString\(/g, '{Number(get24h || 0).toLocaleString(');
content = content.replace(/\{calculatedDailyReturn\.toLocaleString\(/g, '{Number(calculatedDailyReturn || 0).toLocaleString(');
content = content.replace(/\{totalIncome\.toLocaleString\(/g, '{Number(totalIncome || 0).toLocaleString(');
content = content.replace(/\{inv\.amount\.toLocaleString\(\)\}/g, '{Number(inv.amount || 0).toLocaleString()}');
content = content.replace(/\{c\.amount\.toLocaleString\(\)\}/g, '{Number(c.amount || 0).toLocaleString()}');
content = content.replace(/tx\.amount\.toLocaleString\(\)/g, 'Number(tx.amount || 0).toLocaleString()');
content = content.replace(/\{user\.balance\.toLocaleString\(\)\}/g, '{Number(user.balance || 0).toLocaleString()}');
content = content.replace(/\{equinorSelectedPlan\.buyAmount\.toLocaleString\(\)\}/g, '{Number(equinorSelectedPlan.buyAmount || 0).toLocaleString()}');
content = content.replace(/\{totalInvestmentAmount\.toLocaleString\(/g, '{Number(totalInvestmentAmount || 0).toLocaleString(');
content = content.replace(/\{totalCanBeCollected\.toLocaleString\(/g, '{Number(totalCanBeCollected || 0).toLocaleString(');
content = content.replace(/\{dailyIncome\.toLocaleString\(/g, '{Number(dailyIncome || 0).toLocaleString(');
content = content.replace(/\{accruedIncome\.toLocaleString\(\)\}/g, '{Number(accruedIncome || 0).toLocaleString()}');
content = content.replace(/\{todayIncome\.toLocaleString\(\)\}/g, '{Number(todayIncome || 0).toLocaleString()}');
content = content.replace(/\{yesterdayIncome\.toLocaleString\(\)\}/g, '{Number(yesterdayIncome || 0).toLocaleString()}');
content = content.replace(/\{profitAccrued\.toLocaleString\(/g, '{Number(profitAccrued || 0).toLocaleString(');

fs.writeFileSync('src/App.tsx', content);

content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(/\{stagedPayoutAmount\.toLocaleString\(/g, '{Number(stagedPayoutAmount || 0).toLocaleString(');
content = content.replace(/\{currentUser\.balanceAlertThreshold\.toLocaleString\(\)\}/g, '{Number(currentUser.balanceAlertThreshold || 0).toLocaleString()}');
content = content.replace(/\{VIP_MEMBER_EXCLUSIVE_TIERS\[currentVipLevel\.name\]\.dailyIncome\.toLocaleString\(\)\}/g, '{Number(VIP_MEMBER_EXCLUSIVE_TIERS[currentVipLevel.name].dailyIncome || 0).toLocaleString()}');
content = content.replace(/\{VIP_MEMBER_EXCLUSIVE_TIERS\[currentVipLevel\.name\]\.totalRevenue\.toLocaleString\(\)\}/g, '{Number(VIP_MEMBER_EXCLUSIVE_TIERS[currentVipLevel.name].totalRevenue || 0).toLocaleString()}');
content = content.replace(/\{EQUITY_EXCHANGE_TIERS\[currentVipLevel\.name\]\.get24h\.toLocaleString\(\)\}/g, '{Number(EQUITY_EXCHANGE_TIERS[currentVipLevel.name].get24h || 0).toLocaleString()}');
content = content.replace(/\{Number\(currentUser\?\.balance \|\| 0\)\.toLocaleString\(\)\}/g, '{Number(currentUser?.balance || 0).toLocaleString()}');

fs.writeFileSync('src/App.tsx', content);
