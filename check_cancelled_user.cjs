const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function check() {
    const userId = '99e84823-fb7a-4408-a92d-698ed87f30af';
    const { data: user } = await supabase.from('users').select('*').eq('id', userId).single();
    const { data: txs } = await supabase.from('transactions').select('*').eq('userId', userId);
    console.log('User:', user);
    console.log('Transactions:', txs);
}
check();
