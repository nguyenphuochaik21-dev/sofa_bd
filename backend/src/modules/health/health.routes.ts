import { Router } from 'express';
import { supabaseAdmin } from '../../config/supabase.js';
import { asyncHandler, sendSuccess } from '../../types/http.js';

export const healthRouter = Router();

healthRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const { error } = await supabaseAdmin.from('site_settings').select('id').limit(1);
    sendSuccess(res, {
      service: 'boc-ghe-sofa-binh-duong-api',
      status: error ? 'degraded' : 'ok',
      database: error ? 'unreachable' : 'connected',
      timestamp: new Date().toISOString(),
    });
  })
);
