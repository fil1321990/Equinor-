import { supabase } from './src/supabase.js';

async function main() {
  const { data, error } = await supabase.from('app_settings').select('*');
  console.log("All settings:", data);
}
main();
