import { Router } from 'express';
import { createSignedQuotePhotoUrls, supabaseAdmin } from '../../config/supabase.js';
import { requireAdmin } from '../../middlewares/authMiddleware.js';
import { AppError, asyncHandler, sendSuccess } from '../../types/http.js';

export const adminDashboardRouter = Router();
adminDashboardRouter.use(requireAdmin);

adminDashboardRouter.get(
  '/summary',
  asyncHandler(async (req, res) => {
    const [quotesRes, servicesRes, materialsRes, projectsRes, recentQuotesRes] = await Promise.all([
      supabaseAdmin.from('quote_requests').select('status'),
      supabaseAdmin.from('service_categories').select('is_active'),
      supabaseAdmin.from('materials').select('in_stock'),
      supabaseAdmin.from('portfolio_projects').select('is_published, is_before_after_featured'),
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

    if (quotesRes.error || servicesRes.error || materialsRes.error || projectsRes.error) {
      throw new AppError(500, 'DASHBOARD_SUMMARY_FAILED', 'Không thể tổng hợp số liệu bảng điều khiển.');
    }

    const quoteRows = quotesRes.data ?? [];
    const statusCount = {
      total: quoteRows.length,
      newCount: quoteRows.filter((q) => q.status === 'new').length,
      contactedCount: quoteRows.filter((q) => q.status === 'contacted').length,
      quotedCount: quoteRows.filter((q) => q.status === 'quoted').length,
      inProgressCount: quoteRows.filter((q) => q.status === 'in_progress').length,
      completedCount: quoteRows.filter((q) => q.status === 'completed').length,
    };

    const serviceRows = servicesRes.data ?? [];
    const materialRows = materialsRes.data ?? [];
    const projectRows = projectsRes.data ?? [];

    const recentHydrated = await Promise.all(
      (recentQuotesRes.data ?? []).map(async (item) => ({
        ...item,
        photo_signed_urls: await createSignedQuotePhotoUrls(item.photo_paths ?? []),
      }))
    );

    sendSuccess(res, {
      adminProfile: req.admin,
      quotes: statusCount,
      catalog: {
        totalServices: serviceRows.length,
        activeServices: serviceRows.filter((s) => s.is_active).length,
        totalMaterials: materialRows.length,
        inStockMaterials: materialRows.filter((m) => m.in_stock).length,
        totalProjects: projectRows.length,
        publishedProjects: projectRows.filter((p) => p.is_published).length,
        featuredBeforeAfter: projectRows.filter((p) => p.is_published && p.is_before_after_featured)
          .length,
      },
      recentQuotes: recentHydrated,
    });
  })
);
