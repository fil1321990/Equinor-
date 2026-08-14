import { supabase } from './src/supabase.js';

async function patch() {
  console.log("Applying patches...");
  const queries = [
    `ALTER TABLE products ADD COLUMN IF NOT EXISTS description text;`,
    `ALTER TABLE products ADD COLUMN IF NOT EXISTS "total_duration_days" integer;`,
    `ALTER TABLE products ADD COLUMN IF NOT EXISTS "payout_cycle_days" integer;`,
    `ALTER TABLE products ADD COLUMN IF NOT EXISTS "globalQuota" integer;`,
    `ALTER TABLE products ADD COLUMN IF NOT EXISTS "max_quota" integer;`,
    `ALTER TABLE products ADD COLUMN IF NOT EXISTS "sold_count" integer;`,
    `ALTER TABLE products ADD COLUMN IF NOT EXISTS "promoClosingDate" timestamp with time zone;`,
    `ALTER TABLE products ADD COLUMN IF NOT EXISTS "countsForVip" boolean;`,
    // Apply them using a general supabase function if possible, wait, how can I run SQL?
  ];
  console.log(queries);
}
patch();
