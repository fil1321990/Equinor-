import { createClient } from '@supabase/supabase-js';

const url = process.env.VITE_SUPABASE_URL.replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
const key = process.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(url, key);

async function run() {
  const { data, error } = await supabase.from('products').select('name, min, roi, fixedDailyReturn, days, total_duration_days, payout_cycle_days, type');
  if (error) console.error(error);
  else console.log(JSON.stringify(data, null, 2));
}
run();
