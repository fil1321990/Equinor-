const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const target1 = `                                if (plan.type === "vip" && VIP_LEVELS[currentUser.vipLevelIndex || 0].levelIndex === 0) {`;

const replacement1 = `                                const isVipProduct = plan.type === "vip" || plan.name.toLowerCase().includes("vip") || plan.name.toLowerCase().includes("eq equity exchange project");
                                if (isVipProduct && VIP_LEVELS[currentUser.vipLevelIndex || 0].levelIndex === 0) {`;

code = code.replaceAll(target1, replacement1);
fs.writeFileSync('src/App.tsx', code);
