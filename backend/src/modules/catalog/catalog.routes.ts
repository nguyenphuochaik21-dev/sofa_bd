import { Router } from 'express';
import { asyncHandler, sendSuccess } from '../../types/http.js';
import { catalogCache, setPublicCacheHeaders } from '../../utils/cache.js';
import { MaterialsRepository } from '../materials/materials.routes.js';
import { ProjectsRepository } from '../projects/projects.routes.js';
import { ServicesRepository } from '../services/services.repository.js';
import { SettingsRepository } from '../settings/settings.module.js';

const settingsRepo = new SettingsRepository();
const servicesRepo = new ServicesRepository();
const materialsRepo = new MaterialsRepository();
const projectsRepo = new ProjectsRepository();

export const publicCatalogRouter = Router();

/**
 * GET /api/v1/catalog
 * Unified single-roundtrip bootstrap endpoint for CustomerHomePage,
 * backed by a 60s in-memory SWR cache (instantly invalidated on Admin edits).
 */
publicCatalogRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const cacheKey = 'catalog:bootstrap';
    const cached = catalogCache.get(cacheKey);
    if (cached) {
      setPublicCacheHeaders(res);
      sendSuccess(res, cached);
      return;
    }

    const [settings, services, materials, projects] = await Promise.all([
      settingsRepo.getSingleton(),
      servicesRepo.listPublic(),
      materialsRepo.listPublic({}),
      projectsRepo.listPublic({}),
    ]);

    const payload = { settings, services, materials, projects };
    catalogCache.set(cacheKey, payload, 60_000);
    setPublicCacheHeaders(res);
    sendSuccess(res, payload);
  })
);
