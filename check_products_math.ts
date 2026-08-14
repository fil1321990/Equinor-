import fs from 'fs';
import { VIP_LEVELS, VIP_MEMBER_EXCLUSIVE_TIERS } from './src/services/vip.js';

const products = JSON.parse(fs.readFileSync('products.json', 'utf8'));

console.log("=== CHECKING ALL PRODUCTS IN PRODUCTS.JSON ===");
products.forEach((p: any) => {
  const min = p.min || 0;
  const days = p.days || p.total_duration_days || 1;
  const fixedDaily = p.fixedDailyReturn;
  const roi = p.roi;

  let calculatedDaily = 0;
  if (fixedDaily != null && fixedDaily !== undefined) {
    calculatedDaily = Number(fixedDaily);
  } else if (roi != null && roi !== undefined && days > 0) {
    // Check if roi is total return % or daily %
    calculatedDaily = (min * (1 + roi / 100)) / days;
  }

  const totalIncome = calculatedDaily * days;
  console.log(`Product: "${p.name}" | Min: ₦${min} | Days: ${days} | FixedDaily: ${fixedDaily} | ROI: ${roi}% | DailyInc: ₦${calculatedDaily.toFixed(2)} | TotalInc: ₦${totalIncome.toFixed(2)}`);
});
