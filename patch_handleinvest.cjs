const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const target = `    const userVipLevel = VIP_LEVELS[currentUser.vipLevelIndex || 0];
    if (productType === "vip" && userVipLevel.levelIndex === 0) {
      triggerVisualNotification("alert", "Notice", \`This is a VIP product. You must be at least VIP1 to invest.\`);
      return;
    }`;

const replacement = `    const userVipLevel = VIP_LEVELS[currentUser.vipLevelIndex || 0];
    const isVipProduct = productType === "vip" || planName.toLowerCase().includes('vip') || planName.toLowerCase().includes('eq equity exchange project');
    if (isVipProduct && userVipLevel.levelIndex === 0) {
      triggerVisualNotification("alert", "Notice", \`This is a VIP product. You must be at least VIP1 to invest.\`);
      return;
    }`;

code = code.replace(target, replacement);
fs.writeFileSync('src/App.tsx', code);
