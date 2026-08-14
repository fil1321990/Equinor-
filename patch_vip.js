const fs = require('fs');
let code = fs.readFileSync('src/services/vip.ts', 'utf8');
code = code.replace(
  '"SVIP10": { dailyIncome: 5850, totalRevenue: 2925000 },\n  "Crown": { dailyIncome: 5850, totalRevenue: 2925000 },',
  '"SVIP10": { dailyIncome: 5850, totalRevenue: 2925000 },\n  "Crown": { dailyIncome: 5850, totalRevenue: 2925000 },\n  "City Agent": { dailyIncome: 5850, totalRevenue: 2925000 },'
);
fs.writeFileSync('src/services/vip.ts', code);
