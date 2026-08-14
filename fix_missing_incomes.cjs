const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function fix() {
    const { data: comms } = await supabase.from('commissions').select('*').eq('type', 'product_activation');
    
    // Check if these are already in incomeRecords
    const { data: incs } = await supabase.from('incomeRecords').select('*').like('planName', 'Product Activation%');
    
    const incMap = new Set();
    incs.forEach(i => {
        // use amount and date to match roughly, or userId and amount and time
        const key = `${i.userId}-${i.amount}-${new Date(i.date).getTime()}`;
        incMap.add(key);
    });
    
    const missing = [];
    for (let c of comms) {
        // match on time diff < 1000ms
        let found = false;
        for (let i of incs) {
             if (i.userId === c.userId && i.amount === c.amount) {
                  const diff = Math.abs(new Date(i.date).getTime() - new Date(c.date).getTime());
                  if (diff < 10000) {
                      found = true;
                      break;
                  }
             }
        }
        
        if (!found) {
            missing.push({
                userId: c.userId,
                amount: c.amount,
                planName: `Product Activation L${c.level || 1}`,
                date: c.date
            });
        }
    }
    
    console.log(`Found ${missing.length} missing income records for product activation.`);
    if (missing.length > 0) {
        console.log('Inserting...');
        const { error } = await supabase.from('incomeRecords').insert(missing);
        console.log('Done', error);
    }
}
fix();
