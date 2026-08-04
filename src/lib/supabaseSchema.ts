export const SUPABASE_SQL_SCHEMA = `-- ==========================================
-- SUPABASE DATABASE SCHEMA FOR RANCH FIGHT MANAGER
-- Paste this script into Supabase SQL Editor and click RUN
-- ==========================================

-- 1. Create fighters table
CREATE TABLE IF NOT EXISTS fighters (
  id TEXT PRIMARY KEY,
  "firstName" TEXT NOT NULL,
  "lastName" TEXT NOT NULL,
  "rpName" TEXT NOT NULL,
  family TEXT NOT NULL,
  "photoUrl" TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  fights INTEGER NOT NULL DEFAULT 0,
  wins INTEGER NOT NULL DEFAULT 0,
  losses INTEGER NOT NULL DEFAULT 0,
  knockouts INTEGER NOT NULL DEFAULT 0,
  "currentStreak" INTEGER NOT NULL DEFAULT 0,
  "winRate" NUMERIC NOT NULL DEFAULT 0
);

-- 2. Create fights table
CREATE TABLE IF NOT EXISTS fights (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  "fighterAId" TEXT,
  "fighterBId" TEXT,
  status TEXT NOT NULL DEFAULT 'scheduled',
  "winnerId" TEXT,
  "winType" TEXT,
  notes TEXT,
  "finishedAt" TEXT
);

-- 3. Create bets table
CREATE TABLE IF NOT EXISTS bets (
  id TEXT PRIMARY KEY,
  "fightId" INTEGER NOT NULL,
  "bettorName" TEXT NOT NULL,
  "fighterId" TEXT NOT NULL,
  amount NUMERIC NOT NULL DEFAULT 0,
  timestamp TEXT NOT NULL,
  "paidOut" BOOLEAN DEFAULT false
);

-- 4. Create visitors table
CREATE TABLE IF NOT EXISTS visitors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  "associatedFighterId" TEXT,
  family TEXT,
  "checkedIn" BOOLEAN NOT NULL DEFAULT false,
  notes TEXT
);

-- 5. Create rules table
CREATE TABLE IF NOT EXISTS rules (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  text TEXT NOT NULL
);

-- 6. Create settings table
CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  "minBet" INTEGER NOT NULL DEFAULT 100,
  "commissionPercent" INTEGER NOT NULL DEFAULT 10,
  "warningRatio" NUMERIC NOT NULL DEFAULT 2.0,
  "criticalRatio" NUMERIC NOT NULL DEFAULT 3.0,
  "maxVisitorsCapacity" INTEGER NOT NULL DEFAULT 45,
  "targetVisitorsCapacity" INTEGER NOT NULL DEFAULT 35,
  "maxVipGuests" INTEGER NOT NULL DEFAULT 5,
  "maxOrganizerFamily" INTEGER NOT NULL DEFAULT 10,
  "eventName" TEXT NOT NULL DEFAULT 'Wilds''s Ranch - ველური დასავლეთის ორთაბრძოლები',
  "eventDate" TEXT NOT NULL,
  "soundEnabled" BOOLEAN NOT NULL DEFAULT true
);

-- 7. Create app_data table (Global json state fallback)
CREATE TABLE IF NOT EXISTS app_data (
  id INTEGER PRIMARY KEY DEFAULT 1,
  data JSONB,
  state JSONB
);

-- 8. Enable Row Level Security (RLS) & Grant Public Read/Write Access Policies
ALTER TABLE fighters ENABLE ROW LEVEL SECURITY;
ALTER TABLE fights ENABLE ROW LEVEL SECURITY;
ALTER TABLE bets ENABLE ROW LEVEL SECURITY;
ALTER TABLE visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_data ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public full access on fighters" ON fighters;
CREATE POLICY "Public full access on fighters" ON fighters FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public full access on fights" ON fights;
CREATE POLICY "Public full access on fights" ON fights FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public full access on bets" ON bets;
CREATE POLICY "Public full access on bets" ON bets FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public full access on visitors" ON visitors;
CREATE POLICY "Public full access on visitors" ON visitors FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public full access on rules" ON rules;
CREATE POLICY "Public full access on rules" ON rules FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public full access on settings" ON settings;
CREATE POLICY "Public full access on settings" ON settings FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public full access on app_data" ON app_data;
CREATE POLICY "Public full access on app_data" ON app_data FOR ALL USING (true) WITH CHECK (true);

-- 9. Insert Initial Seed Data for Fights, Settings, and Rules
INSERT INTO fights (id, title, "fighterAId", "fighterBId", status)
VALUES 
  (1, 'ბრძოლა #1 (Opening Fight)', '', '', 'scheduled'),
  (2, 'ბრძოლა #2 (Co-Feature)', '', '', 'scheduled'),
  (3, 'ბრძოლა #3 (Mid Card)', '', '', 'scheduled'),
  (4, 'ბრძოლა #4 (Semi Final)', '', '', 'scheduled'),
  (5, 'ბრძოლა #5 (Main Event)', '', '', 'scheduled')
ON CONFLICT (id) DO NOTHING;

INSERT INTO settings (id, "minBet", "commissionPercent", "warningRatio", "criticalRatio", "maxVisitorsCapacity", "targetVisitorsCapacity", "maxVipGuests", "maxOrganizerFamily", "eventName", "eventDate", "soundEnabled")
VALUES (1, 100, 10, 2.0, 3.0, 45, 35, 5, 10, 'Wilds''s Ranch - ველური დასავლეთის ორთაბრძოლები', CURRENT_DATE::text, true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO rules (id, category, text)
VALUES
  ('r1', 'fight', 'ბრძოლა მიმდინარეობს მხოლოდ მუშტებით (Bare-knuckle boxing).'),
  ('r2', 'fight', 'ნებისმიერი ცივი თუ ცეცხლსასროლი იარაღის გამოყენება მკაცრად აკრძალულია.'),
  ('r3', 'fight', 'ბრძოლა იწყება და სრულდება მხოლოდ რანჩოს ოფიციალური მსაჯის ბრძანებით.'),
  ('r4', 'fight', 'მესამე პირის ჩარევა რინგზე იწვევს მხარის დაუყოვნებლივ დისკვალიფიკაციას.'),
  ('r5', 'fight', 'ბრძოლის გაყიდვა (Match Fixing) იწვევს მუდმივ გაძევებას რანჩოს ივენთებიდან.'),
  ('r6', 'fight', 'მსაჯის საბოლოო ვერდიქტი გასაჩივრებას არ ექვემდებარება.'),
  ('rb1', 'betting', 'მინიმალური ფსონის ოდენობა შეადგენს 100$-ს.'),
  ('rb2', 'betting', 'ფსონები მიიღება მხოლოდ უშუალოდ ბრძოლის დაწყებამდე. ბრძოლის დაწყებისთანავე ფსონები იკეტება.'),
  ('rb3', 'betting', 'ორგანიზატორის საკომისიო შეადგენს საერთო ბანკის 10%-ს.'),
  ('rb4', 'betting', 'პირველი 3 ფსონი თავისუფალია რისკების კონტროლისგან, რის შემდეგაც ამოქმედდება 2:1 და 3:1 ბალანსის ლიმიტები.'),
  ('rb5', 'betting', 'ფსონის დადებით მოთამაშე ავტომატურად აცხადებს თანხმობას რანჩოს ყველა წესზე.'),
  ('rr1', 'ranch', 'ტერიტორიაზე დაიშვებიან მხოლოდ ოფიციალურად მოწვეული და რეგისტრირებული სტუმრები.'),
  ('rr2', 'ranch', 'ტერიტორიაზე იარაღით შესვლა ჩვეულებრივი სტუმრებისთვის მკაცრად აკრძალულია.'),
  ('rr3', 'ranch', 'იარაღის ტარების უფლება აქვთ მხოლოდ ორგანიზატორი ოჯახის წევრებს და VIP სტუმრებს.'),
  ('rr4', 'ranch', 'ორგანიზატორს უფლება აქვს ნებისმიერ პირს უარი უთხრას ტერიტორიაზე შესვლაზე წესების დარღვევის შემთხვევაში.')
ON CONFLICT (id) DO NOTHING;
`;
