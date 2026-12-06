import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

const skipInTest = () => env.NODE_ENV === 'test';

export const publicApiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 180,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: skipInTest,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Bạn thao tác quá nhanh, vui lòng đợi ít giây rồi thử lại.',
    },
  },
});

export const quoteSubmissionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: skipInTest,
  message: {
    success: false,
    error: {
      code: 'QUOTE_RATE_LIMITED',
      message:
        'Hệ thống đã nhận nhiều yêu cầu liên tiếp từ thiết bị này. Cần tư vấn gấp, vui lòng gọi/Zalo 0985.648.122.',
    },
  },
});

export const adminSensitiveLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 12,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: skipInTest,
  message: {
    success: false,
    error: {
      code: 'ADMIN_RATE_LIMITED',
      message:
        'Quá nhiều yêu cầu bảo mật liên tiếp. Vui lòng đợi vài phút trước khi thử lại.',
    },
  },
});

export const adminUploadLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 40,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: skipInTest,
  message: {
    success: false,
    error: {
      code: 'UPLOAD_RATE_LIMITED',
      message: 'Tốc độ tải tệp vượt quá giới hạn bảo vệ. Vui lòng đợi ít phút.',
    },
  },
});
