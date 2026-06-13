-- Align teams table with app layer (custom team type + audit column).
-- Safe to run if remote already has these changes.

DO $$
BEGIN
  ALTER TYPE public.team_category RENAME TO team_type;
EXCEPTION
  WHEN undefined_object THEN
    BEGIN
      ALTER TYPE public.team_type ADD VALUE IF NOT EXISTS 'other';
    EXCEPTION
      WHEN duplicate_object THEN NULL;
    END;
END $$;

DO $$
BEGIN
  ALTER TABLE public.teams RENAME COLUMN category TO team_type;
EXCEPTION
  WHEN undefined_column THEN NULL;
END $$;

ALTER TYPE public.team_type ADD VALUE IF NOT EXISTS 'other';

ALTER TABLE public.teams
  ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES public.profiles (id);

UPDATE public.teams t
SET created_by = t.manager_id
WHERE t.created_by IS NULL;

DO $$
BEGIN
  ALTER TABLE public.teams ALTER COLUMN created_by SET NOT NULL;
EXCEPTION
  WHEN others THEN NULL;
END $$;
