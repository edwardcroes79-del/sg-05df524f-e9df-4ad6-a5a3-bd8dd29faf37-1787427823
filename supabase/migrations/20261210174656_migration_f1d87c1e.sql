CREATE TABLE IF NOT EXISTS public.business_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  invoice_number TEXT NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
  currency TEXT NOT NULL CHECK (char_length(trim(currency)) BETWEEN 1 AND 8),
  issue_date DATE NOT NULL,
  due_date DATE,
  pdf_url TEXT NOT NULL CHECK (pdf_url ~* '^https?://'),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
  created_by UUID NOT NULL,
  updated_by UUID NOT NULL,
  paid_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT business_invoices_due_date_check CHECK (due_date IS NULL OR due_date >= issue_date)
);

CREATE UNIQUE INDEX IF NOT EXISTS business_invoices_business_invoice_number_unique
  ON public.business_invoices (business_id, lower(invoice_number));

CREATE INDEX IF NOT EXISTS business_invoices_business_id_idx
  ON public.business_invoices (business_id);

CREATE INDEX IF NOT EXISTS business_invoices_status_idx
  ON public.business_invoices (status);

CREATE INDEX IF NOT EXISTS business_invoices_issue_date_idx
  ON public.business_invoices (issue_date DESC);

CREATE INDEX IF NOT EXISTS business_invoices_due_date_idx
  ON public.business_invoices (due_date DESC);

CREATE TABLE IF NOT EXISTS public.business_invoice_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES public.business_invoices(id) ON DELETE CASCADE,
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  recipient_user_id UUID NOT NULL,
  event_type TEXT NOT NULL DEFAULT 'invoice_created' CHECK (event_type IN ('invoice_created')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_acknowledged BOOLEAN NOT NULL DEFAULT false,
  acknowledged_at TIMESTAMPTZ,
  acknowledged_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS business_invoice_notifications_unique_event_recipient
  ON public.business_invoice_notifications (invoice_id, event_type, recipient_user_id);

CREATE INDEX IF NOT EXISTS business_invoice_notifications_recipient_idx
  ON public.business_invoice_notifications (recipient_user_id, is_acknowledged, created_at DESC);

CREATE INDEX IF NOT EXISTS business_invoice_notifications_business_idx
  ON public.business_invoice_notifications (business_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.user_invoice_feature_discovery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  feature_key TEXT NOT NULL CHECK (char_length(trim(feature_key)) > 0),
  discovered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS user_invoice_feature_discovery_user_feature_unique
  ON public.user_invoice_feature_discovery (user_id, feature_key);

CREATE OR REPLACE FUNCTION public.is_super_admin_invoice_user(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = p_user_id
      AND (is_super_admin = TRUE OR role = 'super_admin')
  );
$$;

CREATE OR REPLACE FUNCTION public.can_access_business_invoices(p_user_id UUID, p_business_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.is_super_admin_invoice_user(p_user_id)
    OR EXISTS (
      SELECT 1
      FROM public.businesses
      WHERE id = p_business_id
        AND owner_id = p_user_id
    )
    OR EXISTS (
      SELECT 1
      FROM public.business_users
      WHERE business_id = p_business_id
        AND user_id = p_user_id
        AND status = 'active'
        AND role IN ('owner', 'admin', 'corporate_admin')
    );
$$;

ALTER TABLE public.business_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_invoice_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_invoice_feature_discovery ENABLE ROW LEVEL SECURITY;

CREATE POLICY "business_invoices_select_authorized"
  ON public.business_invoices
  FOR SELECT
  USING (public.can_access_business_invoices(auth.uid(), business_id));

CREATE POLICY "business_invoices_insert_super_admin"
  ON public.business_invoices
  FOR INSERT
  WITH CHECK (public.is_super_admin_invoice_user(auth.uid()));

CREATE POLICY "business_invoices_update_super_admin"
  ON public.business_invoices
  FOR UPDATE
  USING (public.is_super_admin_invoice_user(auth.uid()))
  WITH CHECK (public.is_super_admin_invoice_user(auth.uid()));

CREATE POLICY "business_invoice_notifications_select_authorized"
  ON public.business_invoice_notifications
  FOR SELECT
  USING (
    recipient_user_id = auth.uid()
    OR public.is_super_admin_invoice_user(auth.uid())
  );

CREATE POLICY "business_invoice_notifications_insert_super_admin"
  ON public.business_invoice_notifications
  FOR INSERT
  WITH CHECK (public.is_super_admin_invoice_user(auth.uid()));

CREATE POLICY "business_invoice_notifications_update_authorized"
  ON public.business_invoice_notifications
  FOR UPDATE
  USING (
    recipient_user_id = auth.uid()
    OR public.is_super_admin_invoice_user(auth.uid())
  )
  WITH CHECK (
    recipient_user_id = auth.uid()
    OR public.is_super_admin_invoice_user(auth.uid())
  );

CREATE POLICY "user_invoice_feature_discovery_select_own"
  ON public.user_invoice_feature_discovery
  FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "user_invoice_feature_discovery_insert_own"
  ON public.user_invoice_feature_discovery
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "user_invoice_feature_discovery_update_own"
  ON public.user_invoice_feature_discovery
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());