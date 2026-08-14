const fs = require('fs');
let app = fs.readFileSync('src/App.tsx', 'utf8');

// Replace VIP9 checks
app = app.replace(/if \(userVipLevel.levelIndex < 9\) \{[\s\S]*?return;\s*\}/, '');
app = app.replace(/if \(VIP_LEVELS\[currentUser\.vipLevelIndex \|\| 0\]\.levelIndex < 9\) \{[\s\S]*?return;\s*\}/, '');

app = app.replace(/if \(plan\.name\.toLowerCase\(\) === 'vip team exclusive project'\) \{[\s\S]*?triggerVisualNotification\("alert", "Notice", "You must be at least VIP9 to purchase the VIP Team Exclusive Project\."\);[\s\S]*?return;\s*\}/g, '');

// Replace 30 with 10 for aLevelSubordinates
app = app.replace(/if \(aLevelSubordinates < 30\) \{[\s\S]*?triggerVisualNotification\("alert", "Notice", "You need at least 30 team members to purchase the VIP Team Exclusive Project\."\);[\s\S]*?return;\s*\}/g, 'if (aLevelSubordinates < 10) {\ntriggerVisualNotification("alert", "Notice", "You need at least 10 team members to purchase the VIP Team Exclusive Project.");\nreturn;\n}');

fs.writeFileSync('src/App.tsx', app);
console.log("Patched");
