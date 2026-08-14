const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const target = `              if (orderTab === "special") return pType === "special" || isVip;
              if (orderTab === "vip") return isVip;
              return pType === "general" && !isVip;`;

const replacement = `              if (orderTab === "special") return pType === "special" && !isVip;
              if (orderTab === "vip") return isVip;
              return pType === "general" && !isVip;`;

code = code.replace(target, replacement);
fs.writeFileSync('src/App.tsx', code);
