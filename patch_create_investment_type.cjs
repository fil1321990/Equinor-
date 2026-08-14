const fs = require('fs');
let code = fs.readFileSync('src/store.tsx', 'utf8');

const target = `  createInvestment: (
    planName: string,
    amount: number,
    expectedRoi: number,
    durationDays: number,
    fixedDailyReturn?: number,
    tPlusDays?: number,
    quantity?: number,
  ) => Promise<{ success: boolean; message?: string } | undefined>;`;

const replacement = `  createInvestment: (
    planName: string,
    amount: number,
    expectedRoi: number,
    durationDays: number,
    fixedDailyReturn?: number,
    tPlusDays?: number,
    quantity?: number,
    totalDurationDays?: number,
    payoutCycleDays?: number
  ) => Promise<{ success: boolean; message?: string } | undefined>;`;

code = code.replace(target, replacement);
fs.writeFileSync('src/store.tsx', code);
