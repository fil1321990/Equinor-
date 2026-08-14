const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function check() {
    const { data: invs } = await supabase.from('investments').select('planName');
    const { data: prods } = await supabase.from('products').select('name');
    
    const prodNames = new Set(prods.map(p => p.name.trim().toLowerCase()));
    const missing = new Set();
    
    for (let i of invs) {
        const pName = (i.planName || '').trim().toLowerCase();
        if (!prodNames.has(pName)) {
            missing.add(i.planName);
        }
    }
    
    console.log('Investments with no matching product in products table:', Array.from(missing));
}
check();
