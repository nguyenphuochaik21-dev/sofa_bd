import { supabaseAdmin } from '../../config/supabase.js';
import { AppError } from '../../types/http.js';
import type { CreateServiceDto, UpdateServiceDto } from './services.dto.js';

export class ServicesRepository {
  async listPublic() {
    const { data, error } = await supabaseAdmin
      .from('service_categories')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) {
      throw new AppError(500, 'SERVICES_FETCH_FAILED', error.message);
    }
    return data ?? [];
  }

  async findBySlugPublic(slug: string) {
    const { data: service, error } = await supabaseAdmin
      .from('service_categories')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle();

    if (error) {
      throw new AppError(500, 'SERVICE_FETCH_FAILED', error.message);
    }
    if (!service) {
      throw new AppError(404, 'SERVICE_NOT_FOUND', 'Không tìm thấy danh mục dịch vụ yêu cầu.');
    }

    const { data: relatedProjects } = await supabaseAdmin
      .from('portfolio_projects')
      .select('*, material:materials(id, code, name_vi, category, color_hex)')
      .eq('service_category_id', service.id)
      .eq('is_published', true)
      .order('display_order', { ascending: true })
      .limit(6);

    return {
      ...service,
      related_projects: relatedProjects ?? [],
    };
  }

  async listAllAdmin() {
    const { data, error } = await supabaseAdmin
      .from('service_categories')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) {
      throw new AppError(500, 'ADMIN_SERVICES_FETCH_FAILED', error.message);
    }
    return data ?? [];
  }

  async create(payload: CreateServiceDto & { slug: string }) {
    const { data, error } = await supabaseAdmin
      .from('service_categories')
      .insert(payload)
      .select('*')
      .single();

    if (error || !data) {
      throw new AppError(400, 'SERVICE_CREATE_FAILED', error?.message ?? 'Không thể tạo dịch vụ.');
    }
    return data;
  }

  async update(id: string, payload: UpdateServiceDto) {
    const { data, error } = await supabaseAdmin
      .from('service_categories')
      .update(payload)
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) {
      throw new AppError(400, 'SERVICE_UPDATE_FAILED', error.message);
    }
    if (!data) {
      throw new AppError(404, 'SERVICE_NOT_FOUND', 'Không tìm thấy dịch vụ cần cập nhật.');
    }
    return data;
  }

  async remove(id: string) {
    const { error } = await supabaseAdmin.from('service_categories').delete().eq('id', id);
    if (error) {
      throw new AppError(400, 'SERVICE_DELETE_FAILED', error.message);
    }
  }
}
