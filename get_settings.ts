import { supabase } from './src/supabase.js';

async function main() {
  const { data, error } = await supabase.from('system_settings').select('*');
  console.log("All settings:", data);
  console.log("Error:", error);
}
main();
