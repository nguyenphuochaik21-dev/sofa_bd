import { Router } from 'express';
import { z } from 'zod';
import { supabaseAdmin } from '../../config/supabase.js';
import { requireAdmin } from '../../middlewares/authMiddleware.js';
import { validateBody } from '../../middlewares/validateMiddleware.js';
import { AppError, asyncHandler, sendSuccess } from '../../types/http.js';
import {
  catalogCache,
  invalidateCatalogCache,
  setPublicCacheHeaders,
} from '../../utils/cache.js';

export const hotlineSchema = z.object({
  number: z.string().min(8, 'Số điện thoại tối thiểu 8 chữ số.'),
  display: z.string().min(8, 'Số hiển thị không hợp lệ.'),
  zalo: z.boolean().default(true),
  label: z.string().min(2),
});

export const updateSiteSettingsSchema = z.object({
  brand_name: z.string().min(3).max(150).optional(),
  owner_name: z.string().min(2).max(100).optional(),
  owner_title: z.string().min(2).max(200).optional(),
  hotlines: z.array(hotlineSchema).min(1).optional(),
  workshop_address: z.string().min(5).max(300).optional(),
  service_areas: z.array(z.string().min(2)).min(1).optional(),
  working_hours: z.string().min(3).max(200).optional(),
  hero_content: z.record(z.unknown()).optional(),
  craftsman_bio: z.string().min(10).optional(),
  warranty_badges: z.array(z.record(z.unknown())).optional(),
  workflow_steps: z.array(z.record(z.unknown())).optional(),
  seo_meta: z.record(z.unknown()).optional(),
});

export type UpdateSiteSettingsDto = z.infer<typeof updateSiteSettingsSchema>;

export class SettingsRepository {
  async getSingleton() {
    const { data, error } = await supabaseAdmin
      .from('site_settings')
      .select('*')
      .eq('id', 1)
      .single();

    if (error || !data) {
      throw new AppError(404, 'SETTINGS_NOT_FOUND', 'Chưa tìm thấy cấu hình thương hiệu.');
    }
    return data;
  }

  async updateSingleton(payload: UpdateSiteSettingsDto) {
    const { data, error } = await supabaseAdmin
      .from('site_settings')
      .update(payload)
      .eq('id', 1)
      .select('*')
      .single();

    if (error || !data) {
      throw new AppError(
        500,
        'SETTINGS_UPDATE_FAILED',
        `Không thể cập nhật cấu hình website: ${error?.message ?? 'Lỗi không xác định'}`
      );
    }
    return data;
  }
}

const repo = new SettingsRepository();

export const publicSettingsRouter = Router();
publicSettingsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const cacheKey = 'settings:singleton';
    const cached = catalogCache.get(cacheKey);
    if (cached) {
      setPublicCacheHeaders(res);
      sendSuccess(res, cached);
      return;
    }
    const settings = await repo.getSingleton();
    catalogCache.set(cacheKey, settings, 60_000);
    setPublicCacheHeaders(res);
    sendSuccess(res, settings);
  })
);

export const adminSettingsRouter = Router();
adminSettingsRouter.use(requireAdmin);
adminSettingsRouter.put(
  '/',
  validateBody(updateSiteSettingsSchema),
  asyncHandler(async (req, res) => {
    const updated = await repo.updateSingleton(req.body as UpdateSiteSettingsDto);
    invalidateCatalogCache();
    sendSuccess(res, updated);
  })
);
