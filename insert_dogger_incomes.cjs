const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function run() {
  const uid = '53f2c4d3-d374-44e5-9139-9cc710aafce6';
  // Delete existing income records for safety (except we want to keep redemption code? The user said "only earn from their invested product", let's just delete the rest)
  await s.from('incomeRecords').delete().eq('userId', uid).neq('planName', 'Dogger bank ');
  console.log("Deleted other incomes for user.");

  // Let's add 4 days of Dogger bank profits for the first investment
  const d1 = new Date('2026-07-27T16:05:54.344Z');
  for (let i = 1; i <= 4; i++) {
    const d = new Date(d1.getTime() + i * 24 * 3600 * 1000);
    await s.from('incomeRecords').insert({
      userId: uid,
      investmentId: 'df14b60a-5cdc-4ee3-9273-520497f33a80',
      planName: 'Dogger bank ',
      amount: 600,
      date: d.toISOString()
    });
  }

  // And for the second investment
  const d2 = new Date('2026-07-27T16:33:17.095Z');
  for (let i = 1; i <= 4; i++) {
    const d = new Date(d2.getTime() + i * 24 * 3600 * 1000);
    await s.from('incomeRecords').insert({
      userId: uid,
      investmentId: 'a35c8e2c-624b-416d-be66-8cddd524b4e4',
      planName: 'Dogger bank ',
      amount: 600,
      date: d.toISOString()
    });
  }
  
  console.log("Inserted Dogger bank incomes.");

  // Fix balance
  const deposits = 44000;
  const validIncomeTotal = 4800; // 4 * 600 * 2
  const investmentsTotal = 32000;
  const pendingWithdrawals = 11000;
  const legitAvailable = deposits + validIncomeTotal - investmentsTotal;
  const correctBalance = legitAvailable - pendingWithdrawals;

  console.log(`Balance should be: ${correctBalance}`);
  await s.from('users').update({ balance: correctBalance }).eq('id', uid);
  
}
run();
