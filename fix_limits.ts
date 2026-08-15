import { supabase } from './src/supabase.js';

async function main() {
  const { error } = await supabase
    .from('products')
    .update({ maxQuota: 500 })
    .in('name', ['EQUINOR500', 'GIFT200']);

  if (error) {
    console.error("Update failed:", error);
  } else {
    console.log("Successfully fixed maxQuota for the codes.");
  }
}
main();
