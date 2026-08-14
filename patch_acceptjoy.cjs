const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const target = `              <button 
                onClick={() => {
                  if (stagedInvId) {
                    setStagedCollections(prev => [...prev, stagedInvId]);
                  }
                  setActiveModal(null);
                }} 
                className="w-full h-12 rounded-full bg-gradient-to-r from-[#7B2FFF] to-[#5B5FEF] text-white font-bold tracking-wide active:scale-95 transition-transform shadow-[0_4px_12px_rgba(123,47,255,0.3)]"
              >
                Accept
              </button>`;

const replacement = `              <button 
                onClick={async () => {
                  if (stagedInvId) {
                    // Instantly collect
                    const res = await batchCollectEarnings([stagedInvId]);
                    if (res && res.success) {
                       setSuccessAnimType("general");
                       setSuccessAnimTitle("Added to balance successful");
                       setSuccessAnimMessage("Accrued profit collected successfully into your balance.");
                       setSuccessAnimAmount(res.amount || 0);
                       setActiveModal("successAnimated");
                       setShowConfetti(true);
                       setTimeout(() => setShowConfetti(false), 5000);
                    } else {
                       setActiveModal(null);
                       addNotification("Error", "Could not collect profit. Please try again.", "error");
                    }
                  } else {
                    setActiveModal(null);
                  }
                }} 
                className="w-full h-12 rounded-full bg-gradient-to-r from-[#7B2FFF] to-[#5B5FEF] text-white font-bold tracking-wide active:scale-95 transition-transform shadow-[0_4px_12px_rgba(123,47,255,0.3)]"
              >
                Accept
              </button>`;

if (code.includes(target)) {
    fs.writeFileSync('src/App.tsx', code.replace(target, replacement));
    console.log("Patched acceptJoy to collect instantly!");
} else {
    console.log("Target not found!");
}
