const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function check() {
    const uId = '0f989dfb-d031-4d77-b705-6574abbe7c3c';
    const { data: user } = await supabase.from('users').select('*').eq('id', uId).single();
    const { data: txs } = await supabase.from('transactions').select('*').eq('userId', uId);
    const { data: incs } = await supabase.from('incomeRecords').select('*').eq('userId', uId);
    const { data: invs } = await supabase.from('investments').select('*').eq('userId', uId);
    
    let totalDeposits = 0;
    txs.forEach(t => { if(t.type==='deposit' && t.status==='approved') totalDeposits+=t.amount; });
    
    let totalIncome = 0;
    incs.forEach(i => totalIncome+=i.amount);
    
    console.log({
        balance: user.balance,
        deposits: totalDeposits,
        income: totalIncome,
        invs: invs.length
    });
}
check();
