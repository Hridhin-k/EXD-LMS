-- Prevent assigning the team manager as team lead (matches teams_manager_team_lead_distinct).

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

  IF v_team.manager_id IS NOT NULL AND p_profile_id = v_team.manager_id THEN
    RAISE EXCEPTION 'The same person cannot be both manager and team lead of a team.'
      USING ERRCODE = 'P0001';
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
