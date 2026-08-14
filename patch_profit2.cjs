const fs = require('fs');
let app = fs.readFileSync('src/App.tsx', 'utf8');

const t5 = `+₦{Number(successAnimAmount || 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
const r5 = `+₦{Math.max(0, Number(successAnimAmount || 0)).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;

app = app.replace(t5, r5);
fs.writeFileSync('src/App.tsx', app);
console.log("Patched profits 2");
