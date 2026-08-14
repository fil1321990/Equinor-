const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function check() {
    const { data: users } = await supabase.from('users').select('*');
    const { data: txs } = await supabase.from('transactions').select('*').eq('status', 'approved');
    const { data: invs } = await supabase.from('investments').select('*');
    
    for (const u of users) {
        const uTxs = txs.filter(t => t.userId === u.id && t.type === 'deposit');
        const has16kDeposit = uTxs.some(t => Number(t.amount) === 16000 || Number(t.amount) === 15000); // Sometimes fees?
        
        const uInvs = invs.filter(i => i.userId === u.id);
        const hasDogger = uInvs.some(i => i.planName.toLowerCase().includes('dogger'));
        
        if (has16kDeposit && !hasDogger) {
            // If they have less balance than 16000, they must have spent it. If they have no other investment, it's a missing dogger.
            if (Number(u.balance) < 15000 && uInvs.length === 0) {
                 console.log(`Missing Dogger for user ${u.id} (Ref: ${u.referralCode}), Balance: ${u.balance}`);
            }
        }
        
        // Also check if any user bought Dogger Bank but it has the wrong name (handled in previous step, but just in case)
        if (!hasDogger && uInvs.some(i => i.amount === 16000)) {
            console.log(`User ${u.id} has a 16000 investment but it's not named Dogger! -> ${uInvs.find(i => i.amount === 16000).planName}`);
        }
    }
}
check();
