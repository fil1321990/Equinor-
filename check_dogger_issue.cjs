const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function analyze() {
    // 1. Delete the accidental duplicate for 618253
    await supabase.from('investments').delete().eq('id', '06c44747-13c9-41ec-bf33-7c4278ae5030');
    console.log('Deleted duplicate order 06c44747-13c9-41ec-bf33-7c4278ae5030');

    const userId = '99bbc7c0-a54d-48f6-b86e-c4fb2e08e850'; // 618253

    // 2. Fetch user 618253
    const { data: user } = await supabase.from('users').select('id, balance, referralCode').eq('id', userId).single();
    
    // 3. Fetch all their investments
    const { data: invs } = await supabase.from('investments').select('*').eq('userId', userId);
    console.log('User 618253 investments:', invs);

    // 4. Fetch all their income records
    const { data: incs } = await supabase.from('incomeRecords').select('*').eq('userId', userId);
    console.log('User 618253 incomeRecords:', incs);
    
    // 5. Look for users with 'Dogger 16K Plan' vs 'Dogger bank'
    const { data: allInvs } = await supabase.from('investments').select('planName');
    const nameCounts = {};
    for (let i of allInvs) {
        nameCounts[i.planName] = (nameCounts[i.planName] || 0) + 1;
    }
    console.log('Investment plan names in DB:', nameCounts);
}
analyze();
