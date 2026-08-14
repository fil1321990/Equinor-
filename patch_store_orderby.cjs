const fs = require('fs');
let code = fs.readFileSync('src/store.tsx', 'utf8');

const t1 = `    fetchAllRows("users"),`;
const r1 = `    fetchAllRows("users", "createdAt", true),`;

const t2 = `    fetchAllRows("products"),`;
const r2 = `    fetchAllRows("products", "id", true),`;

const t3 = `    fetchAllRows("commissions"),`;
const r3 = `    fetchAllRows("commissions", "date", false),`;

const t4 = `    fetchAllRows("incomeRecords"),`;
const r4 = `    fetchAllRows("incomeRecords", "date", false),`;

const t5 = `    fetchAllRows("system_deposit_accounts"),`;
const r5 = `    fetchAllRows("system_deposit_accounts", "id", true),`;

code = code.replace(t1, r1);
code = code.replace(t2, r2);
code = code.replace(t3, r3);
code = code.replace(t4, r4);
code = code.replace(t5, r5);

fs.writeFileSync('src/store.tsx', code);
console.log("Patched store to use explicit order by");
