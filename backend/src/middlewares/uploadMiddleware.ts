import multer from 'multer';
import { AppError } from '../types/http.js';

const IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ADMIN_MEDIA_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'model/gltf-binary',
  'application/octet-stream',
]);

export const uploadQuotePhotos = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 8 * 1024 * 1024, // 8 MB per customer chair photo
    files: 5,
  },
  fileFilter(_req, file, cb) {
    if (!IMAGE_MIMES.has(file.mimetype)) {
      cb(
        new AppError(
          400,
          'INVALID_IMAGE_TYPE',
          'Chỉ hỗ trợ tải lên ảnh định dạng JPG, PNG hoặc WebP.'
        )
      );
      return;
    }
    cb(null, true);
  },
}).array('photos', 5);

export const uploadAdminMedia = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB for high-res studio photography or .glb model
    files: 1,
  },
  fileFilter(_req, file, cb) {
    if (!ADMIN_MEDIA_MIMES.has(file.mimetype)) {
      cb(
        new AppError(
          400,
          'INVALID_MEDIA_TYPE',
          'Định dạng tệp không được hỗ trợ (chỉ nhận JPG, PNG, WebP, AVIF hoặc mô hình 3D .glb).'
        )
      );
      return;
    }
    cb(null, true);
  },
}).single('file');

/**
 * Inspects file magic bytes to prevent disguised executable/HTML uploads.
 */
export function detectSafeExtension(buffer: Buffer, originalName: string): {
  ext: string;
  contentType: string;
} {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: 'jpg', contentType: 'image/jpeg' };
  }
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { ext: 'png', contentType: 'image/png' };
  }
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', contentType: 'image/webp' };
  }
  // glTF 2.0 binary (.glb) magic header 'glTF' (0x67 0x6C 0x54 0x46)
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'glTF' &&
    originalName.toLowerCase().endsWith('.glb')
  ) {
    return { ext: 'glb', contentType: 'model/gltf-binary' };
  }

  throw new AppError(
    400,
    'INVALID_FILE_SIGNATURE',
    'Nội dung tệp tải lên không khớp chuẩn định dạng ảnh (JPG/PNG/WebP) hoặc mô hình 3D (.glb).'
  );
}
