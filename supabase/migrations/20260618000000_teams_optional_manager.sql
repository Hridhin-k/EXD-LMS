-- Teams may be created before a manager is assigned.

ALTER TABLE public.teams
  ALTER COLUMN manager_id DROP NOT NULL;
