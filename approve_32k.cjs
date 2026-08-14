const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function approve() {
    const { data: usersRef } = await supabase.from('users').select('*').eq('referralCode', '935192');
    
    if (usersRef && usersRef.length > 0) {
        const user = usersRef[0];
        const userId = user.id;
        
        console.log(`Found user ${user.name} (Ref: ${user.referralCode}) - Current Balance: ${user.balance}`);
        
        const { data: txs } = await supabase.from('transactions')
            .select('*')
            .eq('userId', userId)
            .eq('type', 'deposit')
            .eq('status', 'pending');
        
        if (txs && txs.length > 0) {
            const tx = txs.find(t => Number(t.amount) === 32000) || txs[0];
            console.log('Found pending deposit tx:', tx.id, 'Amount:', tx.amount);
            
            // 1. Update tx
            await supabase.from('transactions').update({ status: 'approved' }).eq('id', tx.id);
            console.log('Transaction marked as approved.');
            
            // 2. Update user balance
            const newBalance = Number(user.balance || 0) + Number(tx.amount);
            await supabase.from('users').update({ balance: newBalance }).eq('id', userId);
            console.log('User balance updated to:', newBalance);

            // 3. Create income record
            await supabase.from('incomeRecords').insert({
                userId: userId,
                amount: Number(tx.amount),
                planName: 'Deposit Approved',
                date: new Date().toISOString()
            });
            console.log('Income record added successfully.');
        } else {
            console.log('No pending deposits found for this user.');
        }
    } else {
        console.log('User not found with referralCode 935192.');
    }
}
approve();
