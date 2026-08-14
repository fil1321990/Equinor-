import { supabase } from './src/supabase.js';

async function auditProducts() {
  const { data: products } = await supabase.from('products').select('*');
  if (!products) return;

  console.log("=== AUDITING PRODUCTS ===");
  for (const p of products) {
    let fixedDaily = p.fixedDailyReturn;
    let roi = p.roi;
    let min = p.min || 0;
    let days = p.days || p.total_duration_days || 30;

    // Fix corrupted ROI values from timestamps
    if (roi != null && Number(roi) > 10000) {
      roi = 12; // default reasonable ROI %
    }

    // Assign explicit fixedDailyReturn if null for standard products
    if (fixedDaily == null || fixedDaily === undefined) {
      if (p.name === 'Starter VIP') fixedDaily = 746.67;
      else if (p.name === 'Basic VIP') fixedDaily = 1120;
      else if (p.name === 'Standard VIP') fixedDaily = 1493.33;
      else if (min > 0 && days > 0) {
        fixedDaily = Number(((min * (1 + (roi || 12) / 100)) / days).toFixed(2));
      } else {
        fixedDaily = 0;
      }
    }

    // Update in Supabase
    await supabase.from('products').update({
      fixedDailyReturn: fixedDaily,
      roi: roi,
      days: days
    }).eq('id', p.id);

    console.log(`Updated Product: "${p.name}" | Min: ₦${min} | Days: ${days} | FixedDaily: ₦${fixedDaily} | ROI: ${roi}%`);
  }
}

auditProducts();
