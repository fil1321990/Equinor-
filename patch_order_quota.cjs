const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const target = `  {/* Full single width block below the 3-up grid for Price */}
  <div className="bg-[#E8E9FF] rounded-[8px] py-1.5 px-3 mb-2 flex flex-col items-center justify-center text-center">
    <div className="text-[#5B5FEF] font-bold text-[14px]">Price: ₦{inv.amount.toLocaleString()}</div>
    <div className="text-[#5B5FEF] text-[10px] mt-0.5">Payment amount</div>
  </div>`;

const replacement = `  {/* Full single width block below the 3-up grid for Price */}
  <div className="bg-[#E8E9FF] rounded-[8px] py-1.5 px-4 mb-2 flex justify-between items-center text-center">
    <div className="flex flex-col items-center">
      <div className="text-[#5B5FEF] font-bold text-[14px]">₦{inv.amount.toLocaleString()}</div>
      <div className="text-[#5B5FEF] text-[10px] mt-0.5">Payment amount</div>
    </div>
    <div className="w-[1px] h-6 bg-[#5B5FEF]/20 mx-2"></div>
    <div className="flex flex-col items-center">
      <div className="text-[#5B5FEF] font-bold text-[14px]">{inv.quantity || 1}</div>
      <div className="text-[#5B5FEF] text-[10px] mt-0.5">Quota / Quantity</div>
    </div>
  </div>`;

code = code.replace(target, replacement);
fs.writeFileSync('src/App.tsx', code);
