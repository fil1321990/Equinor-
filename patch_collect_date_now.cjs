const fs = require('fs');
let code = fs.readFileSync('src/store.tsx', 'utf8');

// In batchCollectEarnings
code = code.replace(/const isFinished = \(lastCollected\.getTime\(\) \+ timeToCollectMs\) >= endDate\.getTime\(\);\s*const newStatus = isFinished \? "completed" : "active";\s*const newDateStr = new Date\(lastCollected\.getTime\(\) \+ timeToCollectMs\)\.toISOString\(\);/g, 
`const isFinished = now.getTime() >= endDate.getTime();
      const newStatus = isFinished ? "completed" : "active";
      const newDateStr = now.toISOString();`);

// And for single collectEarnings
code = code.replace(/const newLastCollected = new Date\(lastCollected\.getTime\(\) \+ timeToCollectMs\);\s*const isFinished = newLastCollected\.getTime\(\) >= endDate\.getTime\(\);\s*const newStatus = isFinished \? \("completed" as const\) : \("active" as const\);\s*const newDateStr = newLastCollected\.toISOString\(\);/g,
`const newLastCollected = now;
      const isFinished = newLastCollected.getTime() >= endDate.getTime();
      
      const newStatus = isFinished ? ("completed" as const) : ("active" as const);
      const newDateStr = newLastCollected.toISOString();`);

fs.writeFileSync('src/store.tsx', code);
console.log("Patched schedule to use 'now'!");
