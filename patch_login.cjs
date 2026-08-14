const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// The login form is wrapped in a flex-col inside the login page.
// In the login page:
code = code.replace(/<div className="w-full h-full min-h-\[100dvh\] bg-\[#0A0E2E\] relative border-0 flex flex-col p-6">/g,
'<div className="w-full h-full min-h-[100dvh] bg-[#0A0E2E] relative border-0 flex flex-col p-6 max-w-md mx-auto">');

code = code.replace(/<div className="w-full h-full min-h-\[100dvh\] bg-\[#0A0E2E\] relative border-0 flex flex-col pt-12">/g,
'<div className="w-full h-full min-h-[100dvh] bg-[#0A0E2E] relative border-0 flex flex-col pt-12 max-w-md mx-auto">');

code = code.replace(/<div className="w-full h-full min-h-\[100dvh\] bg-\[#0A0E2E\] relative border-0 flex flex-col p-6 items-center justify-center">/g,
'<div className="w-full h-full min-h-[100dvh] bg-[#0A0E2E] relative border-0 flex flex-col p-6 items-center justify-center max-w-md mx-auto">');

fs.writeFileSync('src/App.tsx', code);
console.log("Login patched!");
