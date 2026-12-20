CREATE TABLE IF NOT EXISTS public.global_announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT false,
  published_at TIMESTAMPTZ NULL,
  unpublished_at TIMESTAMPTZ NULL,
  created_by UUID NOT NULL REFERENCES auth.users(id),
  updated_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT global_announcements_title_check CHECK (char_length(trim(title)) BETWEEN 1 AND 160),
  CONSTRAINT global_announcements_message_check CHECK (char_length(trim(message)) BETWEEN 1 AND 5000)
);

CREATE TABLE IF NOT EXISTS public.global_announcement_acknowledgements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  announcement_id UUID NOT NULL REFERENCES public.global_announcements(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  acknowledged_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT global_announcement_acknowledgements_unique UNIQUE (announcement_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_global_announcements_published_created
  ON public.global_announcements (is_published, published_at DESC, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_global_announcement_acknowledgements_user
  ON public.global_announcement_acknowledgements (user_id, acknowledged_at DESC);

CREATE OR REPLACE FUNCTION public.can_access_business_admin_announcements(p_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.businesses b
    WHERE b.owner_id = p_user_id
  )
  OR EXISTS (
    SELECT 1
    FROM public.business_users bu
    WHERE bu.user_id = p_user_id
      AND bu.status = 'active'
      AND bu.role = ANY (ARRAY['owner'::text, 'admin'::text, 'corporate_admin'::text])
  );
$$;

ALTER TABLE public.global_announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.global_announcement_acknowledgements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS global_announcements_super_admin_all ON public.global_announcements;
CREATE POLICY global_announcements_super_admin_all
  ON public.global_announcements
  FOR ALL
  TO authenticated
  USING (is_super_admin_user(auth.uid()))
  WITH CHECK (is_super_admin_user(auth.uid()));

DROP POLICY IF EXISTS global_announcements_business_admin_read_published ON public.global_announcements;
CREATE POLICY global_announcements_business_admin_read_published
  ON public.global_announcements
  FOR SELECT
  TO authenticated
  USING (
    is_published = true
    AND can_access_business_admin_announcements(auth.uid())
  );

DROP POLICY IF EXISTS global_announcement_acknowledgements_select_own ON public.global_announcement_acknowledgements;
CREATE POLICY global_announcement_acknowledgements_select_own
  ON public.global_announcement_acknowledgements
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    AND can_access_business_admin_announcements(auth.uid())
  );

DROP POLICY IF EXISTS global_announcement_acknowledgements_insert_own ON public.global_announcement_acknowledgements;
CREATE POLICY global_announcement_acknowledgements_insert_own
  ON public.global_announcement_acknowledgements
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND can_access_business_admin_announcements(auth.uid())
  );