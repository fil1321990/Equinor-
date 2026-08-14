const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function approve() {
    const { data: usersRef } = await supabase.from('users').select('*').like('referralCode', '%502540%');
    console.log('Users by Ref:', usersRef);
    
    if (usersRef && usersRef.length > 0) {
        const user = usersRef[0];
        const userId = user.id;
        
        const { data: txs } = await supabase.from('transactions').select('*').eq('userId', userId).eq('type', 'deposit').eq('status', 'pending');
        console.log('Pending txs:', txs);
        
        if (txs && txs.length > 0) {
            // Find the 16k deposit
            const tx = txs.find(t => Number(t.amount) === 16000) || txs[0];
            console.log('Approving tx:', tx.id, 'Amount:', tx.amount);
            
            // update tx
            const { data: updatedTx, error: errTx } = await supabase.from('transactions').update({ status: 'approved' }).eq('id', tx.id).select();
            console.log('Updated Tx:', updatedTx, errTx);
            
            // update user balance
            const newBalance = Number(user.balance || 0) + Number(tx.amount);
            const { data: updatedUser, error: errU } = await supabase.from('users').update({ balance: newBalance }).eq('id', userId).select();
            console.log('Updated User:', updatedUser, errU);

            // create income record for UI history
            await supabase.from('incomeRecords').insert({
                userId: userId,
                amount: Number(tx.amount),
                planName: 'Deposit Approved',
                date: new Date().toISOString()
            });
            console.log('Income record added');
        } else {
            console.log('No pending deposits found for this user.');
        }
    } else {
        console.log('User not found.');
    }
}
approve();
