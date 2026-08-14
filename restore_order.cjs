const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function restore() {
    const userId = '99bbc7c0-a54d-48f6-b86e-c4fb2e08e850';
    
    // Add Dogger Bank order
    const startDate = new Date().toISOString();
    const endDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    
    const newInv = {
        userId,
        planName: 'Dogger bank',
        amount: 16000,
        expectedRoi: 600,
        fixedDailyReturn: 600,
        startDate,
        endDate,
        lastCollectedDate: null,
        status: 'active',
        expiryNotified: false,
        tPlusDays: 1,
        quantity: 1,
        total_duration_days: 30,
        payout_cycle_days: null
    };
    
    const { data, error } = await supabase.from('investments').insert(newInv).select();
    console.log('Restored order:', data, error);
}
restore();
