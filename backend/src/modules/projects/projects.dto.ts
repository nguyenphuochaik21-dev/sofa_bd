import { z } from 'zod';

export const projectStyleEnum = z.enum([
  'modern_minimalist',
  'luxury_executive',
  'neoclassical',
  'automotive_bespoke',
]);

export const createProjectSchema = z.object({
  slug: z.string().min(2).max(140).optional(),
  title_vi: z.string().min(3, 'Tên dự án cần ít nhất 3 ký tự.').max(220),
  client_area_vi: z.string().min(2).max(180).default('Bình Dương'),
  service_category_id: z.string().uuid().nullable().optional(),
  material_id: z.string().uuid().nullable().optional(),
  style: projectStyleEnum.default('modern_minimalist'),
  summary_vi: z.string().default(''),
  craftsman_notes_vi: z.string().default(''),
  restoration_work: z.array(z.string().min(2)).default([]),
  before_image_url: z.string().default(''),
  after_image_url: z.string().default(''),
  gallery_urls: z.array(z.string()).default([]),
  duration_days: z.coerce.number().int().min(1).max(60).default(3),
  is_before_after_featured: z.boolean().default(false),
  is_featured: z.boolean().default(true),
  enable_3d_preview: z.boolean().default(true),
  model_3d_config: z.record(z.unknown()).default({}),
  completed_at: z.string().optional(),
  display_order: z.coerce.number().int().default(0),
  is_published: z.boolean().default(true),
});

export const updateProjectSchema = createProjectSchema.partial();

export type CreateProjectDto = z.infer<typeof createProjectSchema>;
export type UpdateProjectDto = z.infer<typeof updateProjectSchema>;
