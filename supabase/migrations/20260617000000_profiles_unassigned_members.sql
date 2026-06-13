-- Allow employees and interns to exist without a team (unassigned within a department).
-- Team leads must still belong to a team; demote before clearing team_id.

ALTER TABLE public.profiles DROP CONSTRAINT profiles_org_by_role;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_org_by_role CHECK (
    (role = 'admin' AND department_id IS NULL AND team_id IS NULL)
    OR (
      role = 'manager'
      AND department_id IS NOT NULL
      AND team_id IS NULL
    )
    OR (
      role IN ('employee', 'intern')
      AND department_id IS NOT NULL
    )
    OR (
      role = 'team_lead'
      AND department_id IS NOT NULL
      AND team_id IS NOT NULL
    )
  );
