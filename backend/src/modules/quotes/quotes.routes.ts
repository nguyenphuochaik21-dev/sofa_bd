import crypto from 'node:crypto';
import { Router } from 'express';
import {
  BUCKETS,
  createSignedQuotePhotoUrls,
  evictSignedQuotePhotoUrls,
  hydrateBatchQuoteSignedUrls,
  supabaseAdmin,
} from '../../config/supabase.js';
import { requireAdmin } from '../../middlewares/authMiddleware.js';
import { quoteSubmissionLimiter } from '../../middlewares/rateLimitMiddleware.js';
import { detectSafeExtension, uploadQuotePhotos } from '../../middlewares/uploadMiddleware.js';
import { validateBody, validateUuidParam } from '../../middlewares/validateMiddleware.js';
import { AppError, asyncHandler, sendSuccess } from '../../types/http.js';
import {
  createQuoteSchema,
  updateQuoteAdminSchema,
  type CreateQuoteDto,
  type UpdateQuoteAdminDto,
} from './quotes.dto.js';

const QUOTE_RELATIONS_SELECT = `
  *,
  service_category:service_categories(id, slug, title_vi),
  preferred_material:materials(id, code, name_vi, category, color_name_vi, color_hex)
`;

async function uploadCustomerChairPhotos(files: Express.Multer.File[]): Promise<string[]> {
  if (!files || files.length === 0) return [];
  const monthPrefix = new Date().toISOString().slice(0, 7); // YYYY-MM
  const batchId = crypto.randomUUID();
  const uploadedPaths: string[] = [];

  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    const { ext, contentType } = detectSafeExtension(file.buffer, file.originalname);
    const storagePath = `leads/${monthPrefix}/${batchId}-${i + 1}.${ext}`;

    const { error } = await supabaseAdmin.storage
      .from(BUCKETS.QUOTE_UPLOADS)
      .upload(storagePath, file.buffer, {
        contentType,
        upsert: false,
      });

    if (error) {
      throw new AppError(
        500,
        'QUOTE_PHOTO_UPLOAD_FAILED',
        `Không thể lưu ảnh ghế khách gửi: ${error.message}`
      );
    }
    uploadedPaths.push(storagePath);
  }

  return uploadedPaths;
}

async function hydrateSignedUrls<T extends { photo_paths?: string[] | null }>(row: T) {
  const paths = Array.isArray(row.photo_paths) ? row.photo_paths : [];
  const signedUrls = await createSignedQuotePhotoUrls(paths);
  return {
    ...row,
    photo_signed_urls: signedUrls,
  };
}

export const publicQuotesRouter = Router();

publicQuotesRouter.post(
  '/',
  quoteSubmissionLimiter,
  uploadQuotePhotos,
  asyncHandler(async (req, res) => {
    const parsed = createQuoteSchema.parse(req.body) as CreateQuoteDto;

    // Silent anti-spam honeypot trap: drop automated bot submissions without DB/Storage writes
    if (parsed.website_url && parsed.website_url.trim().length > 0) {
      sendSuccess(
        res,
        {
          id: crypto.randomUUID(),
          lead_code: `BG-${new Date().getFullYear()}-0000`,
          customer_name: parsed.customer_name,
          phone: parsed.phone,
          status: 'new',
          uploaded_photos_count: 0,
          created_at: new Date().toISOString(),
        },
        201
      );
      return;
    }

    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    const photoPaths = await uploadCustomerChairPhotos(files);

    const { data, error } = await supabaseAdmin
      .from('quote_requests')
      .insert({
        customer_name: parsed.customer_name,
        phone: parsed.phone,
        zalo_phone: parsed.zalo_phone || parsed.phone,
        address_area: parsed.address_area,
        service_category_id: parsed.service_category_id ?? null,
        service_type_label: parsed.service_type_label,
        preferred_material_id: parsed.preferred_material_id ?? null,
        preferred_color_hex: parsed.preferred_color_hex,
        preferred_style: parsed.preferred_style,
        customer_notes: parsed.customer_notes,
        photo_paths: photoPaths,
        customizer_snapshot: parsed.customizer_snapshot,
        source: parsed.source,
        status: 'new',
      })
      .select('id, lead_code, customer_name, phone, status, created_at, photo_paths')
      .single();

    if (error || !data) {
      throw new AppError(
        500,
        'QUOTE_CREATE_FAILED',
        `Không thể ghi nhận yêu cầu báo giá: ${error?.message ?? 'Lỗi không xác định'}`
      );
    }

    sendSuccess(
      res,
      {
        id: data.id,
        lead_code: data.lead_code,
        customer_name: data.customer_name,
        phone: data.phone,
        status: data.status,
        uploaded_photos_count: data.photo_paths?.length ?? 0,
        created_at: data.created_at,
      },
      201
    );
  })
);

export const adminQuotesRouter = Router();
adminQuotesRouter.use(requireAdmin);

adminQuotesRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : undefined;
    const page = Math.max(1, Number.parseInt(String(req.query.page ?? '1'), 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(String(req.query.limit ?? '20'), 10) || 20));
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabaseAdmin
      .from('quote_requests')
      .select(QUOTE_RELATIONS_SELECT, { count: 'exact' })
      .order('created_at', { ascending: false });

    if (status && status !== 'all') {
      query = query.eq('status', status);
    }
    if (search) {
      // Strip PostgREST wildcard and logical delimiter characters (%, _, ,, (, ))
      const escaped = search.replace(/[%_,()]/g, ' ').trim().slice(0, 80);
      if (escaped.length > 0) {
        query = query.or(
          `customer_name.ilike.%${escaped}%,phone.ilike.%${escaped}%,lead_code.ilike.%${escaped}%,address_area.ilike.%${escaped}%`
        );
      }
    }

    const { data, count, error } = await query.range(from, to);
    if (error) {
      throw new AppError(500, 'ADMIN_QUOTES_FETCH_FAILED', error.message);
    }

    const hydrated = await hydrateBatchQuoteSignedUrls(data ?? []);
    const total = count ?? hydrated.length;
    sendSuccess(res, hydrated, 200, {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  })
);

adminQuotesRouter.get(
  '/:id',
  validateUuidParam('id'),
  asyncHandler(async (req, res) => {
    const { data, error } = await supabaseAdmin
      .from('quote_requests')
      .select(QUOTE_RELATIONS_SELECT)
      .eq('id', String(req.params.id))
      .maybeSingle();

    if (error) {
      throw new AppError(500, 'ADMIN_QUOTE_FETCH_FAILED', error.message);
    }
    if (!data) {
      throw new AppError(404, 'QUOTE_NOT_FOUND', 'Không tìm thấy hồ sơ yêu cầu báo giá.');
    }

    const hydrated = await hydrateSignedUrls(data);
    sendSuccess(res, hydrated);
  })
);

adminQuotesRouter.patch(
  '/:id',
  validateUuidParam('id'),
  validateBody(updateQuoteAdminSchema),
  asyncHandler(async (req, res) => {
    const body = req.body as UpdateQuoteAdminDto;
    const { data, error } = await supabaseAdmin
      .from('quote_requests')
      .update({
        ...body,
        handled_by: req.admin?.id ?? null,
      })
      .eq('id', String(req.params.id))
      .select(QUOTE_RELATIONS_SELECT)
      .maybeSingle();

    if (error) {
      throw new AppError(400, 'QUOTE_UPDATE_FAILED', error.message);
    }
    if (!data) {
      throw new AppError(404, 'QUOTE_NOT_FOUND', 'Không tìm thấy yêu cầu báo giá cần cập nhật.');
    }

    const hydrated = await hydrateSignedUrls(data);
    sendSuccess(res, hydrated);
  })
);

adminQuotesRouter.delete(
  '/:id',
  validateUuidParam('id'),
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const { data: existing } = await supabaseAdmin
      .from('quote_requests')
      .select('photo_paths')
      .eq('id', id)
      .maybeSingle();

    const { error } = await supabaseAdmin.from('quote_requests').delete().eq('id', id);
    if (error) {
      throw new AppError(400, 'QUOTE_DELETE_FAILED', error.message);
    }

    if (existing?.photo_paths && existing.photo_paths.length > 0) {
      evictSignedQuotePhotoUrls(existing.photo_paths);
      await supabaseAdmin.storage.from(BUCKETS.QUOTE_UPLOADS).remove(existing.photo_paths);
    }

    sendSuccess(res, { deleted: true, id });
  })
);
