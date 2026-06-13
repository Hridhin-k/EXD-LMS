-- Allow team leads to acknowledge late arrivals for members in their scope
-- Restored to match remote migration history (applied via MCP in a prior session).

CREATE OR REPLACE FUNCTION public.is_reviewer_role()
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

DROP POLICY IF EXISTS "late_arrivals_update_scope" ON public.late_arrivals;

CREATE POLICY "late_arrivals_update_scope"
  ON public.late_arrivals FOR UPDATE
  USING (
    public.is_admin()
    OR (
      public.in_management_scope(auth.uid(), employee_id)
      AND public.is_reviewer_role()
    )
  );
