import 'dotenv/config';
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.VITE_SUPABASE_URL || "https://dummy.supabase.co";
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || "dummy";
const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
  const { data: d2, error: e2 } = await supabase.from("chat_messages").select("id").limit(1);
  console.log("chat_messages:", e2);
}
test();
