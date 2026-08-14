const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const target = `    <div className="flex flex-col items-center">
      <div className="text-[#5B5FEF] font-bold text-[14px]">{inv.quantity || 1}</div>
      <div className="text-[#5B5FEF] text-[10px] mt-0.5">Quota / Quantity</div>
    </div>`;

const replacement = `    <div className="flex flex-col items-center">
      <div className="text-[#5B5FEF] font-bold text-[14px]">{inv.quantity || 1} / {(() => {
        try {
          const product = products.find(p => p.name === inv.planName) as any;
          if (inv.planName.toLowerCase() === 'vip member exclusive project') return 1;
          if (product && product.maxQuota) return product.maxQuota;
        } catch(e) {}
        return '∞';
      })()}</div>
      <div className="text-[#5B5FEF] text-[10px] mt-0.5">Quota / Quantity</div>
    </div>`;

code = code.replace(target, replacement);
fs.writeFileSync('src/App.tsx', code);
