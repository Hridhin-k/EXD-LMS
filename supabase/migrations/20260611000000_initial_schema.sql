-- =============================================================================
-- Leave & Attendance Management System — Initial Schema
-- Apply to a DEDICATED Supabase project (not a shared/production database).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Extensions & Enums
-- ---------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE public.user_role AS ENUM ('admin', 'manager', 'employee');
CREATE TYPE public.company_wing AS ENUM ('wing_a', 'wing_b');
CREATE TYPE public.profile_status AS ENUM ('active', 'inactive', 'suspended');
CREATE TYPE public.leave_type AS ENUM ('casual', 'sick', 'annual');
CREATE TYPE public.request_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE public.late_arrival_status AS ENUM ('reported', 'acknowledged');

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

CREATE TABLE public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  email       TEXT NOT NULL UNIQUE,
  full_name   TEXT NOT NULL DEFAULT '',
  role        public.user_role NOT NULL DEFAULT 'employee',
  wing        public.company_wing NOT NULL,
  status      public.profile_status NOT NULL DEFAULT 'active',
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.invitations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email       TEXT NOT NULL,
  role        public.user_role NOT NULL DEFAULT 'employee',
  wing        public.company_wing NOT NULL,
  invited_by  UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  invited_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  accepted_at TIMESTAMPTZ
);

CREATE UNIQUE INDEX invitations_email_pending_unique
  ON public.invitations (lower(email))
  WHERE accepted_at IS NULL;

CREATE TABLE public.leave_balances (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id  UUID NOT NULL UNIQUE REFERENCES public.profiles (id) ON DELETE CASCADE,
  casual_left  NUMERIC(5, 1) NOT NULL DEFAULT 12 CHECK (casual_left >= 0),
  sick_left    NUMERIC(5, 1) NOT NULL DEFAULT 10 CHECK (sick_left >= 0),
  annual_left  NUMERIC(5, 1) NOT NULL DEFAULT 20 CHECK (annual_left >= 0),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.leave_requests (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id     UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  leave_type      public.leave_type NOT NULL,
  start_date      DATE NOT NULL,
  end_date        DATE NOT NULL,
  reason          TEXT NOT NULL,
  status          public.request_status NOT NULL DEFAULT 'pending',
  reviewed_by     UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  review_comment  TEXT,
  days_count      NUMERIC(5, 1) NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at     TIMESTAMPTZ,
  CONSTRAINT leave_requests_valid_date_range CHECK (end_date >= start_date),
  CONSTRAINT leave_requests_positive_days CHECK (days_count > 0)
);

CREATE TABLE public.late_arrivals (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id   UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  date          DATE NOT NULL,
  arrival_time  TIME NOT NULL,
  reason        TEXT NOT NULL,
  status        public.late_arrival_status NOT NULL DEFAULT 'reported',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT late_arrivals_unique_per_day UNIQUE (employee_id, date)
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------
CREATE INDEX idx_profiles_wing ON public.profiles (wing);
CREATE INDEX idx_profiles_role ON public.profiles (role);
CREATE INDEX idx_invitations_email ON public.invitations (lower(email));
CREATE INDEX idx_leave_requests_employee ON public.leave_requests (employee_id);
CREATE INDEX idx_leave_requests_status ON public.leave_requests (status);
CREATE INDEX idx_late_arrivals_employee_date ON public.late_arrivals (employee_id, date DESC);

-- ---------------------------------------------------------------------------
-- Utility: updated_at trigger
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER leave_balances_set_updated_at
  BEFORE UPDATE ON public.leave_balances
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER leave_requests_set_updated_at
  BEFORE UPDATE ON public.leave_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER late_arrivals_set_updated_at
  BEFORE UPDATE ON public.late_arrivals
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS helper functions (SECURITY DEFINER to avoid recursion)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.get_my_wing()
RETURNS public.company_wing
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT wing FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND status = 'active'
  );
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
      AND emp.wing = public.get_my_wing()
  );
$$;

-- ---------------------------------------------------------------------------
-- Business logic: working days between two dates (excludes weekends)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.count_working_days(p_start DATE, p_end DATE)
RETURNS NUMERIC
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  d DATE;
  total NUMERIC := 0;
BEGIN
  IF p_end < p_start THEN
    RETURN 0;
  END IF;
  d := p_start;
  WHILE d <= p_end LOOP
    IF EXTRACT(ISODOW FROM d) < 6 THEN
      total := total + 1;
    END IF;
    d := d + 1;
  END LOOP;
  RETURN total;
END;
$$;

-- ---------------------------------------------------------------------------
-- Auth trigger: invite-only onboarding
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  invite_record public.invitations%ROWTYPE;
  display_name  TEXT;
BEGIN
  SELECT * INTO invite_record
  FROM public.invitations
  WHERE lower(email) = lower(NEW.email)
    AND accepted_at IS NULL
  ORDER BY invited_at DESC
  LIMIT 1;

  IF invite_record IS NULL THEN
    RAISE EXCEPTION 'Access denied: your email has not been invited to this system.'
      USING ERRCODE = 'P0001';
  END IF;

  display_name := COALESCE(
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.raw_user_meta_data ->> 'name',
    split_part(NEW.email, '@', 1)
  );

  INSERT INTO public.profiles (id, email, full_name, role, wing, status, avatar_url)
  VALUES (
    NEW.id,
    lower(NEW.email),
    display_name,
    invite_record.role,
    invite_record.wing,
    'active',
    NEW.raw_user_meta_data ->> 'avatar_url'
  );

  INSERT INTO public.leave_balances (employee_id)
  VALUES (NEW.id);

  UPDATE public.invitations
  SET accepted_at = now()
  WHERE id = invite_record.id;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Leave approval: auto-deduct balance
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_leave_request_status_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'approved' AND OLD.status IS DISTINCT FROM 'approved' THEN
    NEW.reviewed_at := now();

    CASE NEW.leave_type
      WHEN 'casual' THEN
        UPDATE public.leave_balances
        SET casual_left = casual_left - NEW.days_count
        WHERE employee_id = NEW.employee_id
          AND casual_left >= NEW.days_count;
        IF NOT FOUND THEN
          RAISE EXCEPTION 'Insufficient casual leave balance';
        END IF;
      WHEN 'sick' THEN
        UPDATE public.leave_balances
        SET sick_left = sick_left - NEW.days_count
        WHERE employee_id = NEW.employee_id
          AND sick_left >= NEW.days_count;
        IF NOT FOUND THEN
          RAISE EXCEPTION 'Insufficient sick leave balance';
        END IF;
      WHEN 'annual' THEN
        UPDATE public.leave_balances
        SET annual_left = annual_left - NEW.days_count
        WHERE employee_id = NEW.employee_id
          AND annual_left >= NEW.days_count;
        IF NOT FOUND THEN
          RAISE EXCEPTION 'Insufficient annual leave balance';
        END IF;
    END CASE;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER leave_requests_status_change
  BEFORE UPDATE OF status ON public.leave_requests
  FOR EACH ROW EXECUTE FUNCTION public.handle_leave_request_status_change();

-- Auto-compute days_count on insert
CREATE OR REPLACE FUNCTION public.set_leave_days_count()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.days_count := public.count_working_days(NEW.start_date, NEW.end_date);
  RETURN NEW;
END;
$$;

CREATE TRIGGER leave_requests_set_days_count
  BEFORE INSERT ON public.leave_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_leave_days_count();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leave_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.late_arrivals ENABLE ROW LEVEL SECURITY;

-- profiles
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Managers can view wing profiles"
  ON public.profiles FOR SELECT
  USING (
    public.get_my_role() = 'manager'
    AND wing = public.get_my_wing()
  );

CREATE POLICY "Users can update own profile name"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "Admins can update all profiles"
  ON public.profiles FOR UPDATE
  USING (public.is_admin());

-- invitations (admin only)
CREATE POLICY "Admins can manage invitations"
  ON public.invitations FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- leave_balances
CREATE POLICY "Employees view own balance"
  ON public.leave_balances FOR SELECT
  USING (employee_id = auth.uid());

CREATE POLICY "Managers view wing balances"
  ON public.leave_balances FOR SELECT
  USING (
    public.get_my_role() = 'manager'
    AND public.employee_in_my_wing(employee_id)
  );

CREATE POLICY "Admins manage all balances"
  ON public.leave_balances FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- leave_requests
CREATE POLICY "Employees view own leave requests"
  ON public.leave_requests FOR SELECT
  USING (employee_id = auth.uid());

CREATE POLICY "Employees create own leave requests"
  ON public.leave_requests FOR INSERT
  WITH CHECK (
    employee_id = auth.uid()
    AND status = 'pending'
  );

CREATE POLICY "Managers view wing leave requests"
  ON public.leave_requests FOR SELECT
  USING (
    public.get_my_role() = 'manager'
    AND public.employee_in_my_wing(employee_id)
  );

CREATE POLICY "Managers review wing leave requests"
  ON public.leave_requests FOR UPDATE
  USING (
    public.get_my_role() = 'manager'
    AND public.employee_in_my_wing(employee_id)
  );

CREATE POLICY "Admins manage all leave requests"
  ON public.leave_requests FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- late_arrivals
CREATE POLICY "Employees view own late arrivals"
  ON public.late_arrivals FOR SELECT
  USING (employee_id = auth.uid());

CREATE POLICY "Employees log own late arrivals"
  ON public.late_arrivals FOR INSERT
  WITH CHECK (employee_id = auth.uid());

CREATE POLICY "Managers view wing late arrivals"
  ON public.late_arrivals FOR SELECT
  USING (
    public.get_my_role() = 'manager'
    AND public.employee_in_my_wing(employee_id)
  );

CREATE POLICY "Managers acknowledge wing late arrivals"
  ON public.late_arrivals FOR UPDATE
  USING (
    public.get_my_role() = 'manager'
    AND public.employee_in_my_wing(employee_id)
  );

CREATE POLICY "Admins manage all late arrivals"
  ON public.late_arrivals FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ---------------------------------------------------------------------------
-- Bootstrap: seed first admin invitation (replace email before running)
-- Run separately after migration:
--
--   INSERT INTO public.invitations (email, role, wing)
--   VALUES ('admin@yourcompany.com', 'admin', 'wing_a');
--
-- Then enable Google OAuth in Supabase Dashboard → Authentication → Providers.
-- ---------------------------------------------------------------------------
