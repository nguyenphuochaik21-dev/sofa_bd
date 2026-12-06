import { Router } from 'express';
import { hydrateBatchQuoteSignedUrls, supabaseAdmin } from '../../config/supabase.js';
import { requireAdmin } from '../../middlewares/authMiddleware.js';
import { AppError, asyncHandler, sendSuccess } from '../../types/http.js';

export const adminDashboardRouter = Router();
adminDashboardRouter.use(requireAdmin);

function countQuoteStatus(status?: string) {
  let q = supabaseAdmin.from('quote_requests').select('*', { count: 'exact', head: true });
  if (status) q = q.eq('status', status);
  return q;
}

adminDashboardRouter.get(
  '/summary',
  asyncHandler(async (req, res) => {
    const [
      totalQ,
      newQ,
      contactedQ,
      quotedQ,
      inProgressQ,
      completedQ,
      totalSvc,
      activeSvc,
      totalMat,
      inStockMat,
      totalPrj,
      pubPrj,
      baPrj,
      recentQuotesRes,
    ] = await Promise.all([
      countQuoteStatus(),
      countQuoteStatus('new'),
      countQuoteStatus('contacted'),
      countQuoteStatus('quoted'),
      countQuoteStatus('in_progress'),
      countQuoteStatus('completed'),
      supabaseAdmin.from('service_categories').select('*', { count: 'exact', head: true }),
      supabaseAdmin
        .from('service_categories')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true),
      supabaseAdmin.from('materials').select('*', { count: 'exact', head: true }),
      supabaseAdmin
        .from('materials')
        .select('*', { count: 'exact', head: true })
        .eq('in_stock', true),
      supabaseAdmin.from('portfolio_projects').select('*', { count: 'exact', head: true }),
      supabaseAdmin
        .from('portfolio_projects')
        .select('*', { count: 'exact', head: true })
        .eq('is_published', true),
      supabaseAdmin
        .from('portfolio_projects')
        .select('*', { count: 'exact', head: true })
        .eq('is_published', true)
        .eq('is_before_after_featured', true),
      supabaseAdmin
        .from('quote_requests')
        .select(
          `
          id, lead_code, customer_name, phone, zalo_phone, address_area,
          service_type_label, status, estimated_quote_vnd, photo_paths, created_at,
          service_category:service_categories(title_vi),
          preferred_material:materials(name_vi, color_name_vi, color_hex)
        `
        )
        .order('created_at', { ascending: false })
        .limit(6),
    ]);

    if (totalQ.error || recentQuotesRes.error) {
      throw new AppError(
        500,
        'DASHBOARD_SUMMARY_FAILED',
        'Không thể tổng hợp số liệu bảng điều khiển.'
      );
    }

    const recentHydrated = await hydrateBatchQuoteSignedUrls(recentQuotesRes.data ?? []);

    sendSuccess(res, {
      adminProfile: req.admin,
      quotes: {
        total: totalQ.count ?? 0,
        newCount: newQ.count ?? 0,
        contactedCount: contactedQ.count ?? 0,
        quotedCount: quotedQ.count ?? 0,
        inProgressCount: inProgressQ.count ?? 0,
        completedCount: completedQ.count ?? 0,
      },
      catalog: {
        totalServices: totalSvc.count ?? 0,
        activeServices: activeSvc.count ?? 0,
        totalMaterials: totalMat.count ?? 0,
        inStockMaterials: inStockMat.count ?? 0,
        totalProjects: totalPrj.count ?? 0,
        publishedProjects: pubPrj.count ?? 0,
        featuredBeforeAfter: baPrj.count ?? 0,
      },
      recentQuotes: recentHydrated,
    });
  })
);
