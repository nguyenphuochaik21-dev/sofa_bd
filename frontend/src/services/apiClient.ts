import type {
  AdminAccountItem,
  AdminDashboardSummary,
  AdminQuoteItem,
  AdminRole,
  CatalogBootstrapPayload,
  MaterialItem,
  PaginationMeta,
  PortfolioProject,
  QuoteCreatedResult,
  ServiceCategory,
  SiteSettings,
} from '../types/domain';
import { supabase } from './supabaseClient';

const API_BASE = __APP_API_BASE_URL__.replace(/\/$/, '');

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  meta?: Record<string, unknown>;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export class ApiClientError extends Error {
  public readonly code: string;
  public readonly status: number;

  constructor(message: string, code = 'API_ERROR', status = 500) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code;
    this.status = status;
  }
}

async function getAdminHeaders(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

async function requestJson<T>(
  endpoint: string,
  init: RequestInit = {},
  withAdminAuth = false
): Promise<T> {
  const authHeaders = withAdminAuth ? await getAdminHeaders() : {};
  const isFormData = init.body instanceof FormData;

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...init,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...authHeaders,
      ...(init.headers || {}),
    },
  });

  const payload = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!response.ok || !payload || !payload.success) {
    throw new ApiClientError(
      payload?.error?.message || 'Không thể kết nối máy chủ. Vui lòng thử lại hoặc gọi 0985.648.122.',
      payload?.error?.code || 'REQUEST_FAILED',
      response.status
    );
  }

  return payload.data;
}

async function requestJsonWithMeta<T, M = PaginationMeta>(
  endpoint: string,
  init: RequestInit = {},
  withAdminAuth = false
): Promise<{ data: T; meta?: M }> {
  const authHeaders = withAdminAuth ? await getAdminHeaders() : {};
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
      ...(init.headers || {}),
    },
  });

  const payload = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;
  if (!response.ok || !payload || !payload.success) {
    throw new ApiClientError(
      payload?.error?.message || 'Không thể kết nối máy chủ. Vui lòng thử lại hoặc gọi 0985.648.122.',
      payload?.error?.code || 'REQUEST_FAILED',
      response.status
    );
  }

  return { data: payload.data, meta: payload.meta as M | undefined };
}

export const publicApi = {
  getCatalog: () => requestJson<CatalogBootstrapPayload>('/catalog'),
  getSettings: () => requestJson<SiteSettings>('/settings'),
  getServices: () => requestJson<ServiceCategory[]>('/services'),
  getServiceBySlug: (slug: string) => requestJson<ServiceCategory>(`/services/${slug}`),
  getMaterials: (category?: string) =>
    requestJson<MaterialItem[]>(
      `/materials${category && category !== 'all' ? `?category=${encodeURIComponent(category)}` : ''}`
    ),
  getProjects: (params?: {
    serviceSlug?: string;
    materialCategory?: string;
    style?: string;
    beforeAfterOnly?: boolean;
  }) => {
    const qs = new URLSearchParams();
    if (params?.serviceSlug && params.serviceSlug !== 'all') qs.set('serviceSlug', params.serviceSlug);
    if (params?.materialCategory && params.materialCategory !== 'all')
      qs.set('materialCategory', params.materialCategory);
    if (params?.style && params.style !== 'all') qs.set('style', params.style);
    if (params?.beforeAfterOnly) qs.set('beforeAfterOnly', 'true');
    const query = qs.toString();
    return requestJson<PortfolioProject[]>(`/projects${query ? `?${query}` : ''}`);
  },
  submitQuote: (formData: FormData) =>
    requestJson<QuoteCreatedResult>('/quotes', {
      method: 'POST',
      body: formData,
    }),
};

export const adminApi = {
  getDashboardSummary: () =>
    requestJson<AdminDashboardSummary>('/admin/dashboard/summary', {}, true),

  // Admin Accounts & Password Management
  listAccounts: () => requestJson<AdminAccountItem[]>('/admin/accounts', {}, true),
  changeMyPassword: (payload: { current_password: string; new_password: string }) =>
    requestJson<{ updated: boolean; message: string }>(
      '/admin/accounts/change-password',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),
  createAccount: (payload: {
    email: string;
    full_name: string;
    password: string;
    role: AdminRole;
  }) =>
    requestJson<AdminAccountItem>(
      '/admin/accounts',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),
  updateAccount: (
    id: string,
    payload: {
      full_name?: string;
      role?: AdminRole;
      is_active?: boolean;
      new_password?: string;
    }
  ) =>
    requestJson<AdminAccountItem>(
      `/admin/accounts/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      true
    ),
  deleteAccount: (id: string) =>
    requestJson<{ deleted: boolean; id: string }>(
      `/admin/accounts/${id}`,
      { method: 'DELETE' },
      true
    ),

  // Settings
  updateSettings: (payload: Partial<SiteSettings>) =>
    requestJson<SiteSettings>(
      '/admin/settings',
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),

  // Services CRUD
  listServices: () => requestJson<ServiceCategory[]>('/admin/services', {}, true),
  createService: (payload: Partial<ServiceCategory>) =>
    requestJson<ServiceCategory>(
      '/admin/services',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),
  updateService: (id: string, payload: Partial<ServiceCategory>) =>
    requestJson<ServiceCategory>(
      `/admin/services/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      true
    ),
  deleteService: (id: string) =>
    requestJson<{ deleted: boolean; id: string }>(
      `/admin/services/${id}`,
      { method: 'DELETE' },
      true
    ),

  // Materials CRUD
  listMaterials: () => requestJson<MaterialItem[]>('/admin/materials', {}, true),
  createMaterial: (payload: Partial<MaterialItem>) =>
    requestJson<MaterialItem>(
      '/admin/materials',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),
  updateMaterial: (id: string, payload: Partial<MaterialItem>) =>
    requestJson<MaterialItem>(
      `/admin/materials/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      true
    ),
  deleteMaterial: (id: string) =>
    requestJson<{ deleted: boolean; id: string }>(
      `/admin/materials/${id}`,
      { method: 'DELETE' },
      true
    ),

  // Projects CRUD
  listProjects: () => requestJson<PortfolioProject[]>('/admin/projects', {}, true),
  createProject: (payload: Partial<PortfolioProject>) =>
    requestJson<PortfolioProject>(
      '/admin/projects',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),
  updateProject: (id: string, payload: Partial<PortfolioProject>) =>
    requestJson<PortfolioProject>(
      `/admin/projects/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      true
    ),
  deleteProject: (id: string) =>
    requestJson<{ deleted: boolean; id: string }>(
      `/admin/projects/${id}`,
      { method: 'DELETE' },
      true
    ),

  // Quote Leads CRUD (Supports server-side pagination + search)
  listQuotes: (params?: { status?: string; search?: string; page?: number; limit?: number }) => {
    const qs = new URLSearchParams();
    if (params?.status && params.status !== 'all') qs.set('status', params.status);
    if (params?.search) qs.set('search', params.search);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    const q = qs.toString();
    return requestJson<AdminQuoteItem[]>(`/admin/quotes${q ? `?${q}` : ''}`, {}, true);
  },
  listQuotesPaginated: (params?: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) => {
    const qs = new URLSearchParams();
    if (params?.status && params.status !== 'all') qs.set('status', params.status);
    if (params?.search) qs.set('search', params.search);
    qs.set('page', String(params?.page ?? 1));
    qs.set('limit', String(params?.limit ?? 15));
    return requestJsonWithMeta<AdminQuoteItem[], PaginationMeta>(
      `/admin/quotes?${qs.toString()}`,
      {},
      true
    );
  },
  updateQuote: (
    id: string,
    payload: {
      status?: string;
      estimated_quote_vnd?: number | null;
      admin_notes?: string;
      address_area?: string;
    }
  ) =>
    requestJson<AdminQuoteItem>(
      `/admin/quotes/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      true
    ),
  deleteQuote: (id: string) =>
    requestJson<{ deleted: boolean; id: string }>(
      `/admin/quotes/${id}`,
      { method: 'DELETE' },
      true
    ),

  // Media Uploads -> site-media public bucket
  uploadMedia: (file: File, folder: 'services' | 'projects' | 'materials' | 'models' | 'hero') => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', folder);
    return requestJson<{ path: string; publicUrl: string; contentType: string; size: number }>(
      '/admin/uploads',
      { method: 'POST', body: fd },
      true
    );
  },
};
