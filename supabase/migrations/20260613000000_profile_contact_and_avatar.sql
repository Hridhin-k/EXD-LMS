-- Profile contact fields + fix Google OAuth avatar (picture vs avatar_url)

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS mobile_number TEXT,
  ADD COLUMN IF NOT EXISTS address TEXT,
  ADD COLUMN IF NOT EXISTS emergency_contact_name TEXT,
  ADD COLUMN IF NOT EXISTS emergency_contact_phone TEXT;

-- Backfill avatars from Google / OAuth metadata
UPDATE public.profiles p
SET avatar_url = COALESCE(
  u.raw_user_meta_data ->> 'picture',
  u.raw_user_meta_data ->> 'avatar_url'
)
FROM auth.users u
WHERE u.id = p.id
  AND (p.avatar_url IS NULL OR btrim(p.avatar_url) = '')
  AND COALESCE(
    u.raw_user_meta_data ->> 'picture',
    u.raw_user_meta_data ->> 'avatar_url'
  ) IS NOT NULL;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  invite_record public.invitations%ROWTYPE;
  display_name  TEXT;
  avatar        TEXT;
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

  avatar := COALESCE(
    NEW.raw_user_meta_data ->> 'picture',
    NEW.raw_user_meta_data ->> 'avatar_url'
  );

  INSERT INTO public.profiles (id, email, full_name, role, wing, status, avatar_url)
  VALUES (
    NEW.id,
    lower(NEW.email),
    display_name,
    invite_record.role,
    invite_record.wing,
    'active',
    avatar
  );

  INSERT INTO public.leave_balances (employee_id)
  VALUES (NEW.id);

  UPDATE public.invitations
  SET accepted_at = now()
  WHERE id = invite_record.id;

  RETURN NEW;
END;
$$;
