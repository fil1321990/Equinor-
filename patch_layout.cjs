const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Remove phone-like wrapper on desktop
code = code.replace(/w-full max-w-\[480px\] h-full md:h-\[95vh\] bg-\[#0A0E2E\] md:rounded-\[2.5rem\] overflow-hidden shadow-2xl relative border-0 md:border-\[6px\] border-\[#1a1e4e\]\/50/g,
"w-full w-full h-full min-h-[100dvh] bg-[#0A0E2E] relative border-0");

// 2. Remove max-w-md mx-auto
code = code.replace(/w-full max-w-md mx-auto/g, "w-full max-w-7xl mx-auto");

// 3. The parent container has md:py-4 and flex items-center justify-center
code = code.replace(/h-\[100dvh\] md:min-h-screen bg-\[#0A0E2E\] flex justify-center items-center md:py-4 relative overflow-hidden/g,
"min-h-[100dvh] bg-[#0A0E2E] relative overflow-hidden");

fs.writeFileSync('src/App.tsx', code);
console.log("Layout patched!");
