-- =============================================================================
-- LMS seed data for testing
--
-- Local:   supabase db reset
-- Remote:  supabase db query --linked -f supabase/seed.sql
--
-- Uses pending invitations + auth.users inserts (handle_new_user trigger creates
-- profiles). Does NOT disable auth triggers — required for hosted Supabase.
-- =============================================================================

-- Real admin invite
INSERT INTO public.invitations (email, role, department_id)
SELECT 'hridhin@explaineddigital.com', 'admin', NULL
WHERE NOT EXISTS (
  SELECT 1 FROM public.invitations
  WHERE lower(email) = 'hridhin@explaineddigital.com'
    AND accepted_at IS NULL
);

DO $$
DECLARE
  ed_manager    UUID := 'aaaaaaaa-0002-4000-8000-000000000002';
  tba_manager   UUID := 'aaaaaaaa-0003-4000-8000-000000000003';
  ed_dev_team   UUID := 'bbbbbbbb-0001-4000-8000-000000000001';
  ed_qa_team    UUID := 'bbbbbbbb-0002-4000-8000-000000000002';
  tba_content   UUID := 'bbbbbbbb-0003-4000-8000-000000000003';
  ed_dev_lead   UUID := 'aaaaaaaa-0004-4000-8000-000000000004';
  ed_dev_emp1   UUID := 'aaaaaaaa-0005-4000-8000-000000000005';
  ed_dev_emp2   UUID := 'aaaaaaaa-0006-4000-8000-000000000006';
  ed_dev_intern UUID := 'aaaaaaaa-0007-4000-8000-000000000007';
  ed_qa_lead    UUID := 'aaaaaaaa-0008-4000-8000-000000000008';
  ed_qa_emp     UUID := 'aaaaaaaa-0009-4000-8000-000000000009';
  tba_lead      UUID := 'aaaaaaaa-000a-4000-8000-00000000000a';
  tba_emp       UUID := 'aaaaaaaa-000b-4000-8000-00000000000b';
  tba_intern    UUID := 'aaaaaaaa-000c-4000-8000-00000000000c';
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.profiles
    WHERE lower(email) = 'priya.manager@lms.test'
  ) THEN
    RAISE NOTICE 'Seed users already present — skipping.';
    RETURN;
  END IF;

  -- Step 1: manager invitations (required before auth insert)
  INSERT INTO public.invitations (email, role, department_id, team_id)
  SELECT v.email, v.role, v.department_id, NULL
  FROM (VALUES
    ('priya.manager@lms.test',  'manager'::public.user_role, 'explaineddigital'::public.department),
    ('jordan.manager@lms.test', 'manager'::public.user_role, 'the_better_agency'::public.department)
  ) AS v(email, role, department_id)
  WHERE NOT EXISTS (
    SELECT 1 FROM public.invitations i
    WHERE lower(i.email) = lower(v.email) AND i.accepted_at IS NULL
  );

  -- Step 2: auth users for managers → trigger creates profiles
  INSERT INTO auth.users (
    id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token,
    is_sso_user, is_anonymous
  )
  SELECT
    s.id,
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    s.email,
    crypt('SeedPass123!', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('full_name', s.full_name, 'email', s.email),
    now(), now(), '', '', '', '',
    false, false
  FROM (VALUES
    (ed_manager,  'priya.manager@lms.test',  'Priya Sharma'),
    (tba_manager, 'jordan.manager@lms.test', 'Jordan Lee')
  ) AS s(id, email, full_name)
  WHERE NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id = s.id);

  -- Step 3: teams
  INSERT INTO public.teams (
    id, name, team_type, department_id, manager_id, team_lead_id, created_by
  )
  VALUES
    (ed_dev_team,  'Developers',     'developers',      'explaineddigital',  ed_manager,  NULL, ed_manager),
    (ed_qa_team,   'QA & Testers',   'testers',         'explaineddigital',  ed_manager,  NULL, ed_manager),
    (tba_content,  'Content Studio', 'content_writers', 'the_better_agency', tba_manager, NULL, tba_manager)
  ON CONFLICT DO NOTHING;

  -- Step 4: team member invitations (need team_id)
  INSERT INTO public.invitations (email, role, department_id, team_id)
  SELECT v.email, v.role, v.department_id, v.team_id
  FROM (VALUES
    ('alex.lead.dev@lms.test',      'team_lead'::public.user_role, 'explaineddigital'::public.department, ed_dev_team),
    ('sam.dev@lms.test',            'employee'::public.user_role,  'explaineddigital'::public.department, ed_dev_team),
    ('riley.dev@lms.test',          'employee'::public.user_role,  'explaineddigital'::public.department, ed_dev_team),
    ('casey.intern@lms.test',       'intern'::public.user_role,    'explaineddigital'::public.department, ed_dev_team),
    ('morgan.lead.qa@lms.test',     'team_lead'::public.user_role, 'explaineddigital'::public.department, ed_qa_team),
    ('taylor.qa@lms.test',          'employee'::public.user_role,  'explaineddigital'::public.department, ed_qa_team),
    ('avery.lead.content@lms.test', 'team_lead'::public.user_role, 'the_better_agency'::public.department, tba_content),
    ('jamie.writer@lms.test',       'employee'::public.user_role,  'the_better_agency'::public.department, tba_content),
    ('quinn.intern@lms.test',        'intern'::public.user_role,    'the_better_agency'::public.department, tba_content)
  ) AS v(email, role, department_id, team_id)
  WHERE NOT EXISTS (
    SELECT 1 FROM public.invitations i
    WHERE lower(i.email) = lower(v.email) AND i.accepted_at IS NULL
  );

  -- Step 5: auth users for team members → trigger creates profiles + leave balances
  INSERT INTO auth.users (
    id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token,
    is_sso_user, is_anonymous
  )
  SELECT
    s.id,
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    s.email,
    crypt('SeedPass123!', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('full_name', s.full_name, 'email', s.email),
    now(), now(), '', '', '', '',
    false, false
  FROM (VALUES
    (ed_dev_lead,   'alex.lead.dev@lms.test',      'Alex Chen'),
    (ed_dev_emp1,   'sam.dev@lms.test',            'Sam Okonkwo'),
    (ed_dev_emp2,   'riley.dev@lms.test',          'Riley Patel'),
    (ed_dev_intern, 'casey.intern@lms.test',       'Casey Nguyen'),
    (ed_qa_lead,    'morgan.lead.qa@lms.test',     'Morgan Blake'),
    (ed_qa_emp,     'taylor.qa@lms.test',          'Taylor Brooks'),
    (tba_lead,      'avery.lead.content@lms.test', 'Avery Diaz'),
    (tba_emp,       'jamie.writer@lms.test',       'Jamie Wilson'),
    (tba_intern,    'quinn.intern@lms.test',       'Quinn Martinez')
  ) AS s(id, email, full_name)
  WHERE NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id = s.id);

  -- Step 6: wire team leads on teams row
  UPDATE public.teams SET team_lead_id = ed_dev_lead WHERE id = ed_dev_team;
  UPDATE public.teams SET team_lead_id = ed_qa_lead  WHERE id = ed_qa_team;
  UPDATE public.teams SET team_lead_id = tba_lead    WHERE id = tba_content;

  -- Step 7: sample leave requests
  INSERT INTO public.leave_requests (
    employee_id, leave_type, start_date, end_date, reason, status,
    reviewed_by, days_count, reviewed_at
  )
  SELECT v.employee_id, v.leave_type, v.start_date, v.end_date, v.reason,
         v.status, v.reviewed_by, v.days_count, v.reviewed_at
  FROM (VALUES
    (ed_dev_emp1, 'casual'::public.leave_type, CURRENT_DATE + 3, CURRENT_DATE + 4,
     'Family commitment', 'pending'::public.request_status, NULL::uuid, 2.0, NULL::timestamptz),
    (ed_qa_emp, 'sick'::public.leave_type, CURRENT_DATE + 1, CURRENT_DATE + 1,
     'Medical appointment', 'pending'::public.request_status, NULL::uuid, 1.0, NULL::timestamptz),
    (tba_emp, 'annual'::public.leave_type, CURRENT_DATE - 14, CURRENT_DATE - 12,
     'Short break', 'approved'::public.request_status, tba_manager, 3.0, now() - interval '10 days')
  ) AS v(employee_id, leave_type, start_date, end_date, reason, status, reviewed_by, days_count, reviewed_at)
  WHERE NOT EXISTS (
    SELECT 1 FROM public.leave_requests lr
    WHERE lr.employee_id = v.employee_id
      AND lr.start_date = v.start_date
      AND lr.reason = v.reason
  );

  -- Step 8: sample late arrivals
  INSERT INTO public.late_arrivals (
    employee_id, date, arrival_time, reason, status, source, logged_by
  )
  SELECT v.employee_id, v.date, v.arrival_time, v.reason, v.status, v.source, v.logged_by
  FROM (VALUES
    (ed_dev_emp2,   CURRENT_DATE - 2, '09:35'::time, 'Traffic on ring road', 'reported'::public.late_arrival_status, 'self'::public.late_log_source, ed_dev_emp2),
    (ed_dev_intern, CURRENT_DATE - 1, '09:50'::time, 'Overslept alarm',      'acknowledged'::public.late_arrival_status, 'self'::public.late_log_source, ed_dev_intern),
    (tba_intern,    CURRENT_DATE - 3, '09:25'::time, 'Bus delay',            'reported'::public.late_arrival_status, 'self'::public.late_log_source, tba_intern)
  ) AS v(employee_id, date, arrival_time, reason, status, source, logged_by)
  ON CONFLICT (employee_id, date) DO NOTHING;

  RAISE NOTICE 'LMS seed complete (11 users, 3 teams, sample leave/late data).';
END $$;
