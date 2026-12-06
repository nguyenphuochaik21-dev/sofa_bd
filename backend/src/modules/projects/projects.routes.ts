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
import { slugifyVi } from '../../utils/slugifyVi.js';
import {
  createProjectSchema,
  updateProjectSchema,
  type CreateProjectDto,
  type UpdateProjectDto,
} from './projects.dto.js';

const PROJECT_RELATIONS_SELECT = `
  *,
  service_category:service_categories(id, slug, title_vi, model_3d_preset),
  material:materials(id, code, name_vi, category, color_name_vi, color_hex, origin_vi)
`;

export class ProjectsRepository {
  async listPublic(filters: {
    serviceCategoryId?: string;
    serviceSlug?: string;
    materialCategory?: string;
    style?: string;
    beforeAfterOnly?: boolean;
  }) {
    let resolvedServiceId = filters.serviceCategoryId;

    if (!resolvedServiceId && filters.serviceSlug && filters.serviceSlug !== 'all') {
      const { data: svc } = await supabaseAdmin
        .from('service_categories')
        .select('id')
        .eq('slug', filters.serviceSlug)
        .maybeSingle();
      if (!svc) return [];
      resolvedServiceId = svc.id;
    }

    let query = supabaseAdmin
      .from('portfolio_projects')
      .select(PROJECT_RELATIONS_SELECT)
      .eq('is_published', true)
      .order('display_order', { ascending: true })
      .order('completed_at', { ascending: false });

    if (resolvedServiceId && resolvedServiceId !== 'all') {
      query = query.eq('service_category_id', resolvedServiceId);
    }
    if (filters.style && filters.style !== 'all') {
      query = query.eq('style', filters.style);
    }
    if (filters.beforeAfterOnly) {
      query = query.eq('is_before_after_featured', true);
    }

    const { data, error } = await query;
    if (error) {
      throw new AppError(500, 'PROJECTS_FETCH_FAILED', error.message);
    }

    let rows = data ?? [];
    if (filters.materialCategory && filters.materialCategory !== 'all') {
      rows = rows.filter(
        (p) =>
          p.material &&
          typeof p.material === 'object' &&
          'category' in p.material &&
          p.material.category === filters.materialCategory
      );
    }
    return rows;
  }

  async findBySlugPublic(slug: string) {
    const { data, error } = await supabaseAdmin
      .from('portfolio_projects')
      .select(PROJECT_RELATIONS_SELECT)
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle();

    if (error) {
      throw new AppError(500, 'PROJECT_FETCH_FAILED', error.message);
    }
    if (!data) {
      throw new AppError(404, 'PROJECT_NOT_FOUND', 'Không tìm thấy dự án yêu cầu.');
    }
    return data;
  }

  async listAdmin() {
    const { data, error } = await supabaseAdmin
      .from('portfolio_projects')
      .select(PROJECT_RELATIONS_SELECT)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      throw new AppError(500, 'ADMIN_PROJECTS_FETCH_FAILED', error.message);
    }
    return data ?? [];
  }

  async create(payload: CreateProjectDto & { slug: string }) {
    const { data, error } = await supabaseAdmin
      .from('portfolio_projects')
      .insert(payload)
      .select(PROJECT_RELATIONS_SELECT)
      .single();

    if (error || !data) {
      throw new AppError(400, 'PROJECT_CREATE_FAILED', error?.message ?? 'Không thể tạo dự án.');
    }
    return data;
  }

  async update(id: string, payload: UpdateProjectDto) {
    const { data, error } = await supabaseAdmin
      .from('portfolio_projects')
      .update(payload)
      .eq('id', id)
      .select(PROJECT_RELATIONS_SELECT)
      .maybeSingle();

    if (error) {
      throw new AppError(400, 'PROJECT_UPDATE_FAILED', error.message);
    }
    if (!data) {
      throw new AppError(404, 'PROJECT_NOT_FOUND', 'Không tìm thấy dự án cần cập nhật.');
    }
    return data;
  }

  async remove(id: string) {
    const { error } = await supabaseAdmin.from('portfolio_projects').delete().eq('id', id);
    if (error) {
      throw new AppError(400, 'PROJECT_DELETE_FAILED', error.message);
    }
  }
}

const repo = new ProjectsRepository();

export const publicProjectsRouter = Router();

publicProjectsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const filters = {
      serviceCategoryId:
        typeof req.query.serviceCategoryId === 'string' ? req.query.serviceCategoryId : undefined,
      serviceSlug: typeof req.query.serviceSlug === 'string' ? req.query.serviceSlug : undefined,
      materialCategory:
        typeof req.query.materialCategory === 'string' ? req.query.materialCategory : undefined,
      style: typeof req.query.style === 'string' ? req.query.style : undefined,
      beforeAfterOnly: req.query.beforeAfterOnly === 'true',
    };
    const cacheKey = `projects:${JSON.stringify(filters)}`;
    const cached = catalogCache.get(cacheKey);
    if (cached) {
      setPublicCacheHeaders(res);
      sendSuccess(res, cached);
      return;
    }
    const projects = await repo.listPublic(filters);
    catalogCache.set(cacheKey, projects, 60_000);
    setPublicCacheHeaders(res);
    sendSuccess(res, projects);
  })
);

publicProjectsRouter.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const project = await repo.findBySlugPublic(String(req.params.slug));
    sendSuccess(res, project);
  })
);

export const adminProjectsRouter = Router();
adminProjectsRouter.use(requireAdmin);

adminProjectsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const projects = await repo.listAdmin();
    sendSuccess(res, projects);
  })
);

adminProjectsRouter.post(
  '/',
  validateBody(createProjectSchema),
  asyncHandler(async (req, res) => {
    const body = req.body as CreateProjectDto;
    const slug = body.slug && body.slug.trim() ? slugifyVi(body.slug) : slugifyVi(body.title_vi);
    const created = await repo.create({ ...body, slug });
    invalidateCatalogCache();
    sendSuccess(res, created, 201);
  })
);

adminProjectsRouter.patch(
  '/:id',
  validateUuidParam('id'),
  validateBody(updateProjectSchema),
  asyncHandler(async (req, res) => {
    const body = req.body as UpdateProjectDto;
    const payload = {
      ...body,
      ...(body.slug ? { slug: slugifyVi(body.slug) } : {}),
    };
    const updated = await repo.update(String(req.params.id), payload);
    invalidateCatalogCache();
    sendSuccess(res, updated);
  })
);

adminProjectsRouter.delete(
  '/:id',
  validateUuidParam('id'),
  asyncHandler(async (req, res) => {
    await repo.remove(String(req.params.id));
    invalidateCatalogCache();
    sendSuccess(res, { deleted: true, id: String(req.params.id) });
  })
);
