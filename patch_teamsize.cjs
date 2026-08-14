const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const target = `  const teamSize = currentUser
    ? users.filter((u) => u.referredBy === currentUser.referralCode).length
    : 0;`;

const replacement = `  let teamSize = 0;
  if (currentUser) {
    const levelA = users.filter(u => u.referredBy === currentUser.referralCode);
    const levelAIds = levelA.map(u => u.referralCode);
    const levelB = users.filter(u => u.referredBy && levelAIds.includes(u.referredBy));
    const levelBIds = levelB.map(u => u.referralCode);
    const levelC = users.filter(u => u.referredBy && levelBIds.includes(u.referredBy));
    teamSize = levelA.length + levelB.length + levelC.length;
  }`;

code = code.replace(target, replacement);
fs.writeFileSync('src/App.tsx', code);
