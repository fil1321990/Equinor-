const fs = require('fs');
let code = fs.readFileSync('src/store.tsx', 'utf8');

const target = `  const createInvestment = async (
    planName: string,
    amount: number,
    dailyProfit: number,
    totalProfit: number,
    duration: number,
    type: "VIP" | "Standard" | "Welfare",
    product?: Product,
    quantity?: number
  ) => {
    if (!currentUser) return;
    
    if ((window as any).isInvesting) return;
    (window as any).isInvesting = true;
    try {
      const { data: latestUser } = await supabase.from('users').select('balance').eq('id', currentUser.id).single();
      const currentBalance = Number(latestUser?.balance || currentUser.balance || 0);

      if (product) {`;

const replacement = `  const createInvestment = async (
    planName: string,
    amount: number,
    expectedRoi: number,
    durationDays: number,
    fixedDailyReturn?: number,
    tPlusDays?: number,
    quantity?: number,
    totalDurationDays?: number,
    payoutCycleDays?: number
  ) => {
    if (!currentUser) return;
    
    if ((window as any).isInvesting) return;
    (window as any).isInvesting = true;
    try {
      const { data: latestUser } = await supabase.from('users').select('balance').eq('id', currentUser.id).single();
      const currentBalance = Number(latestUser?.balance || currentUser.balance || 0);
      const product = products.find(p => p.name === planName) as any;

      if (product) {`;

code = code.replace(target, replacement);

const target2 = `    setCurrentUser((prev) =>
      prev ? { ...prev, balance: currentBalance - amount } : prev,
    );

    const finalDuration = product?.total_duration_days || product?.days || duration || 30;
    const finalCycle = product?.payout_cycle_days || product?.tPlusDays || 1;
    const finalExpectedRoi = product?.roi || (dailyProfit * duration) || 0;
    const finalFixedDailyReturn = product?.fixedDailyReturn || dailyProfit;

    const inv = {
      userId: currentUser.id,
      planName,
      amount,
      expectedRoi: finalExpectedRoi,
      fixedDailyReturn: finalFixedDailyReturn,
      tPlusDays: finalCycle,
      quantity: quantity || 1,
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 86400000 * finalDuration).toISOString(),
      status: "active" as const,
    };`;

const replacement2 = `    setCurrentUser((prev) =>
      prev ? { ...prev, balance: currentBalance - amount } : prev,
    );

    const finalDuration = totalDurationDays || product?.total_duration_days || product?.days || durationDays || 30;
    const finalCycle = payoutCycleDays || product?.payout_cycle_days || product?.tPlusDays || tPlusDays || 1;
    const finalExpectedRoi = expectedRoi;
    const finalFixedDailyReturn = fixedDailyReturn;

    const inv = {
      userId: currentUser.id,
      planName,
      amount,
      expectedRoi: finalExpectedRoi,
      fixedDailyReturn: finalFixedDailyReturn,
      tPlusDays: finalCycle,
      quantity: quantity || 1,
      total_duration_days: finalDuration,
      payout_cycle_days: finalCycle,
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 86400000 * finalDuration).toISOString(),
      status: "active" as const,
    };`;

code = code.replace(target2, replacement2);
fs.writeFileSync('src/store.tsx', code);
