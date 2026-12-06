import { z } from 'zod';

export const materialCategoryEnum = z.enum([
  'cowhide_leather',
  'microfiber_leather',
  'luxury_fabric',
  'velvet',
]);

export const priceTierEnum = z.enum(['standard', 'premium', 'bespoke']);

export const swatchItemSchema = z.object({
  name_vi: z.string().min(1),
  hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Mã màu HEX cần đúng định dạng #RRGGBB.'),
  code: z.string().default(''),
});

export const pbrConfigSchema = z
  .object({
    textureType: z.enum(['cowhide', 'microfiber', 'velvet', 'woven']).default('cowhide'),
    roughness: z.coerce.number().min(0).max(1).default(0.45),
    metalness: z.coerce.number().min(0).max(1).default(0.02),
    normalScale: z.coerce.number().min(0).max(3).default(1.0),
    clearcoat: z.coerce.number().min(0).max(1).default(0.15),
    clearcoatRoughness: z.coerce.number().min(0).max(1).default(0.4),
    sheen: z.coerce.number().min(0).max(1).default(0.15),
    sheenRoughness: z.coerce.number().min(0).max(1).default(0.5),
    grainScale: z.coerce.number().min(1).max(40).default(8),
    normalMapUrl: z.string().optional(),
    roughnessMapUrl: z.string().optional(),
    albedoMapUrl: z.string().optional(),
  })
  .default({});

export const createMaterialSchema = z.object({
  code: z.string().min(2, 'Mã chất liệu tối thiểu 2 ký tự.').max(60),
  name_vi: z.string().min(3, 'Tên chất liệu tối thiểu 3 ký tự.').max(180),
  category: materialCategoryEnum,
  origin_vi: z.string().default('Nhập khẩu Ý'),
  description_vi: z.string().default(''),
  color_name_vi: z.string().min(2),
  color_hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Mã màu HEX cần đúng định dạng #RRGGBB.'),
  swatch_image_url: z.string().default(''),
  pbr_config: pbrConfigSchema,
  swatches_json: z.array(swatchItemSchema).default([]),
  specs_json: z.record(z.string()).default({}),
  warranty_months: z.coerce.number().int().min(0).max(120).default(36),
  price_tier: priceTierEnum.default('premium'),
  in_stock: z.boolean().default(true),
  is_featured: z.boolean().default(true),
  display_order: z.coerce.number().int().default(0),
});

export const updateMaterialSchema = createMaterialSchema.partial();

export type CreateMaterialDto = z.infer<typeof createMaterialSchema>;
export type UpdateMaterialDto = z.infer<typeof updateMaterialSchema>;
