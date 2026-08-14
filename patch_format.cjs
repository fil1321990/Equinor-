const fs = require('fs');
let app = fs.readFileSync('src/App.tsx', 'utf8');

const target = `function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(amount);
}`;

const replace = `function formatCurrency(amount: number) {
  const safeAmount = Math.max(0, isNaN(amount) ? 0 : amount);
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(safeAmount);
}`;

if (app.includes(target)) {
  app = app.replace(target, replace);
  fs.writeFileSync('src/App.tsx', app);
  console.log("Patched formatCurrency");
} else {
  console.log("Not found");
}
