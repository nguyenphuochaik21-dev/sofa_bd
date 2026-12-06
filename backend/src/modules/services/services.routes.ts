import { Router } from 'express';
import { requireAdmin } from '../../middlewares/authMiddleware.js';
import { validateBody } from '../../middlewares/validateMiddleware.js';
import { asyncHandler, sendSuccess } from '../../types/http.js';
import { slugifyVi } from '../../utils/slugifyVi.js';
import {
  createServiceSchema,
  updateServiceSchema,
  type CreateServiceDto,
  type UpdateServiceDto,
} from './services.dto.js';
import { ServicesRepository } from './services.repository.js';

const repo = new ServicesRepository();

export const publicServicesRouter = Router();

publicServicesRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const services = await repo.listPublic();
    sendSuccess(res, services);
  })
);

publicServicesRouter.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const detail = await repo.findBySlugPublic(String(req.params.slug));
    sendSuccess(res, detail);
  })
);

export const adminServicesRouter = Router();
adminServicesRouter.use(requireAdmin);

adminServicesRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const services = await repo.listAllAdmin();
    sendSuccess(res, services);
  })
);

adminServicesRouter.post(
  '/',
  validateBody(createServiceSchema),
  asyncHandler(async (req, res) => {
    const body = req.body as CreateServiceDto;
    const slug = body.slug && body.slug.trim() ? slugifyVi(body.slug) : slugifyVi(body.title_vi);
    const created = await repo.create({ ...body, slug });
    sendSuccess(res, created, 201);
  })
);

adminServicesRouter.patch(
  '/:id',
  validateBody(updateServiceSchema),
  asyncHandler(async (req, res) => {
    const body = req.body as UpdateServiceDto;
    const payload = {
      ...body,
      ...(body.slug ? { slug: slugifyVi(body.slug) } : {}),
    };
    const updated = await repo.update(String(req.params.id), payload);
    sendSuccess(res, updated);
  })
);

adminServicesRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await repo.remove(String(req.params.id));
    sendSuccess(res, { deleted: true, id: String(req.params.id) });
  })
);
