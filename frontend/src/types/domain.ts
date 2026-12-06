export type Model3dPreset = 'sofa' | 'executive_chair' | 'car_seat' | 'office_chair';

export type MaterialCategory =
  | 'cowhide_leather'
  | 'microfiber_leather'
  | 'velvet'
  | 'luxury_fabric';

export type ProjectStyle =
  | 'modern_minimalist'
  | 'luxury_executive'
  | 'neoclassical'
  | 'automotive_bespoke';

export type QuoteStatus =
  | 'new'
  | 'contacted'
  | 'quoted'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface HotlineItem {
  number: string;
  display: string;
  zalo: boolean;
  label: string;
}

export interface HeroStatItem {
  value: string;
  label: string;
}

export interface HeroContent {
  eyebrow: string;
  headline: string;
  subheadline: string;
  primary_cta: string;
  secondary_cta: string;
  hero_image_url: string;
  stats: HeroStatItem[];
}

export interface WarrantyBadge {
  title: string;
  description: string;
}

export interface WorkflowStep {
  step: string;
  title: string;
  description: string;
}

export interface SiteSettings {
  id: number;
  brand_name: string;
  owner_name: string;
  owner_title: string;
  hotlines: HotlineItem[];
  workshop_address: string;
  service_areas: string[];
  working_hours: string;
  hero_content: HeroContent;
  craftsman_bio: string;
  warranty_badges: WarrantyBadge[];
  workflow_steps: WorkflowStep[];
  seo_meta: {
    title?: string;
    description?: string;
  };
}

export interface PricingTier {
  tier: string;
  range: string;
  warranty: string;
}

export interface ServiceCategory {
  id: string;
  slug: string;
  title_vi: string;
  subtitle_vi: string;
  summary_vi: string;
  description_vi: string;
  highlights: string[];
  pricing_tiers: PricingTier[];
  price_from_vnd: number;
  price_note_vi: string;
  warranty_months: number;
  turnaround_days: string;
  cover_image_url: string;
  gallery_urls: string[];
  model_3d_preset: Model3dPreset;
  display_order: number;
  is_active: boolean;
  related_projects?: PortfolioProject[];
}

export interface PbrConfig {
  textureType: 'cowhide' | 'microfiber' | 'velvet' | 'woven';
  roughness: number;
  metalness: number;
  normalScale: number;
  clearcoat: number;
  clearcoatRoughness: number;
  sheen: number;
  sheenRoughness: number;
  grainScale: number;
  normalMapUrl?: string;
  roughnessMapUrl?: string;
  albedoMapUrl?: string;
}

export interface SwatchOption {
  name_vi: string;
  hex: string;
  code: string;
}

export interface MaterialItem {
  id: string;
  code: string;
  name_vi: string;
  category: MaterialCategory;
  origin_vi: string;
  description_vi: string;
  color_name_vi: string;
  color_hex: string;
  swatch_image_url: string;
  pbr_config: PbrConfig;
  swatches_json: SwatchOption[];
  specs_json: Record<string, string>;
  warranty_months: number;
  price_tier: 'standard' | 'premium' | 'bespoke';
  in_stock: boolean;
  is_featured: boolean;
  display_order: number;
}

export interface PortfolioProject {
  id: string;
  slug: string;
  title_vi: string;
  client_area_vi: string;
  service_category_id: string | null;
  material_id: string | null;
  style: ProjectStyle;
  summary_vi: string;
  craftsman_notes_vi: string;
  restoration_work: string[];
  before_image_url: string;
  after_image_url: string;
  gallery_urls: string[];
  duration_days: number;
  is_before_after_featured: boolean;
  is_featured: boolean;
  enable_3d_preview: boolean;
  model_3d_config: {
    preset?: Model3dPreset;
    defaultMaterialCode?: string;
    defaultColorHex?: string;
    glbUrl?: string;
  };
  completed_at: string;
  display_order: number;
  is_published: boolean;
  service_category?: {
    id: string;
    slug: string;
    title_vi: string;
    model_3d_preset: Model3dPreset;
  } | null;
  material?: {
    id: string;
    code: string;
    name_vi: string;
    category: MaterialCategory;
    color_name_vi: string;
    color_hex: string;
    origin_vi: string;
  } | null;
}

export interface CustomizerSelection {
  preset: Model3dPreset;
  presetLabelVi: string;
  materialId?: string;
  materialCode: string;
  materialNameVi: string;
  colorNameVi: string;
  colorHex: string;
  stitchingContrast: boolean;
}

export interface QuoteCreatedResult {
  id: string;
  lead_code: string;
  customer_name: string;
  phone: string;
  status: QuoteStatus;
  uploaded_photos_count: number;
  created_at: string;
}

export interface AdminQuoteItem {
  id: string;
  lead_code: string;
  customer_name: string;
  phone: string;
  zalo_phone: string;
  address_area: string;
  service_category_id: string | null;
  service_type_label: string;
  preferred_material_id: string | null;
  preferred_color_hex: string;
  preferred_style: string;
  customer_notes: string;
  photo_paths: string[];
  photo_signed_urls: string[];
  customizer_snapshot: CustomizerSelection | null;
  source: 'website_form' | '3d_customizer' | 'quick_callback';
  status: QuoteStatus;
  estimated_quote_vnd: number | null;
  admin_notes: string;
  created_at: string;
  updated_at: string;
  service_category?: { id?: string; slug?: string; title_vi: string } | null;
  preferred_material?: {
    id?: string;
    code?: string;
    name_vi: string;
    category?: MaterialCategory;
    color_name_vi: string;
    color_hex: string;
  } | null;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CatalogBootstrapPayload {
  settings: SiteSettings;
  services: ServiceCategory[];
  materials: MaterialItem[];
  projects: PortfolioProject[];
}

export type AdminRole = 'owner' | 'admin' | 'staff';

export interface AdminAccountItem {
  id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminDashboardSummary {
  adminProfile: {
    id: string;
    email: string;
    fullName: string;
    role: AdminRole;
  };
  quotes: {
    total: number;
    newCount: number;
    contactedCount: number;
    quotedCount: number;
    inProgressCount: number;
    completedCount: number;
  };
  catalog: {
    totalServices: number;
    activeServices: number;
    totalMaterials: number;
    inStockMaterials: number;
    totalProjects: number;
    publishedProjects: number;
    featuredBeforeAfter: number;
  };
  recentQuotes: AdminQuoteItem[];
}
