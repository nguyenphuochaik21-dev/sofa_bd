import type { RequestHandler } from 'express';
import type { ZodTypeAny } from 'zod';
import { AppError } from '../types/http.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function validateBody(schema: ZodTypeAny): RequestHandler {
  return (req, _res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      next(err);
    }
  };
}

export function validateQuery(schema: ZodTypeAny): RequestHandler {
  return (req, _res, next) => {
    try {
      req.query = schema.parse(req.query);
      next();
    } catch (err) {
      next(err);
    }
  };
}

export function validateUuidParam(paramName = 'id'): RequestHandler {
  return (req, _res, next) => {
    const raw = String(req.params[paramName] ?? '').trim();
    if (!UUID_REGEX.test(raw)) {
      next(new AppError(400, 'INVALID_ID', 'Mã định danh bản ghi không hợp lệ.'));
      return;
    }
    next();
  };
}
