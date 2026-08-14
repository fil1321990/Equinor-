const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function check() {
    const { data: invs } = await supabase.from('investments').select('*').limit(10);
    const { data: products } = await supabase.from('products').select('*');
    
    // simulate frontend filter
    for (const inv of invs) {
        const product = products.find(p => (p.name || '').trim().toLowerCase() === (inv.planName || '').trim().toLowerCase());
        const pType = (product ? (product.product_type || product.type || "general") : "general").toLowerCase();
        const pName = (inv.planName || (product && product.name) || '').toLowerCase();
        const isVip = (product && (product.is_vip === true || pType === 'vip' || (product.category && product.category.toLowerCase() === 'vip'))) || pName.includes('vip') || pName.includes('eq equity exchange project') || pName.includes('exclusive');
        const isSpecial = pType === "special" || pName.includes('cash deviden') || pName.includes('cash dividend');
        
        console.log(`Plan: ${inv.planName}, pType: ${pType}, isVip: ${isVip}, isSpecial: ${isSpecial}`);
    }
}
check();
