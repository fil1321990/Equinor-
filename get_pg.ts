import 'dotenv/config';
import { createClient } from "@supabase/supabase-js";
const supabaseUrl = process.env.VITE_SUPABASE_URL || "https://dummy.supabase.co";
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || "dummy";
const supabase = createClient(supabaseUrl, process.env.VITE_SUPABASE_SERVICE_ROLE_KEY || supabaseKey);
async function run() {
  const { data, error } = await supabase.rpc('run_sql', { sql_query: `
    CREATE TABLE IF NOT EXISTS chat_messages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "senderId" TEXT,
        "receiverId" TEXT,
        text TEXT,
        timestamp TEXT
    );
    ALTER TABLE chat_messages DISABLE ROW LEVEL SECURITY;
  `});
  console.log("Creation:", error);
}
run();
