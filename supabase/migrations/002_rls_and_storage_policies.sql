-- =============================================================================
-- Migration: 002_rls_and_storage_policies.sql
-- Project  : Bọc Lại Ghế Sofa Bình Dương (Mr. Thuận)
-- Purpose  : Row Level Security (RLS) across all tables & Supabase Storage
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Security-Definer Helper: Verify whether current authenticated user is Admin
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles ap
    WHERE ap.id = auth.uid()
      AND ap.is_active = true
      AND ap.role IN ('owner', 'admin', 'staff')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_owner_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles ap
    WHERE ap.id = auth.uid()
      AND ap.is_active = true
      AND ap.role = 'owner'
  );
$$;

-- -----------------------------------------------------------------------------
-- 2. Enable Row Level Security on All Application Tables
-- -----------------------------------------------------------------------------
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_requests ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 3. Policies: admin_profiles
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can view own or all admin profiles" ON public.admin_profiles;
CREATE POLICY "Admins can view own or all admin profiles"
  ON public.admin_profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.is_active_admin());

DROP POLICY IF EXISTS "Owner can manage admin profiles" ON public.admin_profiles;
DROP POLICY IF EXISTS "Owner can insert admin profiles" ON public.admin_profiles;
CREATE POLICY "Owner can insert admin profiles"
  ON public.admin_profiles FOR INSERT
  TO authenticated
  WITH CHECK (public.is_owner_admin());

DROP POLICY IF EXISTS "Owner can update admin profiles" ON public.admin_profiles;
CREATE POLICY "Owner can update admin profiles"
  ON public.admin_profiles FOR UPDATE
  TO authenticated
  USING (public.is_owner_admin())
  WITH CHECK (public.is_owner_admin());

DROP POLICY IF EXISTS "Owner can delete admin profiles" ON public.admin_profiles;
CREATE POLICY "Owner can delete admin profiles"
  ON public.admin_profiles FOR DELETE
  TO authenticated
  USING (public.is_owner_admin());

-- -----------------------------------------------------------------------------
-- 4. Policies: site_settings (Public read, Admin write)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can read site settings" ON public.site_settings;
CREATE POLICY "Public can read site settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Active admins can update site settings" ON public.site_settings;
CREATE POLICY "Active admins can update site settings"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- -----------------------------------------------------------------------------
-- 5. Policies: service_categories (Public read active, Admin full CRUD)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can read active services" ON public.service_categories;
CREATE POLICY "Public can read active services"
  ON public.service_categories FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_active_admin());

DROP POLICY IF EXISTS "Active admins manage services" ON public.service_categories;
CREATE POLICY "Active admins manage services"
  ON public.service_categories FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- -----------------------------------------------------------------------------
-- 6. Policies: materials (Public read all catalog, Admin full CRUD)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can read materials" ON public.materials;
CREATE POLICY "Public can read materials"
  ON public.materials FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Active admins manage materials" ON public.materials;
CREATE POLICY "Active admins manage materials"
  ON public.materials FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- -----------------------------------------------------------------------------
-- 7. Policies: portfolio_projects (Public read published, Admin full CRUD)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can read published projects" ON public.portfolio_projects;
CREATE POLICY "Public can read published projects"
  ON public.portfolio_projects FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_active_admin());

DROP POLICY IF EXISTS "Active admins manage projects" ON public.portfolio_projects;
CREATE POLICY "Active admins manage projects"
  ON public.portfolio_projects FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- -----------------------------------------------------------------------------
-- 8. Policies: quote_requests (Public insert via Backend/RLS, ONLY Admin read/update/delete)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can submit a quote request" ON public.quote_requests;
CREATE POLICY "Anyone can submit a quote request"
  ON public.quote_requests FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(customer_name) BETWEEN 2 AND 120
    AND char_length(phone) BETWEEN 8 AND 20
  );

DROP POLICY IF EXISTS "Only active admins can read quote requests" ON public.quote_requests;
CREATE POLICY "Only active admins can read quote requests"
  ON public.quote_requests FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

DROP POLICY IF EXISTS "Only active admins can update quote requests" ON public.quote_requests;
CREATE POLICY "Only active admins can update quote requests"
  ON public.quote_requests FOR UPDATE
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Only active admins can delete quote requests" ON public.quote_requests;
CREATE POLICY "Only active admins can delete quote requests"
  ON public.quote_requests FOR DELETE
  TO authenticated
  USING (public.is_active_admin());

-- -----------------------------------------------------------------------------
-- 9. Storage Buckets & Object Policies (Idempotent)
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('site-media', 'site-media', true, 15728640, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'model/gltf-binary', 'application/octet-stream']),
  ('quote-uploads', 'quote-uploads', false, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public can view site-media objects" ON storage.objects;
CREATE POLICY "Public can view site-media objects"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'site-media');

DROP POLICY IF EXISTS "Active admins manage site-media objects" ON storage.objects;
CREATE POLICY "Active admins manage site-media objects"
  ON storage.objects FOR ALL
  TO authenticated
  USING (bucket_id = 'site-media' AND public.is_active_admin())
  WITH CHECK (bucket_id = 'site-media' AND public.is_active_admin());

DROP POLICY IF EXISTS "Active admins read and manage quote-uploads" ON storage.objects;
CREATE POLICY "Active admins read and manage quote-uploads"
  ON storage.objects FOR ALL
  TO authenticated
  USING (bucket_id = 'quote-uploads' AND public.is_active_admin())
  WITH CHECK (bucket_id = 'quote-uploads' AND public.is_active_admin());
