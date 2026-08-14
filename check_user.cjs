const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function check() {
    const { data: users } = await supabase.from('users').select('*').eq('referralCode', '309658');
    if (users && users.length > 0) {
        console.log("User details:", JSON.stringify(users[0], null, 2));
        
        // Also check their investments
        const { data: invs } = await supabase.from('investments').select('*').eq('userId', users[0].id);
        console.log(`\nInvestments (${invs ? invs.length : 0}):`, JSON.stringify(invs, null, 2));
        
        // Check transactions
        const { data: txs } = await supabase.from('transactions').select('*').eq('userId', users[0].id);
        console.log(`\nTransactions (${txs ? txs.length : 0}):`, JSON.stringify(txs, null, 2));
    } else {
        console.log("User not found with referral code 309658.");
    }
}
check();
