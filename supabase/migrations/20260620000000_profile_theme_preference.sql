-- Persist per-user appearance preference.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS preferred_theme TEXT NOT NULL DEFAULT 'light';

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_preferred_theme_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_preferred_theme_check
  CHECK (preferred_theme IN ('light', 'dark'));
