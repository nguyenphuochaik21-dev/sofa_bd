import type { CorsOptionsDelegate } from 'cors';
import type { Request } from 'express';
import { env } from './env.js';

const staticAllowedOrigins = new Set(
  [
    env.FRONTEND_URL,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '',
    process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : '',
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
    'http://127.0.0.1:4173',
  ]
    .filter(Boolean)
    .map((url) => url.replace(/\/$/, ''))
);

export const corsOptions: CorsOptionsDelegate<Request> = (req, callback) => {
  const origin = req.header('Origin')?.replace(/\/$/, '');

  if (!origin) {
    callback(null, { origin: true, credentials: true });
    return;
  }

  const forwardedProto = req.header('x-forwarded-proto')?.split(',')[0]?.trim() || req.protocol;
  const forwardedHost = req.header('x-forwarded-host')?.split(',')[0]?.trim() || req.get('host');
  const sameHostOrigin = forwardedHost ? `${forwardedProto}://${forwardedHost}` : '';

  const isProjectVercelPreview =
    Boolean(process.env.VERCEL) &&
    /^https:\/\/sofa[-_]?bd[a-z0-9-]*\.vercel\.app$/i.test(origin);

  const isAllowed =
    origin === sameHostOrigin ||
    staticAllowedOrigins.has(origin) ||
    /^http:\/\/(localhost|127\.0\.0\.1):\d+$/i.test(origin) ||
    isProjectVercelPreview;

  if (isAllowed) {
    callback(null, {
      origin: true,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    });
    return;
  }

  callback(new Error(`Origin ${origin} không được phép bởi chính sách CORS.`));
};
