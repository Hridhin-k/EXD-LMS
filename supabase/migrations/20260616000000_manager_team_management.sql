-- Manager team roster management: assign members, set team lead, move between teams.
-- Only admins may delete users or teams (existing policies unchanged).

CREATE OR REPLACE FUNCTION public.manager_owns_team(p_team_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.teams t
    WHERE t.id = p_team_id
      AND t.manager_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.can_manage_member(
  p_actor_id UUID,
  p_target_id UUID
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.in_management_scope(p_actor_id, p_target_id);
$$;

-- Managers see all profiles in their department (for roster / assignment UI).
DROP POLICY IF EXISTS "Managers view scoped profiles" ON public.profiles;

CREATE POLICY "Managers view department profiles"
  ON public.profiles FOR SELECT
  USING (
    public.get_my_role() = 'manager'
    AND department_id IS NOT NULL
    AND department_id = public.get_my_department()
  );

-- Managers may update team_lead_id on teams they manage.
CREATE POLICY "Managers update managed teams"
  ON public.teams FOR UPDATE
  USING (
    public.get_my_role() = 'manager'
    AND manager_id = auth.uid()
  )
  WITH CHECK (
    public.get_my_role() = 'manager'
    AND manager_id = auth.uid()
  );

CREATE OR REPLACE FUNCTION public.manager_assign_to_team(
  p_team_id UUID,
  p_profile_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_team public.teams%ROWTYPE;
  v_profile public.profiles%ROWTYPE;
BEGIN
  IF public.get_my_role() <> 'manager' THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_team FROM public.teams WHERE id = p_team_id;
  IF NOT FOUND OR v_team.manager_id <> auth.uid() THEN
    RAISE EXCEPTION 'You can only assign members to teams you manage.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_profile FROM public.profiles WHERE id = p_profile_id;
  IF NOT FOUND OR v_profile.status <> 'active' THEN
    RAISE EXCEPTION 'Member not found.' USING ERRCODE = 'P0001';
  END IF;

  IF v_profile.role NOT IN ('employee', 'intern') THEN
    RAISE EXCEPTION 'Only employees and interns can be assigned as team members.' USING ERRCODE = 'P0001';
  END IF;

  IF v_profile.department_id IS DISTINCT FROM v_team.department_id THEN
    RAISE EXCEPTION 'Member must belong to the same department as the team.' USING ERRCODE = 'P0001';
  END IF;

  UPDATE public.profiles
  SET team_id = p_team_id,
      department_id = v_team.department_id
  WHERE id = p_profile_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.manager_move_member(
  p_profile_id UUID,
  p_to_team_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_to_team public.teams%ROWTYPE;
  v_profile public.profiles%ROWTYPE;
  v_from_managed BOOLEAN;
BEGIN
  IF public.get_my_role() <> 'manager' THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_profile FROM public.profiles WHERE id = p_profile_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Member not found.' USING ERRCODE = 'P0001';
  END IF;

  IF v_profile.role NOT IN ('employee', 'intern', 'team_lead') THEN
    RAISE EXCEPTION 'Cannot move this member.' USING ERRCODE = 'P0001';
  END IF;

  v_from_managed := v_profile.team_id IS NOT NULL
    AND public.manager_owns_team(v_profile.team_id);

  IF NOT v_from_managed AND v_profile.role = 'team_lead' THEN
    RAISE EXCEPTION 'You can only move members from teams you manage.' USING ERRCODE = '42501';
  END IF;

  IF NOT v_from_managed THEN
    RAISE EXCEPTION 'You can only move members from teams you manage.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_to_team FROM public.teams WHERE id = p_to_team_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Target team not found.' USING ERRCODE = 'P0001';
  END IF;

  IF v_to_team.department_id IS DISTINCT FROM v_profile.department_id THEN
    RAISE EXCEPTION 'Target team must be in the same department.' USING ERRCODE = 'P0001';
  END IF;

  IF v_profile.role = 'team_lead' AND v_profile.id = (
    SELECT team_lead_id FROM public.teams WHERE id = v_profile.team_id
  ) THEN
    UPDATE public.teams SET team_lead_id = NULL WHERE id = v_profile.team_id;
    UPDATE public.profiles SET role = 'employee' WHERE id = p_profile_id;
  END IF;

  UPDATE public.profiles
  SET team_id = p_to_team_id
  WHERE id = p_profile_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.manager_set_team_lead(
  p_team_id UUID,
  p_profile_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_team public.teams%ROWTYPE;
  v_profile public.profiles%ROWTYPE;
  v_previous_lead UUID;
BEGIN
  IF public.get_my_role() <> 'manager' THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_team FROM public.teams WHERE id = p_team_id;
  IF NOT FOUND OR v_team.manager_id <> auth.uid() THEN
    RAISE EXCEPTION 'You can only manage teams you oversee.' USING ERRCODE = '42501';
  END IF;

  v_previous_lead := v_team.team_lead_id;

  IF p_profile_id IS NULL THEN
    IF v_previous_lead IS NOT NULL THEN
      UPDATE public.profiles
      SET role = 'employee'
      WHERE id = v_previous_lead
        AND role = 'team_lead'
        AND team_id = p_team_id;
    END IF;
    UPDATE public.teams SET team_lead_id = NULL WHERE id = p_team_id;
    RETURN;
  END IF;

  SELECT * INTO v_profile FROM public.profiles WHERE id = p_profile_id;
  IF NOT FOUND OR v_profile.status <> 'active' THEN
    RAISE EXCEPTION 'Member not found.' USING ERRCODE = 'P0001';
  END IF;

  IF v_profile.role = 'intern' THEN
    RAISE EXCEPTION 'Interns cannot be team leads.' USING ERRCODE = 'P0001';
  END IF;

  IF v_profile.role NOT IN ('employee', 'team_lead') THEN
    RAISE EXCEPTION 'Only employees can be promoted to team lead.' USING ERRCODE = 'P0001';
  END IF;

  IF v_profile.department_id IS DISTINCT FROM v_team.department_id THEN
    RAISE EXCEPTION 'Team lead must belong to the same department.' USING ERRCODE = 'P0001';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.teams
    WHERE team_lead_id = p_profile_id AND id <> p_team_id
  ) THEN
    RAISE EXCEPTION 'This person is already team lead of another team.' USING ERRCODE = 'P0001';
  END IF;

  IF v_previous_lead IS NOT NULL AND v_previous_lead <> p_profile_id THEN
    UPDATE public.profiles
    SET role = 'employee'
    WHERE id = v_previous_lead
      AND role = 'team_lead'
      AND team_id = p_team_id;
  END IF;

  UPDATE public.profiles
  SET role = 'team_lead',
      team_id = p_team_id,
      department_id = v_team.department_id
  WHERE id = p_profile_id;

  UPDATE public.teams
  SET team_lead_id = p_profile_id
  WHERE id = p_team_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.manager_assign_to_team(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.manager_move_member(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.manager_set_team_lead(UUID, UUID) TO authenticated;
