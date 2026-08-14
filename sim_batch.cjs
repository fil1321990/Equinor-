const investment = {
    id: '114bc8ad-e39d-45bc-93b4-b72430d19133',
    userId: '4f224c20-8c65-424d-a010-7891da172d57',
    planName: 'Dogger bank ',
    amount: 16000,
    expectedRoi: 12.5,
    fixedDailyReturn: 600,
    startDate: '2026-07-27T17:01:48.585+00:00',
    endDate: '2027-05-23T17:01:48.585+00:00',
    lastCollectedDate: '2026-07-31T02:49:38.18+00:00', // This is after their last collection, wait. Let's use the PREVIOUS collection date to simulate.
    tPlusDays: 1,
    quantity: 1
};
const now = new Date('2026-07-31T02:49:38.18+00:00'); // The exact time they collected
const lastCollected = new Date('2026-07-30T02:49:38.18+00:00'); // Assuming exactly 24 hours ago
const msInADay = 1000 * 3600 * 24;
const tPlusDays = investment.tPlusDays || 1;
const msInCycle = msInADay * tPlusDays;
const currentElapsedMs = Math.max(0, now.getTime() - lastCollected.getTime());
const maxAllowedElapsed = Math.min(msInCycle, currentElapsedMs);
const timeToCollectMs = Math.min(maxAllowedElapsed, new Date(investment.endDate).getTime() - lastCollected.getTime());

let dailyIncome = 0;
if (investment.fixedDailyReturn != null && Number(investment.fixedDailyReturn) > 0) {
  dailyIncome = Number(investment.fixedDailyReturn) * (investment.quantity || 1);
}
const profitToCollect = (timeToCollectMs / msInADay) * dailyIncome;
const totalToAdd = profitToCollect;
console.log({
  currentElapsedMs,
  maxAllowedElapsed,
  timeToCollectMs,
  dailyIncome,
  profitToCollect,
  totalToAdd
});
