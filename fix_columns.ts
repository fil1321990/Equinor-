import { createClient } from "@supabase/supabase-js";

const rawSupabaseUrl = 'https://ahtyswnvbvixmegrhcls.supabase.co';
const supabaseUrl = rawSupabaseUrl.replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFodHlzd252YnZpeG1lZ3JoY2xzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUzODMyOTEsImV4cCI6MjEwMDk1OTI5MX0.Xapgq2IA5-GsUVtl3XbGo6_OdY9lskowU_OICKkrcYU';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function run() {
  const sql = `
ALTER TABLE products ADD COLUMN IF NOT EXISTS description text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS "total_duration_days" integer;
ALTER TABLE products ADD COLUMN IF NOT EXISTS "payout_cycle_days" integer;
ALTER TABLE products ADD COLUMN IF NOT EXISTS "globalQuota" integer;
ALTER TABLE products ADD COLUMN IF NOT EXISTS "max_quota" integer;
ALTER TABLE products ADD COLUMN IF NOT EXISTS "sold_count" integer DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS "promoClosingDate" timestamp with time zone;
ALTER TABLE products ADD COLUMN IF NOT EXISTS "countsForVip" boolean DEFAULT false;

ALTER TABLE users ADD COLUMN IF NOT EXISTS "balanceAlertThreshold" numeric;
ALTER TABLE users ADD COLUMN IF NOT EXISTS "withdrawalRestricted" boolean DEFAULT false;
ALTER TABLE users ADD COLUMN IF NOT EXISTS "mustChangePassword" boolean DEFAULT false;

-- ensure system_deposit_accounts
CREATE TABLE IF NOT EXISTS system_deposit_accounts (
  id text DEFAULT gen_random_uuid()::text PRIMARY KEY,
  "bankName" text,
  "accountName" text,
  "accountNumber" text
);
ALTER TABLE system_deposit_accounts DISABLE ROW LEVEL SECURITY;
  `;
  const { data, error } = await supabase.rpc('run_sql', { sql_query: sql });
  console.log("data:", data, "error:", error);
}

run();
