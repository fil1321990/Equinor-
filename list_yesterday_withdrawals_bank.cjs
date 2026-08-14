const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function fetchList() {
    const { data: txs, error: txError } = await supabase.from('transactions')
        .select('*')
        .eq('type', 'withdrawal')
        .eq('status', 'pending');
        
    if (txError) {
        console.error("Error fetching txs:", txError);
        return;
    }

    const yesterdayTxs = txs.filter(tx => tx.date.startsWith('2026-08-12'));

    if (yesterdayTxs.length === 0) {
        console.log("No pending withdrawals for yesterday.");
        return;
    }

    const userIds = [...new Set(yesterdayTxs.map(tx => tx.userId))];
    const { data: users, error: userError } = await supabase.from('users')
        .select('id, name, referralCode')
        .in('id', userIds);
        
    if (userError) {
        console.error("Error fetching users:", userError);
        return;
    }

    const userMap = {};
    users.forEach(u => {
        userMap[u.id] = u;
    });

    const results = yesterdayTxs.map(tx => {
        const u = userMap[tx.userId] || { name: 'Unknown', referralCode: 'Unknown' };
        const bank = tx.bankDetails || {};
        return {
            amount: Number(tx.amount),
            name: u.name,
            id: u.referralCode,
            bankName: bank.bankName || 'N/A',
            accountName: bank.accountName || 'N/A',
            accountNumber: bank.accountNumber || 'N/A'
        };
    });

    results.sort((a, b) => a.amount - b.amount);

    results.forEach((r, idx) => {
        console.log(`${idx + 1}. Name: ${r.name} | ID: ${r.id} | Amount: ₦${r.amount.toLocaleString()}`);
        console.log(`   Bank: ${r.bankName} | Acct Name: ${r.accountName} | Acct No: ${r.accountNumber}\n`);
    });
}
fetchList();
