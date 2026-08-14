import 'dotenv/config';
import { createClient } from "@supabase/supabase-js";
const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || "dummy";
const supabase = createClient(supabaseUrl, supabaseKey);

async function fix() {
  const { error } = await supabase.rpc('execute_sql', { 
    sql: `ALTER TABLE investments ADD COLUMN IF NOT EXISTS quantity integer DEFAULT 1; ALTER TABLE investments ADD COLUMN IF NOT EXISTS "tPlusDays" integer DEFAULT 1;` 
  });
  console.log("Fix error:", error);
}
fix();
