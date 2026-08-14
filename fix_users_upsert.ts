import { createClient } from "@supabase/supabase-js";

const rawSupabaseUrl = process.env.VITE_SUPABASE_URL || 'https://ahtyswnvbvixmegrhcls.supabase.co';
const supabaseUrl = rawSupabaseUrl.replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFodHlzd252YnZpeG1lZ3JoY2xzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUzODMyOTEsImV4cCI6MjEwMDk1OTI5MX0.Xapgq2IA5-GsUVtl3XbGo6_OdY9lskowU_OICKkrcYU';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function run() {
  const { data, error } = await supabase.from('users').upsert({
    id: "10000000-1000-4000-8000-100000000000",
    name: "Test User",
    email: "test@example.com",
    phone: "123456789",
    role: "user"
  }, { onConflict: 'id' });
  console.log("Upsert result:", data, error);
}

run();
