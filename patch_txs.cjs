const fs = require('fs');
let app = fs.readFileSync('src/App.tsx', 'utf8');

const target1 = `  const [txFilterStatus, setTxFilterStatus] = useState<"all" | "pending" | "completed" | "failed">("all");`;
const replace1 = `  const [txFilterStatus, setTxFilterStatus] = useState<"all" | "pending" | "approved" | "rejected">("all");`;

const target2 = `                   <option value="all">All Statuses</option>
                   <option value="pending">Pending</option>
                   <option value="completed">Completed</option>
                   <option value="failed">Failed</option>`;
const replace2 = `                   <option value="all">All Statuses</option>
                   <option value="pending">Pending</option>
                   <option value="approved">Approved</option>
                   <option value="rejected">Rejected</option>`;

const target3 = `                            <span className={\`text-[11px] font-medium px-2 py-0.5 rounded-full flex items-center gap-1.5 \${t.status === 'completed' ? 'bg-green-500/20 text-green-400' : t.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}\`}>
                              {t.status === 'completed' && <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse shadow-[0_0_5px_rgba(74,222,128,0.8)]"></span>}
                              {t.status.charAt(0).toUpperCase() + t.status.slice(1)}
                            </span>`;
const replace3 = `                            <span className={\`text-[11px] font-medium px-2 py-0.5 rounded-full flex items-center gap-1.5 \${t.status === 'approved' ? 'bg-green-500/20 text-green-400' : t.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}\`}>
                              {t.status === 'approved' && <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse shadow-[0_0_5px_rgba(74,222,128,0.8)]"></span>}
                              {t.status.charAt(0).toUpperCase() + t.status.slice(1)}
                            </span>`;

let found = true;
if (app.includes(target1)) app = app.replace(target1, replace1); else { found = false; console.log("Missing target 1"); }
if (app.includes(target2)) app = app.replace(target2, replace2); else { found = false; console.log("Missing target 2"); }
if (app.includes(target3)) app = app.replace(target3, replace3); else { found = false; console.log("Missing target 3"); }

if (found) {
  fs.writeFileSync('src/App.tsx', app);
  console.log("Patched tx rendering");
}
