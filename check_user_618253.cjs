const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function check() {
    const { data: users } = await supabase.from('users').select('*').like('referralCode', '%618253%');
    console.log('User:', users);
    
    if (users && users.length > 0) {
        const userId = users[0].id;
        
        const { data: txs } = await supabase.from('transactions').select('*').eq('userId', userId);
        console.log('Transactions:', txs);
        
        const { data: invs } = await supabase.from('investments').select('*').eq('userId', userId);
        console.log('Investments:', invs);
        
        const { data: incs } = await supabase.from('incomeRecords').select('*').eq('userId', userId);
        console.log('Income Records:', incs);
    }
}
check();
