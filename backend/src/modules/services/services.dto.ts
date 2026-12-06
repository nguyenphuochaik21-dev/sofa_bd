import { z } from 'zod';

export const model3dPresetEnum = z.enum(['sofa', 'executive_chair', 'car_seat', 'office_chair']);

export const pricingTierSchema = z.object({
  tier: z.string().min(2, 'Tên gói giá không được để trống.'),
  range: z.string().min(2, 'Khoảng giá không được để trống.'),
  warranty: z.string().default('36 tháng'),
});

export const createServiceSchema = z.object({
  slug: z.string().min(2).max(120).optional(),
  title_vi: z.string().min(3, 'Tên dịch vụ cần ít nhất 3 ký tự.').max(180),
  subtitle_vi: z.string().max(260).default(''),
  summary_vi: z.string().max(500).default(''),
  description_vi: z.string().default(''),
  highlights: z.array(z.string().min(2)).default([]),
  pricing_tiers: z.array(pricingTierSchema).default([]),
  price_from_vnd: z.coerce.number().int().min(0).default(0),
  price_note_vi: z
    .string()
    .default('Giá gốc trực tiếp tại xưởng — Mang mẫu tư vấn tận nơi miễn phí'),
  warranty_months: z.coerce.number().int().min(0).max(120).default(36),
  turnaround_days: z.string().default('2 – 4 ngày'),
  cover_image_url: z.string().default(''),
  gallery_urls: z.array(z.string()).default([]),
  model_3d_preset: model3dPresetEnum.default('sofa'),
  display_order: z.coerce.number().int().default(0),
  is_active: z.boolean().default(true),
});

export const updateServiceSchema = createServiceSchema.partial();

export type CreateServiceDto = z.infer<typeof createServiceSchema>;
export type UpdateServiceDto = z.infer<typeof updateServiceSchema>;
