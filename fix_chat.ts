import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();
const supabase = createClient(process.env.VITE_SUPABASE_URL!, process.env.VITE_SUPABASE_ANON_KEY!);

async function run() {
  const { data, error } = await supabase.rpc('execute_sql', { sql: `
    CREATE TABLE IF NOT EXISTS chat_messages (
        id text DEFAULT gen_random_uuid()::text PRIMARY KEY,
        "senderId" text,
        "receiverId" text,
        text text,
        timestamp timestamp with time zone DEFAULT now()
    );
    ALTER TABLE chat_messages DISABLE ROW LEVEL SECURITY;
  ` });
  console.log("Create chat_messages:", error);

  const { data: d2, error: e2 } = await supabase.rpc('execute_sql', { sql: `
    ALTER PUBLICATION supabase_realtime ADD TABLE chat_messages;
  ` });
  console.log("Add to publication:", e2);
  
  const { data: d3, error: e3 } = await supabase.rpc('execute_sql', { sql: `
    NOTIFY pgrst, 'reload schema';
  ` });
  console.log("Reload schema:", e3);
}
run();
