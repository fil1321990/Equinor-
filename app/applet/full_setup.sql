-- ====================================================================
-- FULL DATABASE SETUP & MIGRATION SCRIPT FOR SUPABASE / POSTGRESQL
-- ====================================================================

-- 0. Drop existing tables (Optional - uncomment if performing a total fresh reset)
-- DROP TABLE IF EXISTS "incomeRecords" CASCADE;
-- DROP TABLE IF EXISTS commissions CASCADE;
-- DROP TABLE IF EXISTS products CASCADE;
-- DROP TABLE IF EXISTS investments CASCADE;
-- DROP TABLE IF EXISTS transactions CASCADE;
-- DROP TABLE IF EXISTS chat_messages CASCADE;
-- DROP TABLE IF EXISTS users CASCADE;
-- DROP TABLE IF EXISTS app_settings CASCADE;
-- DROP TABLE IF EXISTS system_deposit_accounts CASCADE;

-- 1. Create Users Table
CREATE TABLE IF NOT EXISTS users (
  id text DEFAULT gen_random_uuid()::text PRIMARY KEY,
  name text,
  email text UNIQUE,
  phone text UNIQUE,
  password text,
  role text DEFAULT 'user',
  balance numeric DEFAULT 0,
  "referralCode" text UNIQUE,
  "referredBy" text,
  "referralEarnings" numeric DEFAULT 0,
  "withdrawalLimit" numeric,
  "bankDetails" jsonb,
  "vipLevelIndex" integer DEFAULT 0,
  avatar text,
  disabled boolean DEFAULT false,
  "withdrawalRestricted" boolean DEFAULT false,
  "createdAt" timestamp with time zone DEFAULT now(),
  "claimedTasks" jsonb DEFAULT '[]'::jsonb,
  "balanceAlertThreshold" numeric,
  "mustChangePassword" boolean DEFAULT false
);

-- 2. Create Products Table
CREATE TABLE IF NOT EXISTS products (
  id text DEFAULT gen_random_uuid()::text PRIMARY KEY,
  name text,
  title text,
  description text,
  roi numeric,
  min numeric,
  days integer,
  "total_duration_days" integer,
  "payout_cycle_days" integer,
  type text,
  "fixedDailyReturn" numeric,
  "imageUrl" text,
  "tPlusDays" integer,
  "maxQuota" integer,
  "globalQuota" integer,
  "max_quota" integer,
  "sold_count" integer DEFAULT 0,
  "promotionalUnlockDate" timestamp with time zone,
  "promoClosingDate" timestamp with time zone,
  "countsForVip" boolean DEFAULT false
);

-- 3. Create Investments Table
CREATE TABLE IF NOT EXISTS investments (
  id text DEFAULT gen_random_uuid()::text PRIMARY KEY,
  "userId" text REFERENCES users(id) ON DELETE CASCADE,
  "planName" text,
  amount numeric,
  "expectedRoi" numeric,
  "fixedDailyReturn" numeric,
  "startDate" timestamp with time zone,
  "endDate" timestamp with time zone,
  "lastCollectedDate" timestamp with time zone,
  status text DEFAULT 'active',
  "expiryNotified" boolean DEFAULT false,
  "tPlusDays" integer DEFAULT 1,
  quantity integer DEFAULT 1
);

-- 4. Create Transactions Table
CREATE TABLE IF NOT EXISTS transactions (
  id text DEFAULT gen_random_uuid()::text PRIMARY KEY,
  "userId" text REFERENCES users(id) ON DELETE CASCADE,
  type text,
  amount numeric,
  status text DEFAULT 'pending',
  date timestamp with time zone DEFAULT now(),
  "bankDetails" jsonb
);

-- 5. Create Commissions Table
CREATE TABLE IF NOT EXISTS commissions (
  id text DEFAULT gen_random_uuid()::text PRIMARY KEY,
  "userId" text REFERENCES users(id) ON DELETE CASCADE,
  "fromUserId" text REFERENCES users(id) ON DELETE SET NULL,
  amount numeric,
  date timestamp with time zone DEFAULT now(),
  level integer,
  type text
);

-- 6. Create Income Records Table
CREATE TABLE IF NOT EXISTS "incomeRecords" (
  id text DEFAULT gen_random_uuid()::text PRIMARY KEY,
  "userId" text REFERENCES users(id) ON DELETE CASCADE,
  "investmentId" text REFERENCES investments(id) ON DELETE CASCADE,
  "planName" text,
  amount numeric,
  date timestamp with time zone DEFAULT now()
);

-- 7. Create App Settings Table
CREATE TABLE IF NOT EXISTS app_settings (
  id integer PRIMARY KEY DEFAULT 1,
  "globalWithdrawalLimit" numeric DEFAULT 5000000,
  "managerLink" text DEFAULT 'https://t.me/manager',
  "groupLink" text DEFAULT 'https://t.me/group',
  announcement text,
  "adminWhatsApp" text,
  "adminUsdtAddress" text,
  "promoImage" text,
  "aboutUsImage" text,
  "carouselImages" jsonb DEFAULT '["https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=800", "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&q=80&w=800"]'::jsonb
);

-- 8. Create System Deposit Accounts Table
CREATE TABLE IF NOT EXISTS system_deposit_accounts (
  id text DEFAULT gen_random_uuid()::text PRIMARY KEY,
  "bankName" text,
  "accountName" text,
  "accountNumber" text
);

-- 9. Create CS Chat Messages Table
CREATE TABLE IF NOT EXISTS chat_messages (
  id text DEFAULT gen_random_uuid()::text PRIMARY KEY,
  "senderId" text REFERENCES users(id) ON DELETE CASCADE,
  "receiverId" text REFERENCES users(id) ON DELETE CASCADE,
  text text,
  timestamp timestamp with time zone DEFAULT now()
);

-- 10. Disable Row-Level Security (RLS) for direct client queries
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE investments DISABLE ROW LEVEL SECURITY;
ALTER TABLE transactions DISABLE ROW LEVEL SECURITY;
ALTER TABLE commissions DISABLE ROW LEVEL SECURITY;
ALTER TABLE "incomeRecords" DISABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings DISABLE ROW LEVEL SECURITY;
ALTER TABLE system_deposit_accounts DISABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages DISABLE ROW LEVEL SECURITY;

-- 11. Incremental Column Upgrades (Ensures existing tables have all columns without data loss)
ALTER TABLE users ADD COLUMN IF NOT EXISTS "balanceAlertThreshold" numeric;
ALTER TABLE users ADD COLUMN IF NOT EXISTS "withdrawalRestricted" boolean DEFAULT false;
ALTER TABLE users ADD COLUMN IF NOT EXISTS "mustChangePassword" boolean DEFAULT false;

ALTER TABLE products ADD COLUMN IF NOT EXISTS description text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS "total_duration_days" integer;
ALTER TABLE products ADD COLUMN IF NOT EXISTS "payout_cycle_days" integer;
ALTER TABLE products ADD COLUMN IF NOT EXISTS "globalQuota" integer;
ALTER TABLE products ADD COLUMN IF NOT EXISTS "max_quota" integer;
ALTER TABLE products ADD COLUMN IF NOT EXISTS "sold_count" integer DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS "promoClosingDate" timestamp with time zone;
ALTER TABLE products ADD COLUMN IF NOT EXISTS "countsForVip" boolean DEFAULT false;

-- 12. Initial Data Seeding

-- System Settings
INSERT INTO app_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- Admin Accounts
INSERT INTO users (id, name, email, phone, password, role, balance, "referralCode", "createdAt")
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'Admin', 'tarabasnookeracademy@gmail.com', 'admin_phone_temp', '1321990', 'admin', 0, 'ADMINX', now()),
  ('40ed3116-1408-4e05-8419-2f6252ce6f20', 'Dorian Gray Admin', 'doriangray@gmail.com', '08000000000', '882036', 'admin', 5000000, 'DORIAN_ADMIN', now())
ON CONFLICT (id) DO NOTHING;

-- Default Investment Products
INSERT INTO products (id, name, title, roi, min, days, type, "fixedDailyReturn") VALUES
  ('33333333-3333-3333-3333-333333333331', 'Starter VIP', 'EQUINOR', 12, 20000, 30, 'general', 746.67),
  ('33333333-3333-3333-3333-333333333332', 'Basic VIP', 'EQUINOR', 12, 30000, 30, 'general', 1120.00),
  ('33333333-3333-3333-3333-333333333333', 'Standard VIP', 'EQUINOR', 12, 40000, 30, 'general', 1493.33)
ON CONFLICT (id) DO NOTHING;

-- 13. Enable Realtime Publications
DO $$
BEGIN
  -- Create publication if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    CREATE PUBLICATION supabase_realtime;
  END IF;

  -- Add tables to publication safely
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'chat_messages') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE chat_messages;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'transactions') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE transactions;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'users') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE users;
  END IF;
END $$;
