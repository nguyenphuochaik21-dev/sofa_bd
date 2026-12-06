import { app } from '../backend/dist/app.js';

/**
 * Vercel Serverless Function Adapter for Express REST API (/api/v1/*)
 */
export default function handler(req, res) {
  if (req.url && !req.url.startsWith('/api')) {
    req.url = `/api${req.url.startsWith('/') ? '' : '/'}${req.url}`;
  }
  return app(req, res);
}
