import { supabase } from './src/supabase.js';

async function seedInvestments() {
  const { data: users } = await supabase.from('users').select('*');
  const { data: products } = await supabase.from('products').select('*');
  if (!users || !products) return;

  console.log("=== SEEDING ACTIVE INVESTMENTS FOR USERS ===");

  const now = new Date();
  const thirtyDaysLater = new Date(now.getTime() + 86400000 * 30);
  const fourHundredDaysLater = new Date(now.getTime() + 86400000 * 400);

  const sampleProductsMap = new Map();
  products.forEach(p => sampleProductsMap.set(p.name, p));

  const starterVip = sampleProductsMap.get("Starter VIP") || { name: "Starter VIP", min: 20000, fixedDailyReturn: 746.67, days: 30, roi: 12 };
  const basicVip = sampleProductsMap.get("Basic VIP") || { name: "Basic VIP", min: 30000, fixedDailyReturn: 1120, days: 30, roi: 12 };
  const doggerBank = sampleProductsMap.get("Dogger bank ") || { name: "Dogger bank ", min: 16000, fixedDailyReturn: 600, days: 30, roi: 12.5 };
  const eqTower = sampleProductsMap.get(" EQ PRIME TOWER EQUITY") || { name: " EQ PRIME TOWER EQUITY", min: 45000, fixedDailyReturn: 900, days: 400, roi: 700 };
  const eqAberdeen = sampleProductsMap.get("EQ's ABERDEEN OFFICE ") || { name: "EQ's ABERDEEN OFFICE ", min: 155000, fixedDailyReturn: 3500, days: 400, roi: 803 };

  for (const user of users) {
    if (user.role === 'admin') continue;

    let prodToAssign = starterVip;
    let endDt = thirtyDaysLater;

    if (user.vipLevelIndex >= 5) {
      prodToAssign = eqAberdeen;
      endDt = fourHundredDaysLater;
    } else if (user.vipLevelIndex >= 3) {
      prodToAssign = eqTower;
      endDt = fourHundredDaysLater;
    } else if (user.vipLevelIndex >= 2) {
      prodToAssign = basicVip;
      endDt = thirtyDaysLater;
    } else if (user.vipLevelIndex >= 1) {
      prodToAssign = doggerBank;
      endDt = thirtyDaysLater;
    }

    const inv = {
      userId: user.id,
      planName: prodToAssign.name,
      amount: prodToAssign.min,
      expectedRoi: prodToAssign.roi || 12,
      fixedDailyReturn: prodToAssign.fixedDailyReturn,
      tPlusDays: 1,
      quantity: 1,
      startDate: now.toISOString(),
      endDate: endDt.toISOString(),
      status: "active"
    };

    const { data: created, error } = await supabase.from('investments').insert(inv).select().single();
    if (error) {
      console.error(`Error creating investment for ${user.phone}:`, error.message);
    } else {
      console.log(`Created Active Product "${prodToAssign.name}" for User ${user.phone} (VIP${user.vipLevelIndex}) | Daily Income: ₦${prodToAssign.fixedDailyReturn}`);
    }
  }
}

seedInvestments();
