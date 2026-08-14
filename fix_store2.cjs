const fs = require('fs');
let code = fs.readFileSync('src/store.tsx', 'utf8');
code = code.replace(
`            await supabase.from('commissions').insert(comm);
          }

          currentBuyer = referrerLoc;`,
`            await supabase.from('commissions').insert(comm);
            
            await supabase.from('incomeRecords').insert({
              userId: referrerLoc.id,
              amount: commissionAmount,
              planName: \`Product Activation L\${levelNum}\`,
              date: comm.date
            });
          }

          currentBuyer = referrerLoc;`);
fs.writeFileSync('src/store.tsx', code);
