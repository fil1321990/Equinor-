import { createClient } from "@supabase/supabase-js";

const rawSupabaseUrl = process.env.VITE_SUPABASE_URL || 'https://ahtyswnvbvixmegrhcls.supabase.co';
const supabaseUrl = rawSupabaseUrl.replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFodHlzd252YnZpeG1lZ3JoY2xzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUzODMyOTEsImV4cCI6MjEwMDk1OTI5MX0.Xapgq2IA5-GsUVtl3XbGo6_OdY9lskowU_OICKkrcYU';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function run() {
  const sql = `
    ALTER TABLE chat_messages DROP CONSTRAINT IF EXISTS "chat_messages_senderId_fkey";
    ALTER TABLE chat_messages DROP CONSTRAINT IF EXISTS "chat_messages_receiverId_fkey";
    ALTER TABLE chat_messages DROP CONSTRAINT IF EXISTS "chat_messages_senderid_fkey";
    ALTER TABLE chat_messages DROP CONSTRAINT IF EXISTS "chat_messages_receiverid_fkey";
    ALTER TABLE chat_messages DROP CONSTRAINT IF EXISTS "chat_messages_senderId_fkey1";
    ALTER TABLE chat_messages DROP CONSTRAINT IF EXISTS "chat_messages_receiverId_fkey1";
  `;
  const { data, error } = await supabase.rpc('run_sql', { sql_query: sql });
  console.log("data:", data, "error:", error);
}

run();
