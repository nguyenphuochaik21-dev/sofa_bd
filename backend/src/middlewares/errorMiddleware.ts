import type { ErrorRequestHandler, RequestHandler } from 'express';
import multer from 'multer';
import { ZodError } from 'zod';
import { AppError } from '../types/http.js';

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(
    new AppError(
      404,
      'ROUTE_NOT_FOUND',
      `Không tìm thấy đường dẫn API: ${req.method} ${req.originalUrl}`
    )
  );
};

export const globalErrorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
    return;
  }

  if (err instanceof ZodError) {
    const fieldErrors = err.flatten().fieldErrors;
    const firstMessage =
      err.issues[0]?.message || 'Dữ liệu gửi lên chưa đúng định dạng yêu cầu.';
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: firstMessage,
        details: fieldErrors,
      },
    });
    return;
  }

  if (err instanceof multer.MulterError) {
    let message = 'Tệp tải lên không hợp lệ.';
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Dung lượng tệp vượt quá giới hạn cho phép (tối đa 8MB mỗi ảnh khách gửi, 15MB cho quản trị).';
    } else if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
      message = 'Số lượng ảnh tải lên vượt quá giới hạn cho phép (tối đa 5 ảnh).';
    }
    res.status(400).json({
      success: false,
      error: {
        code: 'UPLOAD_LIMIT_EXCEEDED',
        message,
      },
    });
    return;
  }

  console.error('[UNHANDLED_ERROR]', err);
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Hệ thống đang xử lý gián đoạn tạm thời. Vui lòng thử lại hoặc gọi trực tiếp 0985.648.122.',
    },
  });
};
