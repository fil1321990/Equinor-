const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(/todayDepTotal\.toLocaleString\(\)/g, 'Number(todayDepTotal || 0).toLocaleString()');
content = content.replace(/depTotal\.toLocaleString\(\)/g, 'Number(depTotal || 0).toLocaleString()');
content = content.replace(/todayWithTotal\.toLocaleString\(\)/g, 'Number(todayWithTotal || 0).toLocaleString()');
content = content.replace(/withTotal\.toLocaleString\(\)/g, 'Number(withTotal || 0).toLocaleString()');
content = content.replace(/invTotal\.toLocaleString\(\)/g, 'Number(invTotal || 0).toLocaleString()');
content = content.replace(/commTotal\.toLocaleString\(\)/g, 'Number(commTotal || 0).toLocaleString()');
content = content.replace(/allTimeRedemptionAmount\.toLocaleString\(\)/g, 'Number(allTimeRedemptionAmount || 0).toLocaleString()');

content = content.replace(/\{\(equinorSelectedPlan\.buyAmount \* Number\(buyingQuantity\)\)\.toLocaleString\(\)\}/g, '{Number(equinorSelectedPlan.buyAmount * Number(buyingQuantity) || 0).toLocaleString()}');
content = content.replace(/\{\(equinorSelectedPlan\.buyAmount \* Number\(buyingQuantity\) \* \(equinorSelectedPlan\.calculatedRoi \/ 100\)\)\.toLocaleString\(/g, '{Number(equinorSelectedPlan.buyAmount * Number(buyingQuantity) * (equinorSelectedPlan.calculatedRoi / 100) || 0).toLocaleString(');

content = content.replace(/\{\(amount \/ 1000\)\.toLocaleString\(\)\}/g, '{Number(amount / 1000 || 0).toLocaleString()}');

content = content.replace(/\{successAnimAmount\.toLocaleString\(/g, '{Number(successAnimAmount || 0).toLocaleString(');

fs.writeFileSync('src/App.tsx', content);
