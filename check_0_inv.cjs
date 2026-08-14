const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function check() {
    const { data: users } = await supabase.from('users').select('*');
    const { data: invs } = await supabase.from('investments').select('*');
    const { data: txs } = await supabase.from('transactions').select('*').eq('status', 'approved');
    
    for (const u of users) {
        const uInvs = invs.filter(i => i.userId === u.id);
        const uTxs = txs.filter(t => t.userId === u.id);
        
        let depositTotal = 0;
        uTxs.forEach(t => { if(t.type === 'deposit') depositTotal += Number(t.amount); });
        
        let wdTotal = 0;
        uTxs.forEach(t => { if(t.type === 'withdrawal') wdTotal += Number(t.amount); });
        
        if (depositTotal >= 16000 && uInvs.length === 0 && Number(u.balance) < 16000) {
            console.log(`User ${u.id} deposited ${depositTotal}, balance ${u.balance}, wd ${wdTotal}, 0 invs!`);
        }
    }
}
check();
