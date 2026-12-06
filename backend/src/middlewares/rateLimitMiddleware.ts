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
