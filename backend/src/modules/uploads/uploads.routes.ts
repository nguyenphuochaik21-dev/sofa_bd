import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { BUCKETS, supabaseAdmin } from '../../config/supabase.js';
import { requireAdmin } from '../../middlewares/authMiddleware.js';
import { adminUploadLimiter } from '../../middlewares/rateLimitMiddleware.js';
import { detectSafeExtension, uploadAdminMedia } from '../../middlewares/uploadMiddleware.js';
import { AppError, asyncHandler, sendSuccess } from '../../types/http.js';

const allowedFolders = z
  .enum(['services', 'projects', 'materials', 'models', 'hero'])
  .default('projects');

export const adminUploadsRouter = Router();
adminUploadsRouter.use(requireAdmin);

adminUploadsRouter.post(
  '/',
  adminUploadLimiter,
  uploadAdminMedia,
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new AppError(400, 'MISSING_FILE', 'Vui lòng chọn tệp ảnh hoặc mô hình 3D để tải lên.');
    }

    const folder = allowedFolders.parse(req.body?.folder);
    const { ext, contentType } = detectSafeExtension(req.file.buffer, req.file.originalname);
    const datePrefix = new Date().toISOString().slice(0, 10);
    const storagePath = `${folder}/${datePrefix}-${crypto.randomUUID()}.${ext}`;

    const { error } = await supabaseAdmin.storage
      .from(BUCKETS.SITE_MEDIA)
      .upload(storagePath, req.file.buffer, {
        contentType,
        upsert: false,
      });

    if (error) {
      throw new AppError(500, 'ADMIN_MEDIA_UPLOAD_FAILED', `Tải tệp thất bại: ${error.message}`);
    }

    const { data: pub } = supabaseAdmin.storage.from(BUCKETS.SITE_MEDIA).getPublicUrl(storagePath);

    sendSuccess(
      res,
      {
        path: storagePath,
        publicUrl: pub.publicUrl,
        contentType,
        size: req.file.size,
      },
      201
    );
  })
);
