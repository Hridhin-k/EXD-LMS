-- Team deletion sets invitations.team_id to NULL via FK; allow that for
-- accepted invites and manager rows (team_id is enforced in app for pending invites).

ALTER TABLE public.invitations
  DROP CONSTRAINT IF EXISTS invitations_org_by_role;

ALTER TABLE public.invitations
  ADD CONSTRAINT invitations_org_by_role CHECK (
    (role = 'admin' AND department_id IS NULL AND team_id IS NULL)
    OR (role = 'manager' AND department_id IS NOT NULL AND team_id IS NULL)
    OR (
      role IN ('team_lead', 'employee', 'intern')
      AND department_id IS NOT NULL
    )
  );
