import { z } from 'zod';

export const quoteStatusEnum = z.enum([
  'new',
  'contacted',
  'quoted',
  'in_progress',
  'completed',
  'cancelled',
]);

export const quoteSourceEnum = z.enum(['website_form', '3d_customizer', 'quick_callback']);

const optionalUuid = z
  .string()
  .trim()
  .transform((val) => (val === '' ? null : val))
  .nullable()
  .optional()
  .refine((val) => !val || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val), {
    message: 'Mã tham chiếu không đúng định dạng UUID.',
  });

export const createQuoteSchema = z.object({
  customer_name: z
    .string({ required_error: 'Vui lòng nhập họ tên quý khách.' })
    .trim()
    .min(2, 'Họ tên cần ít nhất 2 ký tự.')
    .max(120, 'Họ tên tối đa 120 ký tự.'),
  phone: z
    .string({ required_error: 'Vui lòng nhập số điện thoại liên hệ.' })
    .trim()
    .regex(/^[0-9+.\-\s]{8,20}$/, 'Số điện thoại không hợp lệ (cần từ 8 đến 15 chữ số).'),
  zalo_phone: z.string().trim().max(25).optional().default(''),
  address_area: z.string().trim().max(240).optional().default(''),
  service_category_id: optionalUuid,
  service_type_label: z.string().trim().max(180).optional().default(''),
  preferred_material_id: optionalUuid,
  preferred_color_hex: z.string().trim().max(20).optional().default(''),
  preferred_style: z.string().trim().max(80).optional().default(''),
  customer_notes: z.string().trim().max(2000).optional().default(''),
  customizer_snapshot: z
    .preprocess((val) => {
      if (!val || val === '') return null;
      if (typeof val === 'string') {
        try {
          return JSON.parse(val);
        } catch {
          return null;
        }
      }
      return val;
    }, z.record(z.unknown()).nullable())
    .optional()
    .default(null),
  source: quoteSourceEnum.optional().default('website_form'),
  website_url: z.string().max(200).optional().default(''),
});

export const updateQuoteAdminSchema = z.object({
  status: quoteStatusEnum.optional(),
  estimated_quote_vnd: z.coerce.number().int().min(0).nullable().optional(),
  admin_notes: z.string().max(4000).optional(),
  address_area: z.string().max(240).optional(),
  zalo_phone: z.string().max(25).optional(),
});

export type CreateQuoteDto = z.infer<typeof createQuoteSchema>;
export type UpdateQuoteAdminDto = z.infer<typeof updateQuoteAdminSchema>;
