-- =============================================================================
-- Migration: 001_initial_schema.sql
-- Project  : Bọc Lại Ghế Sofa Bình Dương (Mr. Thuận)
-- Purpose  : Core relational tables, constraints, triggers, and indexes
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Shared Trigger Function: auto-update updated_at timestamp
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 2. Sequence & Trigger Function: Human-readable Quote Lead Code (BG-YYYY-XXXX)
-- -----------------------------------------------------------------------------
CREATE SEQUENCE IF NOT EXISTS public.quote_lead_seq START 101;

CREATE OR REPLACE FUNCTION public.generate_quote_lead_code()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.lead_code IS NULL OR btrim(NEW.lead_code) = '' THEN
    NEW.lead_code := 'BG-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.quote_lead_seq')::text, 4, '0');
  END IF;
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 3. Table: admin_profiles (Linked 1:1 to Supabase auth.users)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT 'Mr. Thuận',
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('owner', 'admin', 'staff')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_admin_profiles_updated_at ON public.admin_profiles;
CREATE TRIGGER trg_admin_profiles_updated_at
  BEFORE UPDATE ON public.admin_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. Table: site_settings (Singleton row id = 1 for global brand & contact CMS)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  brand_name TEXT NOT NULL DEFAULT 'Bọc Lại Ghế Sofa Bình Dương',
  owner_name TEXT NOT NULL DEFAULT 'Mr. Thuận',
  owner_title TEXT NOT NULL DEFAULT 'Nghệ nhân trưởng & Chủ xưởng trực tiếp',
  hotlines JSONB NOT NULL DEFAULT '[]'::jsonb,
  workshop_address TEXT NOT NULL DEFAULT 'Xưởng Sofa Mr. Thuận — Thủ Dầu Một & Thuận An, Bình Dương',
  service_areas JSONB NOT NULL DEFAULT '[]'::jsonb,
  working_hours TEXT NOT NULL DEFAULT '07:30 – 21:00 (Phục vụ cả Thứ Bảy & Chủ Nhật)',
  hero_content JSONB NOT NULL DEFAULT '{}'::jsonb,
  craftsman_bio TEXT NOT NULL DEFAULT '',
  warranty_badges JSONB NOT NULL DEFAULT '[]'::jsonb,
  workflow_steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  seo_meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 5. Table: service_categories (Core upholstery & restoration offerings)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.service_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title_vi TEXT NOT NULL,
  subtitle_vi TEXT NOT NULL DEFAULT '',
  summary_vi TEXT NOT NULL DEFAULT '',
  description_vi TEXT NOT NULL DEFAULT '',
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  pricing_tiers JSONB NOT NULL DEFAULT '[]'::jsonb,
  price_from_vnd BIGINT NOT NULL DEFAULT 0,
  price_note_vi TEXT NOT NULL DEFAULT 'Giá gốc trực tiếp tại xưởng — Mang mẫu tư vấn tận nơi miễn phí',
  warranty_months INTEGER NOT NULL DEFAULT 36,
  turnaround_days TEXT NOT NULL DEFAULT '2 – 4 ngày',
  cover_image_url TEXT NOT NULL DEFAULT '',
  gallery_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  model_3d_preset TEXT NOT NULL DEFAULT 'sofa' CHECK (model_3d_preset IN ('sofa', 'executive_chair', 'car_seat', 'office_chair')),
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_service_categories_active_order
  ON public.service_categories (is_active, display_order ASC);

DROP TRIGGER IF EXISTS trg_service_categories_updated_at ON public.service_categories;
CREATE TRIGGER trg_service_categories_updated_at
  BEFORE UPDATE ON public.service_categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 6. Table: materials (Cowhide leather, microfiber, velvet & woven fabrics + PBR)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name_vi TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('cowhide_leather', 'microfiber_leather', 'luxury_fabric', 'velvet')),
  origin_vi TEXT NOT NULL DEFAULT 'Nhập khẩu Ý',
  description_vi TEXT NOT NULL DEFAULT '',
  color_name_vi TEXT NOT NULL,
  color_hex TEXT NOT NULL,
  swatch_image_url TEXT NOT NULL DEFAULT '',
  pbr_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  swatches_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  specs_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  warranty_months INTEGER NOT NULL DEFAULT 36,
  price_tier TEXT NOT NULL DEFAULT 'premium' CHECK (price_tier IN ('standard', 'premium', 'bespoke')),
  in_stock BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_materials_category_order
  ON public.materials (category, in_stock, display_order ASC);

DROP TRIGGER IF EXISTS trg_materials_updated_at ON public.materials;
CREATE TRIGGER trg_materials_updated_at
  BEFORE UPDATE ON public.materials
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 7. Table: portfolio_projects (Completed works, Before/After pairs & 3D links)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.portfolio_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title_vi TEXT NOT NULL,
  client_area_vi TEXT NOT NULL DEFAULT 'Bình Dương',
  service_category_id UUID REFERENCES public.service_categories(id) ON DELETE SET NULL,
  material_id UUID REFERENCES public.materials(id) ON DELETE SET NULL,
  style TEXT NOT NULL DEFAULT 'modern_minimalist' CHECK (style IN ('modern_minimalist', 'luxury_executive', 'neoclassical', 'automotive_bespoke')),
  summary_vi TEXT NOT NULL DEFAULT '',
  craftsman_notes_vi TEXT NOT NULL DEFAULT '',
  restoration_work JSONB NOT NULL DEFAULT '[]'::jsonb,
  before_image_url TEXT NOT NULL DEFAULT '',
  after_image_url TEXT NOT NULL DEFAULT '',
  gallery_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  duration_days INTEGER NOT NULL DEFAULT 3,
  is_before_after_featured BOOLEAN NOT NULL DEFAULT false,
  is_featured BOOLEAN NOT NULL DEFAULT true,
  enable_3d_preview BOOLEAN NOT NULL DEFAULT true,
  model_3d_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  completed_at DATE DEFAULT CURRENT_DATE,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_portfolio_projects_published_order
  ON public.portfolio_projects (is_published, is_before_after_featured, display_order ASC);

CREATE INDEX IF NOT EXISTS idx_portfolio_projects_filters
  ON public.portfolio_projects (service_category_id, material_id, style);

DROP TRIGGER IF EXISTS trg_portfolio_projects_updated_at ON public.portfolio_projects;
CREATE TRIGGER trg_portfolio_projects_updated_at
  BEFORE UPDATE ON public.portfolio_projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 8. Table: quote_requests (Customer consultation bookings & photo leads)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.quote_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_code TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  zalo_phone TEXT NOT NULL DEFAULT '',
  address_area TEXT NOT NULL DEFAULT '',
  service_category_id UUID REFERENCES public.service_categories(id) ON DELETE SET NULL,
  service_type_label TEXT NOT NULL DEFAULT '',
  preferred_material_id UUID REFERENCES public.materials(id) ON DELETE SET NULL,
  preferred_color_hex TEXT NOT NULL DEFAULT '',
  preferred_style TEXT NOT NULL DEFAULT '',
  customer_notes TEXT NOT NULL DEFAULT '',
  photo_paths TEXT[] NOT NULL DEFAULT '{}',
  customizer_snapshot JSONB,
  source TEXT NOT NULL DEFAULT 'website_form' CHECK (source IN ('website_form', '3d_customizer', 'quick_callback')),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'quoted', 'in_progress', 'completed', 'cancelled')),
  estimated_quote_vnd BIGINT,
  admin_notes TEXT NOT NULL DEFAULT '',
  handled_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_quote_requests_status_created
  ON public.quote_requests (status, created_at DESC);

DROP TRIGGER IF EXISTS trg_quote_requests_lead_code ON public.quote_requests;
CREATE TRIGGER trg_quote_requests_lead_code
  BEFORE INSERT ON public.quote_requests
  FOR EACH ROW EXECUTE FUNCTION public.generate_quote_lead_code();

DROP TRIGGER IF EXISTS trg_quote_requests_updated_at ON public.quote_requests;
CREATE TRIGGER trg_quote_requests_updated_at
  BEFORE UPDATE ON public.quote_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
