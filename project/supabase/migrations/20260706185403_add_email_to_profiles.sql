/*
# Add email column to profiles and lookup function

Adds email field to profiles for username-based login lookup.
Creates a SECURITY DEFINER function to safely look up email by username.
*/

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS email text;

CREATE OR REPLACE FUNCTION get_email_by_username(p_username text)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT au.email
  FROM auth.users au
  JOIN profiles p ON p.id = au.id
  WHERE p.username = p_username
  LIMIT 1;
$$;
