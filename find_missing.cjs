const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function check() {
    // 1. Find all users who deposited 16000 and status is approved
    const { data: deposits } = await supabase.from('transactions').select('*').eq('type', 'deposit').eq('amount', 16000).eq('status', 'approved');
    
    for (let dep of deposits) {
        // Check if this user has a Dogger Bank investment
        const { data: invs } = await supabase.from('investments').select('*').eq('userId', dep.userId);
        const hasDogger = invs.some(i => i.planName.toLowerCase().includes('dogger'));
        
        if (!hasDogger) {
            console.log(`User ${dep.userId} (Deposit ${dep.id} at ${dep.date}) has NO Dogger Bank investment!`);
            // Check their balance to see if they purchased it or if the balance is still 16000+
            const { data: user } = await supabase.from('users').select('id, balance, referralCode').eq('id', dep.userId).single();
            console.log(` -> Balance is ${user.balance}. User referral code: ${user.referralCode}`);
        }
    }
}
check();
