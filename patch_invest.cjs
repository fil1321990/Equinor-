const fs = require('fs');
let code = fs.readFileSync('src/store.tsx', 'utf8');

const target = `    setCurrentUser((prev) =>
      prev ? { ...prev, balance: prev.balance - amount } : prev,
    );`;

const replacement = `    setCurrentUser((prev) =>
      prev ? { ...prev, balance: currentBalance - amount } : prev,
    );`;

code = code.replace(target, replacement);
fs.writeFileSync('src/store.tsx', code);
