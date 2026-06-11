-- Part 1: enum & column changes (intern value must be committed before use)

ALTER TYPE public.company_wing RENAME VALUE 'wing_a' TO 'development';
ALTER TYPE public.company_wing RENAME VALUE 'wing_b' TO 'marketing';

ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'intern';

ALTER TABLE public.profiles ALTER COLUMN wing DROP NOT NULL;
ALTER TABLE public.invitations ALTER COLUMN wing DROP NOT NULL;

UPDATE public.profiles SET wing = NULL WHERE role = 'admin';
UPDATE public.invitations SET wing = NULL WHERE role = 'admin';
