const fs = require('fs');
let app = fs.readFileSync('src/App.tsx', 'utf8');

const t1 = `₦{Number(dailyIncome || 0).toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}`;
const r1 = `₦{Math.max(0, Number(dailyIncome || 0)).toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}`;

const t2 = `₦{Number(totalIncome || 0).toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}`;
const r2 = `₦{Math.max(0, Number(totalIncome || 0)).toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}`;

const t3 = `+₦{Number(profitAccrued || 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
const r3 = `+₦{Math.max(0, Number(profitAccrued || 0)).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;

const t4 = `₦{Number(stagedPayoutAmount || 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
const r4 = `₦{Math.max(0, Number(stagedPayoutAmount || 0)).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;

app = app.replace(t1, r1);
app = app.replace(t2, r2);
app = app.replace(t3, r3);
app = app.replace(t4, r4);

fs.writeFileSync('src/App.tsx', app);
console.log("Patched profits");
