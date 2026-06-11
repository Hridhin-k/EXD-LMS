-- Part 2: constraints, functions & policies (uses intern enum value)

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_wing_by_role CHECK (
    (role = 'admin' AND wing IS NULL)
    OR (role IN ('manager', 'employee', 'intern') AND wing IS NOT NULL)
  );

ALTER TABLE public.invitations
  ADD CONSTRAINT invitations_wing_by_role CHECK (
    (role = 'admin' AND wing IS NULL)
    OR (role IN ('manager', 'employee', 'intern') AND wing IS NOT NULL)
  );

CREATE OR REPLACE FUNCTION public.employee_in_my_wing(target_employee_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles emp
    WHERE emp.id = target_employee_id
      AND emp.role IN ('employee', 'intern')
      AND emp.wing IS NOT NULL
      AND public.get_my_wing() IS NOT NULL
      AND emp.wing = public.get_my_wing()
  );
$$;

CREATE POLICY "Interns view own profile"
  ON public.profiles FOR SELECT
  USING (id = auth.uid() AND role = 'intern');

CREATE POLICY "Interns view own leave balance"
  ON public.leave_balances FOR SELECT
  USING (
    employee_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'intern')
  );

CREATE POLICY "Interns view own leave requests"
  ON public.leave_requests FOR SELECT
  USING (
    employee_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'intern')
  );

CREATE POLICY "Interns create own leave requests"
  ON public.leave_requests FOR INSERT
  WITH CHECK (
    employee_id = auth.uid()
    AND status = 'pending'
    AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'intern')
  );

CREATE POLICY "Interns view own late arrivals"
  ON public.late_arrivals FOR SELECT
  USING (
    employee_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'intern')
  );

CREATE POLICY "Interns log own late arrivals"
  ON public.late_arrivals FOR INSERT
  WITH CHECK (
    employee_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'intern')
  );
