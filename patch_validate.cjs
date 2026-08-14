const fs = require('fs');
let store = fs.readFileSync('src/store.tsx', 'utf8');

const targetWithdrawal = `  const requestWithdrawal = async (
    amount: number,
    bankDetails: { bankName: string; accountNumber: string; accountName?: string },
  ): Promise<{ success: boolean; message?: string }> => {
    if (!currentUser || (window as any).isWithdrawing) return { success: false, message: "Not logged in or request pending" };
    (window as any).isWithdrawing = true;
    try {
      if (currentUser.withdrawalRestricted) {`;

const replaceWithdrawal = `  const requestWithdrawal = async (
    amount: number,
    bankDetails: { bankName: string; accountNumber: string; accountName?: string },
  ): Promise<{ success: boolean; message?: string }> => {
    if (isNaN(amount) || amount <= 0) return { success: false, message: "Invalid amount" };
    if (!currentUser || (window as any).isWithdrawing) return { success: false, message: "Not logged in or request pending" };
    (window as any).isWithdrawing = true;
    try {
      if (currentUser.withdrawalRestricted) {`;

const targetInvest = `  const createInvestment = async (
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
    try {`;

const replaceInvest = `  const createInvestment = async (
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
    if (isNaN(amount) || amount <= 0) return { success: false, error: "Invalid amount" };
    
    if ((window as any).isInvesting) return;
    (window as any).isInvesting = true;
    try {`;

if (store.includes(targetWithdrawal)) {
  store = store.replace(targetWithdrawal, replaceWithdrawal);
  store = store.replace(targetInvest, replaceInvest);
  fs.writeFileSync('src/store.tsx', store);
  console.log("Patched validations");
} else {
  console.log("Targets not found");
}
