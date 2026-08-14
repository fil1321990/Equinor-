const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const target = `                                    <div className="text-xs text-slate-500 mb-2 font-mono">ID: {user.id}</div>
                                    <div className="text-xs text-slate-600 mb-3">Balance: ₦{user.balance.toLocaleString()}</div>`;

const replacement = `                                    <div className="text-xs text-slate-500 mb-2 font-mono">ID: {user.id}</div>
                                    <div className="text-xs text-slate-600 mb-1">Balance: ₦{user.balance.toLocaleString()}</div>
                                    <div className="text-xs text-slate-600 mb-3">
                                       Team Size (Total): {
                                          (() => {
                                             const levelA = users.filter(u => u.referredBy === user.referralCode);
                                             const levelAIds = levelA.map(u => u.referralCode);
                                             const levelB = users.filter(u => u.referredBy && levelAIds.includes(u.referredBy));
                                             const levelBIds = levelB.map(u => u.referralCode);
                                             const levelC = users.filter(u => u.referredBy && levelBIds.includes(u.referredBy));
                                             return levelA.length + levelB.length + levelC.length;
                                          })()
                                       }
                                    </div>`;

code = code.replace(target, replacement);
fs.writeFileSync('src/App.tsx', code);
