import { supabase } from './src/supabase.js';

async function main() {
  const { data, error } = await supabase.from('system_settings').select('*').in('key', ['managerLink', 'groupLink']);
  console.log("Settings:", data);
}
main();
