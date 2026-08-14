const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function check() {
    const { data: users } = await supabase.from('users').select('*').like('id', '%474795%');
    console.log('Users by ID:', users);

    const { data: usersPhone } = await supabase.from('users').select('*').like('phone', '%474795%');
    console.log('Users by Phone:', usersPhone);

    const { data: usersRef } = await supabase.from('users').select('*').like('referralCode', '%474795%');
    console.log('Users by Ref:', usersRef);
}
check();
