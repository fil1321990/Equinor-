const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function fix() {
    const { data: wrongInvs } = await supabase.from('investments').select('*').eq('planName', 'Dogger 16K Plan');
    for (let inv of wrongInvs) {
        console.log(`Fixing planName for investment ${inv.id} (user ${inv.userId})`);
        await supabase.from('investments').update({ planName: 'Dogger bank' }).eq('id', inv.id);
    }
}
fix();
