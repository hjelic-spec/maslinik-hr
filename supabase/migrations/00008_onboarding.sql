-- Funkcija za kreiranje organizacije pri registraciji
-- SECURITY DEFINER zaobilazi RLS jer novi korisnik nema organizaciju
CREATE OR REPLACE FUNCTION create_user_organization(
  org_name TEXT,
  org_type TEXT DEFAULT 'opg'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_org_id UUID;
  calling_user_id UUID;
BEGIN
  calling_user_id := auth.uid();
  IF calling_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Provjeri da korisnik nema organizaciju
  IF EXISTS (SELECT 1 FROM organization_members WHERE user_id = calling_user_id) THEN
    RAISE EXCEPTION 'User already has an organization';
  END IF;

  -- Kreiraj organizaciju
  INSERT INTO organizations (name, type)
  VALUES (org_name, org_type)
  RETURNING id INTO new_org_id;

  -- Dodaj korisnika kao vlasnika
  INSERT INTO organization_members (organization_id, user_id, role)
  VALUES (new_org_id, calling_user_id, 'owner');

  RETURN new_org_id;
END;
$$;
