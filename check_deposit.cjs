const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function check() {
    const { data: usersRef } = await supabase.from('users').select('id, name, balance, referralCode').like('referralCode', '%474795%');
    console.log('User:', usersRef);
    
    if (usersRef && usersRef.length > 0) {
        const userId = usersRef[0].id;
        const { data: txs } = await supabase.from('transactions').select('id, amount, status, date').eq('userId', userId).eq('type', 'deposit');
        console.log('Deposits:', txs);
    }
}
check();
