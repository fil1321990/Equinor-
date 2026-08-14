const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const target = `              for (const inv of activeInvestments) {
                if (!stagedCollections.includes(inv.id)) continue;
                
                const invNow = new Date();`;

const replacement = `              for (const inv of activeInvestments) {
                const invNow = new Date();`;

if (code.includes(target)) {
    fs.writeFileSync('src/App.tsx', code.replace(target, replacement));
    console.log("Patched Collect All to actually collect all!");
} else {
    console.log("Target not found!");
}
