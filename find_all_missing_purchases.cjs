const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function check() {
    const { data: users } = await supabase.from('users').select('*');
    const { data: txs } = await supabase.from('transactions').select('*').eq('status', 'approved');
    const { data: invs } = await supabase.from('investments').select('*');
    const { data: incs } = await supabase.from('incomeRecords').select('*');
    
    const usersToFix = [];

    for (const u of users) {
        let totalDeposits = 0;
        let totalWithdrawals = 0;
        
        txs.filter(t => t.userId === u.id).forEach(t => {
            if (t.type === 'deposit') totalDeposits += Number(t.amount);
            if (t.type === 'withdrawal') totalWithdrawals += Number(t.amount);
        });
        
        let totalIncome = 0;
        incs.filter(i => i.userId === u.id).forEach(i => {
            totalIncome += Number(i.amount);
        });
        
        let totalInvestmentsAmount = 0;
        invs.filter(i => i.userId === u.id).forEach(i => {
            totalInvestmentsAmount += Number(i.amount);
        });
        
        // They bought a product if:
        // deposits + income - withdrawals - balance > 0
        const apparentSpent = totalDeposits + totalIncome - totalWithdrawals - Number(u.balance);
        
        // If apparent spent is greater than their recorded investments amount, they are missing an investment!
        if (apparentSpent > totalInvestmentsAmount + 100) { // +100 for some tolerance
            console.log(`User ${u.id} (Ref: ${u.referralCode}) has apparent spent ${apparentSpent}, but recorded investments is ${totalInvestmentsAmount}`);
            
            // if apparent spent is exactly 16000 or close, it's missing Dogger Bank
            if (Math.abs(apparentSpent - totalInvestmentsAmount - 16000) < 100) {
                 usersToFix.push(u);
            }
        }
    }
    
    console.log(`Found ${usersToFix.length} users needing Dogger bank restoration.`);
    console.log(usersToFix.map(u => u.referralCode));
}
check();
