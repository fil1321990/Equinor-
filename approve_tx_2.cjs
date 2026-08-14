const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function approve() {
    const txId = 'e2e72e84-8bb0-4a91-ae21-3f8013458b25';
    const userId = '48635f1b-bbb5-4712-bf48-a371e718283f';
    
    // update tx
    const { data: updatedTx, error: errTx } = await supabase.from('transactions').update({ status: 'approved' }).eq('id', txId).select();
    console.log('Updated Tx:', updatedTx, errTx);
    
    if (updatedTx && updatedTx.length > 0) {
        // get user current balance
        const { data: user } = await supabase.from('users').select('balance').eq('id', userId).single();
        const newBalance = (user.balance || 0) + 16000;
        
        // update user balance
        const { data: updatedUser, error: errU } = await supabase.from('users').update({ balance: newBalance }).eq('id', userId).select();
        console.log('Updated User:', updatedUser, errU);
    }
}
approve();
