-- Part 3 of 3: RBAC helper functions and RLS policies

-- ---------------------------------------------------------------------------
-- Drop legacy policies
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Managers can view wing profiles" ON public.profiles;
DROP POLICY IF EXISTS "Interns view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile name" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON public.profiles;

DROP POLICY IF EXISTS "Admins can manage invitations" ON public.invitations;

DROP POLICY IF EXISTS "Employees view own balance" ON public.leave_balances;
DROP POLICY IF EXISTS "Managers view wing balances" ON public.leave_balances;
DROP POLICY IF EXISTS "Admins manage all balances" ON public.leave_balances;
DROP POLICY IF EXISTS "Interns view own leave balance" ON public.leave_balances;

DROP POLICY IF EXISTS "Employees view own leave requests" ON public.leave_requests;
DROP POLICY IF EXISTS "Employees create own leave requests" ON public.leave_requests;
DROP POLICY IF EXISTS "Managers view wing leave requests" ON public.leave_requests;
DROP POLICY IF EXISTS "Managers review wing leave requests" ON public.leave_requests;
DROP POLICY IF EXISTS "Admins manage all leave requests" ON public.leave_requests;
DROP POLICY IF EXISTS "Interns view own leave requests" ON public.leave_requests;
DROP POLICY IF EXISTS "Interns create own leave requests" ON public.leave_requests;

DROP POLICY IF EXISTS "Employees view own late arrivals" ON public.late_arrivals;
DROP POLICY IF EXISTS "Employees log own late arrivals" ON public.late_arrivals;
DROP POLICY IF EXISTS "Managers view wing late arrivals" ON public.late_arrivals;
DROP POLICY IF EXISTS "Managers acknowledge wing late arrivals" ON public.late_arrivals;
DROP POLICY IF EXISTS "Admins manage all late arrivals" ON public.late_arrivals;
DROP POLICY IF EXISTS "Interns view own late arrivals" ON public.late_arrivals;
DROP POLICY IF EXISTS "Interns log own late arrivals" ON public.late_arrivals;

DROP FUNCTION IF EXISTS public.is_manager_or_admin();

-- ---------------------------------------------------------------------------
-- RBAC helpers
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.role_rank(p_role public.user_role)
RETURNS INT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE p_role
    WHEN 'admin' THEN 0
    WHEN 'manager' THEN 1
    WHEN 'team_lead' THEN 2
    WHEN 'employee' THEN 3
    WHEN 'intern' THEN 3
  END;
$$;

CREATE OR REPLACE FUNCTION public.get_my_department()
RETURNS public.department
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT department_id FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.get_my_team_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT team_id FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_manager_or_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('admin', 'manager')
      AND status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_team_lead_or_above()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('admin', 'manager', 'team_lead')
      AND status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.in_management_scope(
  actor_id UUID,
  target_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  actor_role public.user_role;
  target_role public.user_role;
  actor_team UUID;
  target_team UUID;
BEGIN
  IF actor_id = target_id THEN
    RETURN TRUE;
  END IF;

  SELECT role, team_id INTO actor_role, actor_team
  FROM public.profiles WHERE id = actor_id AND status = 'active';

  SELECT role, team_id INTO target_role, target_team
  FROM public.profiles WHERE id = target_id AND status = 'active';

  IF actor_role IS NULL OR target_role IS NULL THEN
    RETURN FALSE;
  END IF;

  IF public.role_rank(actor_role) >= public.role_rank(target_role) THEN
    RETURN FALSE;
  END IF;

  IF actor_role = 'admin' THEN
    RETURN TRUE;
  END IF;

  IF actor_role = 'manager' THEN
    RETURN EXISTS (
      SELECT 1 FROM public.teams t
      WHERE t.manager_id = actor_id
        AND (
          target_team = t.id
          OR (target_role = 'team_lead' AND t.team_lead_id = target_id)
        )
    );
  END IF;

  IF actor_role = 'team_lead' THEN
    RETURN target_team IS NOT NULL
      AND target_team = actor_team
      AND target_role IN ('employee', 'intern');
  END IF;

  RETURN FALSE;
END;
$$;

CREATE OR REPLACE FUNCTION public.can_approve_leave(
  reviewer_id UUID,
  applicant_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  reviewer_role public.user_role;
  applicant_role public.user_role;
BEGIN
  SELECT role INTO reviewer_role
  FROM public.profiles WHERE id = reviewer_id AND status = 'active';

  SELECT role INTO applicant_role
  FROM public.profiles WHERE id = applicant_id AND status = 'active';

  IF reviewer_role IS NULL OR applicant_role IS NULL THEN
    RETURN FALSE;
  END IF;

  IF reviewer_id = applicant_id THEN
    RETURN FALSE;
  END IF;

  IF applicant_role IN ('employee', 'intern') THEN
    RETURN reviewer_role IN ('admin', 'manager', 'team_lead')
      AND public.in_management_scope(reviewer_id, applicant_id);
  END IF;

  IF applicant_role = 'team_lead' THEN
    RETURN reviewer_role IN ('admin', 'manager')
      AND public.in_management_scope(reviewer_id, applicant_id);
  END IF;

  IF applicant_role = 'manager' THEN
    RETURN reviewer_role = 'admin';
  END IF;

  RETURN FALSE;
END;
$$;

CREATE OR REPLACE FUNCTION public.can_mark_late(
  actor_id UUID,
  target_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF actor_id = target_id THEN
    RETURN TRUE;
  END IF;

  RETURN public.in_management_scope(actor_id, target_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.can_invite_members()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('admin', 'manager')
      AND status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.can_manage_members()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.can_invite_members();
$$;

-- ---------------------------------------------------------------------------
-- RLS: departments
-- ---------------------------------------------------------------------------
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users read departments"
  ON public.departments FOR SELECT
  TO authenticated
  USING (TRUE);

-- ---------------------------------------------------------------------------
-- RLS: teams
-- ---------------------------------------------------------------------------
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage all teams"
  ON public.teams FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Managers view managed teams"
  ON public.teams FOR SELECT
  USING (
    public.get_my_role() = 'manager'
    AND manager_id = auth.uid()
  );

CREATE POLICY "Team leads view own team"
  ON public.teams FOR SELECT
  USING (
    public.get_my_role() = 'team_lead'
    AND id = public.get_my_team_id()
  );

CREATE POLICY "Members view own team row"
  ON public.teams FOR SELECT
  USING (
    public.get_my_role() IN ('employee', 'intern')
    AND id = public.get_my_team_id()
  );

-- ---------------------------------------------------------------------------
-- RLS: profiles
-- ---------------------------------------------------------------------------
CREATE POLICY "Users view own profile"
  ON public.profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Admins view all profiles"
  ON public.profiles FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Managers view scoped profiles"
  ON public.profiles FOR SELECT
  USING (
    public.get_my_role() = 'manager'
    AND public.in_management_scope(auth.uid(), id)
  );

CREATE POLICY "Team leads view scoped profiles"
  ON public.profiles FOR SELECT
  USING (
    public.get_my_role() = 'team_lead'
    AND public.in_management_scope(auth.uid(), id)
  );

CREATE POLICY "Users update own profile"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "Admins update all profiles"
  ON public.profiles FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Managers update scoped profiles"
  ON public.profiles FOR UPDATE
  USING (
    public.get_my_role() = 'manager'
    AND public.in_management_scope(auth.uid(), id)
  )
  WITH CHECK (
    public.get_my_role() = 'manager'
    AND public.in_management_scope(auth.uid(), id)
  );

-- ---------------------------------------------------------------------------
-- RLS: invitations
-- ---------------------------------------------------------------------------
CREATE POLICY "Admins manage invitations"
  ON public.invitations FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Managers create invitations"
  ON public.invitations FOR INSERT
  WITH CHECK (public.can_invite_members());

CREATE POLICY "Managers view invitations"
  ON public.invitations FOR SELECT
  USING (public.can_invite_members());

-- ---------------------------------------------------------------------------
-- RLS: leave_balances
-- ---------------------------------------------------------------------------
CREATE POLICY "Users view own balance"
  ON public.leave_balances FOR SELECT
  USING (employee_id = auth.uid());

CREATE POLICY "Admins manage all balances"
  ON public.leave_balances FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Managers view scoped balances"
  ON public.leave_balances FOR SELECT
  USING (
    public.get_my_role() = 'manager'
    AND public.in_management_scope(auth.uid(), employee_id)
  );

CREATE POLICY "Team leads view scoped balances"
  ON public.leave_balances FOR SELECT
  USING (
    public.get_my_role() = 'team_lead'
    AND public.in_management_scope(auth.uid(), employee_id)
  );

-- ---------------------------------------------------------------------------
-- RLS: leave_requests
-- ---------------------------------------------------------------------------
CREATE POLICY "Users view own leave requests"
  ON public.leave_requests FOR SELECT
  USING (employee_id = auth.uid());

CREATE POLICY "Users create own leave requests"
  ON public.leave_requests FOR INSERT
  WITH CHECK (
    employee_id = auth.uid()
    AND status = 'pending'
  );

CREATE POLICY "Admins manage all leave requests"
  ON public.leave_requests FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Eligible reviewers view leave requests"
  ON public.leave_requests FOR SELECT
  USING (public.can_approve_leave(auth.uid(), employee_id));

CREATE POLICY "Eligible reviewers update leave requests"
  ON public.leave_requests FOR UPDATE
  USING (
    status = 'pending'
    AND public.can_approve_leave(auth.uid(), employee_id)
  );

-- ---------------------------------------------------------------------------
-- RLS: late_arrivals
-- ---------------------------------------------------------------------------
CREATE POLICY "Users view own late arrivals"
  ON public.late_arrivals FOR SELECT
  USING (employee_id = auth.uid());

CREATE POLICY "Superiors view scoped late arrivals"
  ON public.late_arrivals FOR SELECT
  USING (public.in_management_scope(auth.uid(), employee_id));

CREATE POLICY "Users self-log late arrivals"
  ON public.late_arrivals FOR INSERT
  WITH CHECK (
    employee_id = auth.uid()
    AND source = 'self'
    AND logged_by = auth.uid()
  );

CREATE POLICY "Superiors mark late arrivals"
  ON public.late_arrivals FOR INSERT
  WITH CHECK (
    source = 'superior'
    AND logged_by = auth.uid()
    AND public.can_mark_late(auth.uid(), employee_id)
  );

CREATE POLICY "Admins manage all late arrivals"
  ON public.late_arrivals FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Superiors acknowledge late arrivals"
  ON public.late_arrivals FOR UPDATE
  USING (public.in_management_scope(auth.uid(), employee_id));
