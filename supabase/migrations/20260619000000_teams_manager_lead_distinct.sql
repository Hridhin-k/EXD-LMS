-- A team manager and team lead must be different people.

ALTER TABLE public.teams
  ADD CONSTRAINT teams_manager_team_lead_distinct
  CHECK (
    manager_id IS NULL
    OR team_lead_id IS NULL
    OR manager_id <> team_lead_id
  );
