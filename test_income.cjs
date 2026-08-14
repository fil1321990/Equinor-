const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');
async function run() {
  const inv = {
    amount: 16000,
    expectedRoi: -13125,
    fixedDailyReturn: -43.75,
    startDate: '2026-07-27T17:43:40.131+00:00',
    endDate: '2027-05-23T17:43:40.131+00:00',
    quantity: 30
  };
  const durationMs = (new Date(inv.endDate).getTime() - new Date(inv.startDate).getTime());
  const durationDays = Math.round(durationMs / (1000 * 3600 * 24)) || 1;
    
  let dailyIncome = 0;
  if (inv.fixedDailyReturn != null && Number(inv.fixedDailyReturn) > 0) {
    dailyIncome = Number(inv.fixedDailyReturn) * (inv.quantity || 1);
  } else {
    let roi = Number(inv.expectedRoi || 0);
    if (roi > 10000) roi = 12;
    const totalAmount = Number(inv.amount || 0);
    dailyIncome = (totalAmount * (1 + roi / 100)) / Math.max(1, durationDays);
  }
  
  dailyIncome = Number(Math.max(0, dailyIncome).toFixed(2));
  console.log("Calculated:", dailyIncome);
}
run();
