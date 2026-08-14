import { createClient } from "@supabase/supabase-js";
const supabaseUrl = 'https://ahtyswnvbvixmegrhcls.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFodHlzd252YnZpeG1lZ3JoY2xzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUzODMyOTEsImV4cCI6MjEwMDk1OTI5MX0.Xapgq2IA5-GsUVtl3XbGo6_OdY9lskowU_OICKkrcYU';
const supabase = createClient(supabaseUrl, supabaseKey);

async function clean() {
  await supabase.from('investments').delete().eq('planName', 'Test Plan');
  await supabase.from('investments').delete().eq('planName', 'Starter VIP');
  console.log("Deleted test investments");
}
clean();
