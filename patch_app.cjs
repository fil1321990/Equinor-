const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');
code = code.replace(
  '{/* Tags overlay */}\n                              <div className="absolute top-0 right-0 bg-gradient-to-r from-[#F97316] to-[#F59E0B] text-white text-[10px] font-bold px-4 py-1.5 rounded-bl-[16px] z-20 shadow-md leading-none uppercase tracking-widest">HOT</div>',
  `{/* Tags overlay */}
                              <div className="absolute top-0 right-0 bg-gradient-to-r from-[#F97316] to-[#F59E0B] text-white text-[10px] font-bold px-4 py-1.5 rounded-bl-[16px] z-20 shadow-md leading-none uppercase tracking-widest">
                                24H Returns: ₦{calculatedDailyReturn.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                              </div>`
);
fs.writeFileSync('src/App.tsx', code);
