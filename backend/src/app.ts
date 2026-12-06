import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { corsOptions } from './config/cors.js';
import { globalErrorHandler, notFoundHandler } from './middlewares/errorMiddleware.js';
import { publicApiLimiter } from './middlewares/rateLimitMiddleware.js';
import { adminAccountsRouter } from './modules/accounts/accounts.routes.js';
import { publicCatalogRouter } from './modules/catalog/catalog.routes.js';
import { adminDashboardRouter } from './modules/dashboard/dashboard.routes.js';
import { healthRouter } from './modules/health/health.routes.js';
import {
  adminMaterialsRouter,
  publicMaterialsRouter,
} from './modules/materials/materials.routes.js';
import {
  adminProjectsRouter,
  publicProjectsRouter,
} from './modules/projects/projects.routes.js';
import { adminQuotesRouter, publicQuotesRouter } from './modules/quotes/quotes.routes.js';
import {
  adminServicesRouter,
  publicServicesRouter,
} from './modules/services/services.routes.js';
import {
  adminSettingsRouter,
  publicSettingsRouter,
} from './modules/settings/settings.module.js';
import { adminUploadsRouter } from './modules/uploads/uploads.routes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      frameguard: { action: 'deny' },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    })
  );
  app.use(cors(corsOptions));
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use('/api/v1', publicApiLimiter);

  // Public Customer Portal Endpoints
  app.use('/api/v1/health', healthRouter);
  app.use('/api/v1/catalog', publicCatalogRouter);
  app.use('/api/v1/settings', publicSettingsRouter);
  app.use('/api/v1/services', publicServicesRouter);
  app.use('/api/v1/materials', publicMaterialsRouter);
  app.use('/api/v1/projects', publicProjectsRouter);
  app.use('/api/v1/quotes', publicQuotesRouter);

  // Protected Admin Management Endpoints (Verified via ES256 JWKS + admin_profiles)
  app.use('/api/v1/admin/dashboard', adminDashboardRouter);
  app.use('/api/v1/admin/accounts', adminAccountsRouter);
  app.use('/api/v1/admin/settings', adminSettingsRouter);
  app.use('/api/v1/admin/services', adminServicesRouter);
  app.use('/api/v1/admin/materials', adminMaterialsRouter);
  app.use('/api/v1/admin/projects', adminProjectsRouter);
  app.use('/api/v1/admin/quotes', adminQuotesRouter);
  app.use('/api/v1/admin/uploads', adminUploadsRouter);

  app.use(notFoundHandler);
  app.use(globalErrorHandler);

  return app;
}

export const app = createApp();
