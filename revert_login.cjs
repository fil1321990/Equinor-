const fs = require('fs');
let app = fs.readFileSync('src/App.tsx', 'utf8');

const target = `            {/* Quick Access for Preview */}
            <div className="mt-6 pt-4 border-t border-white/10">
              <p className="text-white/50 text-[11px] text-center mb-3 uppercase tracking-widest font-bold">Preview Accounts</p>
              <div className="flex gap-3">
                <button 
                  onClick={() => {
                    setLoginIdentifier("07026161875");
                    setLoginPassword("Kenneth123boy");
                  }}
                  className="flex-1 bg-white/5 hover:bg-white/10 text-white/80 py-2.5 rounded-xl text-sm font-medium border border-white/5 transition-colors"
                >
                  Fill User
                </button>
                <button 
                  onClick={() => {
                    setLoginIdentifier("tarabasnookeracademy@gmail.com");
                    setLoginPassword("1321990");
                  }}
                  className="flex-1 bg-gradient-to-r from-[#6B2EFF]/20 to-[#00D4FF]/20 hover:from-[#6B2EFF]/40 hover:to-[#00D4FF]/40 text-[#00D4FF] py-2.5 rounded-xl text-sm font-bold border border-[#00D4FF]/20 transition-colors shadow-[0_0_15px_rgba(0,212,255,0.1)]"
                >
                  Fill Admin
                </button>
              </div>
            </div>`;

if (app.includes(target)) {
  app = app.replace(target, '');
  fs.writeFileSync('src/App.tsx', app);
  console.log("Reverted");
} else {
  console.log("Target not found");
}
