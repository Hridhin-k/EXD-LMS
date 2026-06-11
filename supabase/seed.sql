-- Bootstrap admin invitation (no department for admins)
INSERT INTO public.invitations (email, role, wing)
SELECT 'hridhin@explaineddigital.com', 'admin', NULL
WHERE NOT EXISTS (
  SELECT 1 FROM public.invitations
  WHERE lower(email) = 'hridhin@explaineddigital.com'
    AND accepted_at IS NULL
);
