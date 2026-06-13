-- Part 2 of 3: departments, teams, profile restructure, late-arrival source
-- Replaces legacy company_wing (development / marketing) model.

-- ---------------------------------------------------------------------------
-- New enums
-- ---------------------------------------------------------------------------
CREATE TYPE public.department AS ENUM (
  'explaineddigital',
  'the_better_agency'
);

CREATE TYPE public.team_category AS ENUM (
  'developers',
  'ui_ux_designers',
  'testers',
  'team_designers',
  'digital_marketing',
  'content_writers'
);

CREATE TYPE public.late_log_source AS ENUM ('self', 'superior');

-- ---------------------------------------------------------------------------
-- Reference table: fixed departments (display names)
-- ---------------------------------------------------------------------------
CREATE TABLE public.departments (
  id         public.department PRIMARY KEY,
  name       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.departments (id, name) VALUES
  ('explaineddigital', 'Explained Digital'),
  ('the_better_agency', 'The Better Agency');

-- ---------------------------------------------------------------------------
-- Profiles: department first (team_id added after teams table)
-- ---------------------------------------------------------------------------
ALTER TABLE public.profiles
  ADD COLUMN department_id public.department;

UPDATE public.profiles
SET department_id = CASE wing::text
  WHEN 'development' THEN 'explaineddigital'::public.department
  WHEN 'marketing' THEN 'the_better_agency'::public.department
  ELSE NULL
END
WHERE wing IS NOT NULL;

-- ---------------------------------------------------------------------------
-- Teams
-- ---------------------------------------------------------------------------
CREATE TABLE public.teams (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  category      public.team_category NOT NULL,
  department_id public.department NOT NULL REFERENCES public.departments (id),
  team_lead_id  UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  manager_id    UUID NOT NULL REFERENCES public.profiles (id) ON DELETE RESTRICT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT teams_name_department_unique UNIQUE (department_id, name)
);

CREATE INDEX idx_teams_department ON public.teams (department_id);
CREATE INDEX idx_teams_manager ON public.teams (manager_id);
CREATE INDEX idx_teams_team_lead ON public.teams (team_lead_id);

CREATE TRIGGER teams_set_updated_at
  BEFORE UPDATE ON public.teams
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.profiles
  ADD COLUMN team_id UUID REFERENCES public.teams (id) ON DELETE SET NULL;

-- Bootstrap default teams for existing data
DO $$
DECLARE
  ed_manager UUID;
  tba_manager UUID;
  ed_team UUID;
  tba_team UUID;
BEGIN
  SELECT id INTO ed_manager
  FROM public.profiles
  WHERE role = 'manager' AND department_id = 'explaineddigital'
  ORDER BY created_at
  LIMIT 1;

  SELECT id INTO tba_manager
  FROM public.profiles
  WHERE role = 'manager' AND department_id = 'the_better_agency'
  ORDER BY created_at
  LIMIT 1;

  IF ed_manager IS NOT NULL THEN
    INSERT INTO public.teams (name, category, department_id, manager_id)
    VALUES ('General', 'developers', 'explaineddigital', ed_manager)
    RETURNING id INTO ed_team;

    UPDATE public.profiles
    SET team_id = ed_team
    WHERE department_id = 'explaineddigital'
      AND role IN ('employee', 'intern')
      AND team_id IS NULL;
  END IF;

  IF tba_manager IS NOT NULL THEN
    INSERT INTO public.teams (name, category, department_id, manager_id)
    VALUES ('General', 'digital_marketing', 'the_better_agency', tba_manager)
    RETURNING id INTO tba_team;

    UPDATE public.profiles
    SET team_id = tba_team
    WHERE department_id = 'the_better_agency'
      AND role IN ('employee', 'intern')
      AND team_id IS NULL;
  END IF;
END $$;

-- ---------------------------------------------------------------------------
-- Invitations: department + optional team
-- ---------------------------------------------------------------------------
ALTER TABLE public.invitations
  ADD COLUMN department_id public.department,
  ADD COLUMN team_id UUID REFERENCES public.teams (id) ON DELETE SET NULL;

UPDATE public.invitations
SET department_id = CASE wing::text
  WHEN 'development' THEN 'explaineddigital'::public.department
  WHEN 'marketing' THEN 'the_better_agency'::public.department
  ELSE NULL
END
WHERE wing IS NOT NULL;

-- ---------------------------------------------------------------------------
-- Late arrivals: self-log vs superior-marking
-- ---------------------------------------------------------------------------
ALTER TABLE public.late_arrivals
  ADD COLUMN source public.late_log_source NOT NULL DEFAULT 'self',
  ADD COLUMN logged_by UUID REFERENCES public.profiles (id) ON DELETE SET NULL;

UPDATE public.late_arrivals
SET logged_by = employee_id,
    source = 'self'
WHERE logged_by IS NULL;

-- ---------------------------------------------------------------------------
-- Drop legacy wing model
-- ---------------------------------------------------------------------------
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_wing_by_role;
ALTER TABLE public.invitations DROP CONSTRAINT IF EXISTS invitations_wing_by_role;

ALTER TABLE public.profiles DROP COLUMN wing;
ALTER TABLE public.invitations DROP COLUMN wing;

DROP INDEX IF EXISTS idx_profiles_wing;
DROP FUNCTION IF EXISTS public.get_my_wing();
DROP FUNCTION IF EXISTS public.employee_in_my_wing(UUID);

DROP TYPE public.company_wing;

-- ---------------------------------------------------------------------------
-- Role / org constraints
-- ---------------------------------------------------------------------------
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_org_by_role CHECK (
    (role = 'admin' AND department_id IS NULL AND team_id IS NULL)
    OR (
      role = 'manager'
      AND department_id IS NOT NULL
      AND team_id IS NULL
    )
    OR (
      role IN ('team_lead', 'employee', 'intern')
      AND department_id IS NOT NULL
      AND team_id IS NOT NULL
    )
  );

ALTER TABLE public.invitations
  ADD CONSTRAINT invitations_org_by_role CHECK (
    (role = 'admin' AND department_id IS NULL AND team_id IS NULL)
    OR (
      role IN ('manager', 'team_lead', 'employee', 'intern')
      AND department_id IS NOT NULL
    )
  );

CREATE INDEX idx_profiles_department ON public.profiles (department_id);
CREATE INDEX idx_profiles_team ON public.profiles (team_id);

-- ---------------------------------------------------------------------------
-- Auth trigger: invite onboarding uses department_id / team_id
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  invite_record public.invitations%ROWTYPE;
  display_name  TEXT;
  avatar        TEXT;
BEGIN
  SELECT * INTO invite_record
  FROM public.invitations
  WHERE lower(email) = lower(NEW.email)
    AND accepted_at IS NULL
  ORDER BY invited_at DESC
  LIMIT 1;

  IF invite_record IS NULL THEN
    RAISE EXCEPTION 'Access denied: your email has not been invited to this system.'
      USING ERRCODE = 'P0001';
  END IF;

  display_name := COALESCE(
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.raw_user_meta_data ->> 'name',
    split_part(NEW.email, '@', 1)
  );

  avatar := COALESCE(
    NEW.raw_user_meta_data ->> 'picture',
    NEW.raw_user_meta_data ->> 'avatar_url'
  );

  INSERT INTO public.profiles (
    id, email, full_name, role, department_id, team_id, status, avatar_url
  )
  VALUES (
    NEW.id,
    lower(NEW.email),
    display_name,
    invite_record.role,
    invite_record.department_id,
    invite_record.team_id,
    'active',
    avatar
  );

  INSERT INTO public.leave_balances (employee_id)
  VALUES (NEW.id);

  UPDATE public.invitations
  SET accepted_at = now()
  WHERE id = invite_record.id;

  RETURN NEW;
END;
$$;
