
/*
# Piket Sadaya - School Cleaning Management System Schema

Creates all tables, enums, RLS policies, triggers, and seed data for the
Piket Sadaya school cleaning management system.

## Tables: profiles, rooms, cleanings, schedules, settings, activity_logs
## Security: RLS enabled on all tables, admin helper function
*/

-- =============================================
-- ENUMS
-- =============================================
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('admin', 'petugas');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE user_status AS ENUM ('active', 'inactive');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE room_status AS ENUM ('active', 'inactive');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE cleaning_status AS ENUM ('selesai', 'belum');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- =============================================
-- PROFILES (must exist before is_admin function)
-- =============================================
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  username text UNIQUE NOT NULL DEFAULT '',
  role user_role NOT NULL DEFAULT 'petugas',
  photo_url text,
  status user_status NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- =============================================
-- HELPER: check if current user is admin
-- =============================================
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- PROFILES policies
DROP POLICY IF EXISTS "profiles_select" ON profiles;
CREATE POLICY "profiles_select" ON profiles FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "profiles_insert" ON profiles;
CREATE POLICY "profiles_insert" ON profiles FOR INSERT
TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update" ON profiles;
CREATE POLICY "profiles_update" ON profiles FOR UPDATE
TO authenticated USING (auth.uid() = id OR is_admin()) WITH CHECK (auth.uid() = id OR is_admin());

DROP POLICY IF EXISTS "profiles_delete" ON profiles;
CREATE POLICY "profiles_delete" ON profiles FOR DELETE
TO authenticated USING (is_admin());

-- =============================================
-- ROOMS
-- =============================================
CREATE TABLE IF NOT EXISTS rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  location text NOT NULL DEFAULT '',
  description text DEFAULT '',
  photo_url text,
  status room_status NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "rooms_select" ON rooms;
CREATE POLICY "rooms_select" ON rooms FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "rooms_insert" ON rooms;
CREATE POLICY "rooms_insert" ON rooms FOR INSERT
TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "rooms_update" ON rooms;
CREATE POLICY "rooms_update" ON rooms FOR UPDATE
TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "rooms_delete" ON rooms;
CREATE POLICY "rooms_delete" ON rooms FOR DELETE
TO authenticated USING (is_admin());

-- =============================================
-- CLEANINGS
-- =============================================
CREATE TABLE IF NOT EXISTS cleanings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  room_id uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  video_url text,
  date date NOT NULL DEFAULT CURRENT_DATE,
  start_time time,
  end_time time,
  duration integer DEFAULT 0,
  status cleaning_status NOT NULL DEFAULT 'selesai',
  notes text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS cleanings_user_idx ON cleanings(user_id);
CREATE INDEX IF NOT EXISTS cleanings_room_idx ON cleanings(room_id);
CREATE INDEX IF NOT EXISTS cleanings_date_idx ON cleanings(date);

ALTER TABLE cleanings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "cleanings_select" ON cleanings;
CREATE POLICY "cleanings_select" ON cleanings FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "cleanings_insert" ON cleanings;
CREATE POLICY "cleanings_insert" ON cleanings FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "cleanings_update" ON cleanings;
CREATE POLICY "cleanings_update" ON cleanings FOR UPDATE
TO authenticated USING (auth.uid() = user_id OR is_admin()) WITH CHECK (auth.uid() = user_id OR is_admin());

DROP POLICY IF EXISTS "cleanings_delete" ON cleanings;
CREATE POLICY "cleanings_delete" ON cleanings FOR DELETE
TO authenticated USING (is_admin());

-- =============================================
-- SCHEDULES
-- =============================================
CREATE TABLE IF NOT EXISTS schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  room_id uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  day_of_week integer NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  time time NOT NULL DEFAULT '07:00',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "schedules_select" ON schedules;
CREATE POLICY "schedules_select" ON schedules FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "schedules_insert" ON schedules;
CREATE POLICY "schedules_insert" ON schedules FOR INSERT
TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "schedules_update" ON schedules;
CREATE POLICY "schedules_update" ON schedules FOR UPDATE
TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "schedules_delete" ON schedules;
CREATE POLICY "schedules_delete" ON schedules FOR DELETE
TO authenticated USING (is_admin());

-- =============================================
-- SETTINGS
-- =============================================
CREATE TABLE IF NOT EXISTS settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_name text NOT NULL DEFAULT 'Sekolah Sadaya',
  app_name text NOT NULL DEFAULT 'Piket Sadaya',
  logo_url text,
  theme_color text NOT NULL DEFAULT '#7B3F00',
  spreadsheet_url text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "settings_select" ON settings;
CREATE POLICY "settings_select" ON settings FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "settings_insert" ON settings;
CREATE POLICY "settings_insert" ON settings FOR INSERT
TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "settings_update" ON settings;
CREATE POLICY "settings_update" ON settings FOR UPDATE
TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "settings_delete" ON settings;
CREATE POLICY "settings_delete" ON settings FOR DELETE
TO authenticated USING (is_admin());

-- =============================================
-- ACTIVITY LOGS
-- =============================================
CREATE TABLE IF NOT EXISTS activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  action text NOT NULL,
  target_type text,
  target_id uuid,
  details jsonb DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS activity_logs_user_idx ON activity_logs(user_id);
CREATE INDEX IF NOT EXISTS activity_logs_created_idx ON activity_logs(created_at DESC);

ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "activity_logs_select" ON activity_logs;
CREATE POLICY "activity_logs_select" ON activity_logs FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "activity_logs_insert" ON activity_logs;
CREATE POLICY "activity_logs_insert" ON activity_logs FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "activity_logs_update" ON activity_logs;
CREATE POLICY "activity_logs_update" ON activity_logs FOR UPDATE
TO authenticated USING (false) WITH CHECK (false);

DROP POLICY IF EXISTS "activity_logs_delete" ON activity_logs;
CREATE POLICY "activity_logs_delete" ON activity_logs FOR DELETE
TO authenticated USING (is_admin());

-- =============================================
-- TRIGGERS: auto-update updated_at
-- =============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_updated_at ON profiles;
CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS rooms_updated_at ON rooms;
CREATE TRIGGER rooms_updated_at BEFORE UPDATE ON rooms FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS cleanings_updated_at ON cleanings;
CREATE TRIGGER cleanings_updated_at BEFORE UPDATE ON cleanings FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS schedules_updated_at ON schedules;
CREATE TRIGGER schedules_updated_at BEFORE UPDATE ON schedules FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS settings_updated_at ON settings;
CREATE TRIGGER settings_updated_at BEFORE UPDATE ON settings FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =============================================
-- SEED: Default settings row
-- [EDIT] Update 'Sekolah Sadaya' with your school's real name.
-- This only inserts once (IF NOT EXISTS), so edit the DB directly or via Settings UI.
-- =============================================
INSERT INTO settings (school_name, app_name, theme_color)
SELECT 'Sekolah Sadaya', 'Piket Sadaya', '#7B3F00'
WHERE NOT EXISTS (SELECT 1 FROM settings);

-- =============================================
-- SEED: Default rooms
-- [EDIT] Replace these with your school's actual room names and locations.
-- This only inserts when the rooms table is empty on first run.
-- You can also add/edit rooms via the Ruangan page in the admin UI.
-- =============================================
INSERT INTO rooms (name, location, description)
SELECT name, location, description FROM (VALUES
  ('Angklung / Tari', 'Lantai 1', 'Ruang seni angklung dan tari'),
  ('Rampak Kendang', 'Lantai 1', 'Ruang latihan rampak kendang'),
  ('Gamelan', 'Lantai 1', 'Ruang alat musik gamelan'),
  ('Perkusi', 'Lantai 2', 'Ruang latihan perkusi'),
  ('Gudang', 'Lantai 1', 'Gudang penyimpanan alat'),
  ('Lorong', 'Lantai 1', 'Lorong utama sekolah'),
  ('Rorompok', 'Lantai 2', 'Ruang rorompok')
) AS v(name, location, description)
WHERE NOT EXISTS (SELECT 1 FROM rooms LIMIT 1);
