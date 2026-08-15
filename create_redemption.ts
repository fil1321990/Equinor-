import { supabase } from './src/supabase.js';

async function main() {
  const code = "GIFT200";
  const amount = 200;
  const maxUsers = 500;
  const validityMinutes = 30;

  const { data, error } = await supabase.from('products').insert([
    {
      name: code,
      type: 'redemption_code',
      min: amount,
      max_quota: maxUsers,
      "tPlusDays": validityMinutes,
      roi: Date.now(),
      title: "[]"
    }
  ]);

  if (error) {
    console.error("Error creating code:", error);
  } else {
    console.log(`Created redemption code: ${code}`);
  }
}

main();
