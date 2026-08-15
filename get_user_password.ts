import { supabase } from './src/supabase.js';

async function main() {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('phone', '08120124114');

  if (error) {
    console.error("Error fetching user:", error);
  } else {
    console.log("User data:", data);
  }
}
main();
