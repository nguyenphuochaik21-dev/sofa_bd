-- =============================================================================
-- Migration: 003_performance_indexes.sql
-- Project  : Bọc Lại Ghế Sofa Bình Dương (Mr. Thuận)
-- Purpose  : High-volume composite indexes for fast pagination, filtering & KPI counts
-- =============================================================================

-- Fast chronological pagination on all quote_requests (when status = 'all')
CREATE INDEX IF NOT EXISTS idx_quote_requests_created_at_desc
  ON public.quote_requests (created_at DESC);

-- Fast lowercase search lookup on lead_code and phone
CREATE INDEX IF NOT EXISTS idx_quote_requests_lead_code_lower
  ON public.quote_requests (lower(lead_code));

CREATE INDEX IF NOT EXISTS idx_quote_requests_phone
  ON public.quote_requests (phone);

-- Fast composite lookup for published & featured Before/After portfolio projects
CREATE INDEX IF NOT EXISTS idx_portfolio_projects_pub_featured_order
  ON public.portfolio_projects (is_published, is_before_after_featured, display_order ASC, completed_at DESC);

CREATE INDEX IF NOT EXISTS idx_portfolio_projects_service_pub
  ON public.portfolio_projects (service_category_id, is_published, display_order ASC);
