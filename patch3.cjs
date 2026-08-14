const fs = require('fs');
let app = fs.readFileSync('src/App.tsx', 'utf8');

app = app.replace(/if \(planName\.toLowerCase\(\) === "vip team exclusive project"\) \{[\s\S]*?const aLevelSubordinates = users\.filter\(u => u\.referredBy === currentUser\.referralCode\)\.length;[\s\S]*?if \(aLevelSubordinates < 10\) \{[\s\S]*?triggerVisualNotification\("alert", "Notice", "You need at least 10 team members to purchase the VIP Team Exclusive Project\."\);[\s\S]*?return;[\s\S]*?\}[\s\S]*?\}/, `if (planName.toLowerCase() === "vip team exclusive project") {
      if (userVipLevel.levelIndex < 9) {
        triggerVisualNotification("alert", "Notice", "You must be at least VIP9 to purchase the VIP Team Exclusive Project.");
        return;
      }
      const aLevelActiveSubordinates = users.filter(u => u.referredBy === currentUser.referralCode && investments.some(inv => inv.userId === u.id && inv.status === 'active')).length;
      if (aLevelActiveSubordinates < 10) {
        triggerVisualNotification("alert", "Notice", "You need at least 10 active direct team members to purchase the VIP Team Exclusive Project.");
        return;
      }
    }`);

app = app.replace(/if \(isVipTeam\) \{[\s\S]*?const aLevelSubordinates = users\.filter\(u => u\.referredBy === currentUser\.referralCode\)\.length;[\s\S]*?if \(aLevelSubordinates < 10\) \{[\s\S]*?triggerVisualNotification\("alert", "Notice", "You need at least 10 team members to purchase the VIP Team Exclusive Project\."\);[\s\S]*?return;[\s\S]*?\}[\s\S]*?\}/, `if (isVipTeam) {
                                  if (VIP_LEVELS[currentUser.vipLevelIndex || 0].levelIndex < 9) {
                                    triggerVisualNotification("alert", "Notice", "You must be at least VIP9 to purchase the VIP Team Exclusive Project.");
                                    return;
                                  }
                                  const aLevelActiveSubordinates = users.filter(u => u.referredBy === currentUser.referralCode && investments.some(inv => inv.userId === u.id && inv.status === 'active')).length;
                                  if (aLevelActiveSubordinates < 10) {
                                    triggerVisualNotification("alert", "Notice", "You need at least 10 active direct team members to purchase the VIP Team Exclusive Project.");
                                    return;
                                  }
                                }`);

fs.writeFileSync('src/App.tsx', app);
console.log("Patched");
