import { supabase } from './src/supabase.js';
async function main() {
  const { data, error } = await supabase.from('products').select('*').eq('type', 'redemption_code');
  console.log("Codes:", data);
}
main();
