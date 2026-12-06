import { Router } from 'express';
import { supabaseAdmin } from '../../config/supabase.js';
import { requireAdmin } from '../../middlewares/authMiddleware.js';
import { validateBody, validateUuidParam } from '../../middlewares/validateMiddleware.js';
import { AppError, asyncHandler, sendSuccess } from '../../types/http.js';
import {
  catalogCache,
  invalidateCatalogCache,
  setPublicCacheHeaders,
} from '../../utils/cache.js';
import {
  createMaterialSchema,
  updateMaterialSchema,
  type CreateMaterialDto,
  type UpdateMaterialDto,
} from './materials.dto.js';

export class MaterialsRepository {
  async listPublic(filters: { category?: string; featuredOnly?: boolean }) {
    let query = supabaseAdmin
      .from('materials')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (filters.category && filters.category !== 'all') {
      query = query.eq('category', filters.category);
    }
    if (filters.featuredOnly) {
      query = query.eq('is_featured', true);
    }

    const { data, error } = await query;
    if (error) {
      throw new AppError(500, 'MATERIALS_FETCH_FAILED', error.message);
    }
    return data ?? [];
  }

  async listAdmin() {
    const { data, error } = await supabaseAdmin
      .from('materials')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) {
      throw new AppError(500, 'ADMIN_MATERIALS_FETCH_FAILED', error.message);
    }
    return data ?? [];
  }

  async create(payload: CreateMaterialDto) {
    const { data, error } = await supabaseAdmin
      .from('materials')
      .insert({
        ...payload,
        code: payload.code.trim().toUpperCase(),
      })
      .select('*')
      .single();

    if (error || !data) {
      throw new AppError(400, 'MATERIAL_CREATE_FAILED', error?.message ?? 'Không thể tạo mẫu chất liệu.');
    }
    return data;
  }

  async update(id: string, payload: UpdateMaterialDto) {
    const { data, error } = await supabaseAdmin
      .from('materials')
      .update({
        ...payload,
        ...(payload.code ? { code: payload.code.trim().toUpperCase() } : {}),
      })
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) {
      throw new AppError(400, 'MATERIAL_UPDATE_FAILED', error.message);
    }
    if (!data) {
      throw new AppError(404, 'MATERIAL_NOT_FOUND', 'Không tìm thấy mẫu chất liệu cần cập nhật.');
    }
    return data;
  }

  async remove(id: string) {
    const { error } = await supabaseAdmin.from('materials').delete().eq('id', id);
    if (error) {
      throw new AppError(400, 'MATERIAL_DELETE_FAILED', error.message);
    }
  }
}

const repo = new MaterialsRepository();

export const publicMaterialsRouter = Router();
publicMaterialsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const featuredOnly = req.query.featured === 'true';
    const cacheKey = `materials:${category || 'all'}:${featuredOnly}`;
    const cached = catalogCache.get(cacheKey);
    if (cached) {
      setPublicCacheHeaders(res);
      sendSuccess(res, cached);
      return;
    }
    const items = await repo.listPublic({ category, featuredOnly });
    catalogCache.set(cacheKey, items, 60_000);
    setPublicCacheHeaders(res);
    sendSuccess(res, items);
  })
);

export const adminMaterialsRouter = Router();
adminMaterialsRouter.use(requireAdmin);

adminMaterialsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const items = await repo.listAdmin();
    sendSuccess(res, items);
  })
);

adminMaterialsRouter.post(
  '/',
  validateBody(createMaterialSchema),
  asyncHandler(async (req, res) => {
    const created = await repo.create(req.body as CreateMaterialDto);
    invalidateCatalogCache();
    sendSuccess(res, created, 201);
  })
);

adminMaterialsRouter.patch(
  '/:id',
  validateUuidParam('id'),
  validateBody(updateMaterialSchema),
  asyncHandler(async (req, res) => {
    const updated = await repo.update(String(req.params.id), req.body as UpdateMaterialDto);
    invalidateCatalogCache();
    sendSuccess(res, updated);
  })
);

adminMaterialsRouter.delete(
  '/:id',
  validateUuidParam('id'),
  asyncHandler(async (req, res) => {
    await repo.remove(String(req.params.id));
    invalidateCatalogCache();
    sendSuccess(res, { deleted: true, id: String(req.params.id) });
  })
);
