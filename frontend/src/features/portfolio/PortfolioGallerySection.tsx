import { CheckCircle2, MapPin, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  MaterialCategory,
  PortfolioProject,
  ProjectStyle,
  ServiceCategory,
} from '../../types/domain';
import { MATERIAL_CATEGORY_LABELS, STYLE_LABELS } from '../../utils/format';

interface PortfolioGallerySectionProps {
  projects: PortfolioProject[];
  services: ServiceCategory[];
  onInspectIn3d: (project: PortfolioProject) => void;
}

const STYLE_FILTERS: Array<ProjectStyle | 'all'> = [
  'all',
  'modern_minimalist',
  'luxury_executive',
  'neoclassical',
  'automotive_bespoke',
];

export function PortfolioGallerySection({
  projects,
  services,
  onInspectIn3d,
}: PortfolioGallerySectionProps) {
  const [serviceFilter, setServiceFilter] = useState<string>('all');
  const [materialFilter, setMaterialFilter] = useState<MaterialCategory | 'all'>('all');
  const [styleFilter, setStyleFilter] = useState<ProjectStyle | 'all'>('all');
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (serviceFilter !== 'all' && p.service_category_id !== serviceFilter) return false;
      if (materialFilter !== 'all' && p.material?.category !== materialFilter) return false;
      if (styleFilter !== 'all' && p.style !== styleFilter) return false;
      return true;
    });
  }, [projects, serviceFilter, materialFilter, styleFilter]);

  return (
    <section id="cong-trinh" className="border-b brass-hairline bg-atelier-bg py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-atelier-brass">
            Hồ sơ công trình hoàn thiện tại Bình Dương &amp; vùng lân cận
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-atelier-ivory sm:text-4xl lg:text-5xl">
            Từng bộ ghế bàn giao đều mang dấu ấn không gian riêng của gia chủ
          </h2>
        </div>

        {/* Dedicated Full-Width Multi-Dimensional Filter Toolbar (Never crowds heading on PC) */}
        <div className="mt-7 grid grid-cols-1 gap-3 rounded-2xl bg-atelier-surface/80 p-3.5 sm:grid-cols-3 atelier-panel">
          <label className="block">
            <span className="mb-1 block text-[11px] font-medium text-atelier-muted">
              Hạng mục ghế
            </span>
            <select
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              aria-label="Lọc theo loại ghế"
              className="atelier-select-dark min-h-[44px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-xs sm:text-sm text-atelier-ivory hover:border-atelier-brass/50 transition-colors"
            >
              <option value="all">Tất cả hạng mục ghế</option>
              {services.map((svc) => (
                <option key={svc.id} value={svc.id}>
                  {svc.title_vi}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-[11px] font-medium text-atelier-muted">
              Nhóm chất liệu
            </span>
            <select
              value={materialFilter}
              onChange={(e) => setMaterialFilter(e.target.value as MaterialCategory | 'all')}
              aria-label="Lọc theo chất liệu"
              className="atelier-select-dark min-h-[44px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-xs sm:text-sm text-atelier-ivory hover:border-atelier-brass/50 transition-colors"
            >
              {(['all', 'cowhide_leather', 'microfiber_leather', 'velvet', 'luxury_fabric'] as const).map(
                (cat) => (
                  <option key={cat} value={cat}>
                    {MATERIAL_CATEGORY_LABELS[cat]}
                  </option>
                )
              )}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-[11px] font-medium text-atelier-muted">
              Phong cách không gian
            </span>
            <select
              value={styleFilter}
              onChange={(e) => setStyleFilter(e.target.value as ProjectStyle | 'all')}
              aria-label="Lọc theo phong cách"
              className="atelier-select-dark min-h-[44px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-xs sm:text-sm text-atelier-ivory hover:border-atelier-brass/50 transition-colors"
            >
              {STYLE_FILTERS.map((st) => (
                <option key={st} value={st}>
                  {STYLE_LABELS[st]}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Portfolio Grid */}
        {filteredProjects.length === 0 ? (
          <div className="mt-10 rounded-2xl bg-atelier-surface p-10 text-center stitched-border">
            <p className="font-display text-2xl text-atelier-ivory">
              Chưa có công trình trùng khớp với bộ lọc đang chọn
            </p>
            <p className="mt-2 text-sm text-atelier-muted">
              Bạn hãy đặt lại bộ lọc để xem toàn bộ công trình tiêu biểu của xưởng.
            </p>
            <button
              type="button"
              onClick={() => {
                setServiceFilter('all');
                setMaterialFilter('all');
                setStyleFilter('all');
              }}
              className="mt-5 min-h-[44px] rounded-xl bg-atelier-brass px-5 py-2 text-sm font-semibold text-atelier-bg"
            >
              Xem tất cả công trình
            </button>
          </div>
        ) : (
          <div className="mt-8 sm:mt-10 grid grid-cols-1 gap-6 sm:gap-7 md:grid-cols-2">
            {filteredProjects.map((proj) => (
              <article
                key={proj.id}
                className="group flex flex-col overflow-hidden rounded-2xl bg-atelier-surface atelier-panel hover:border-atelier-brass/55 transition-colors"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-atelier-elevated">
                  <img
                    src={proj.after_image_url || '/assets/services/service-sofa-luxury.png'}
                    alt={proj.title_vi}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute left-3 top-3 sm:left-3.5 sm:top-3.5 flex flex-wrap gap-1.5 sm:gap-2">
                    <span className="rounded-lg bg-atelier-bg/90 px-2.5 py-1 text-[11px] sm:text-xs font-medium text-atelier-ivory backdrop-blur-sm border brass-hairline shadow-sm">
                      {STYLE_LABELS[proj.style]}
                    </span>
                    {proj.material && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-atelier-bg/90 px-2.5 py-1 text-[11px] sm:text-xs font-medium text-atelier-brass backdrop-blur-sm border brass-hairline shadow-sm">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/25"
                          style={{ backgroundColor: proj.material.color_hex }}
                        />
                        <span className="truncate max-w-[180px] sm:max-w-none">{proj.material.name_vi}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                  <div>
                    <p className="flex items-center gap-1.5 text-xs text-atelier-muted">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-atelier-brass" aria-hidden="true" />
                      <span>{proj.client_area_vi}</span>
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-atelier-ivory">
                      {proj.title_vi}
                    </h3>
                    <p className="mt-2 text-sm text-atelier-muted line-clamp-3">
                      {proj.summary_vi}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-col gap-2.5 border-t brass-hairline pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(proj)}
                      className="min-h-[44px] rounded-xl border brass-hairline bg-atelier-bg px-4 py-2 text-xs sm:text-sm font-semibold text-atelier-ivory hover:border-atelier-brass transition-colors"
                    >
                      Xem hồ sơ phục hồi
                    </button>
                    {proj.enable_3d_preview && (
                      <button
                        type="button"
                        onClick={() => onInspectIn3d(proj)}
                        className="min-h-[44px] rounded-xl bg-atelier-brass/15 border border-atelier-brass/45 px-4 py-2 text-xs sm:text-sm font-semibold text-atelier-brass hover:bg-atelier-brass hover:text-atelier-bg transition-colors"
                      >
                        Mở cấu hình 3D tương ứng
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.title_vi}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-atelier-surface p-6 sm:p-8 shadow-atelier stitched-border"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-atelier-brass">
                  {selectedProject.client_area_vi} • Thi công {selectedProject.duration_days} ngày
                </p>
                <h3 className="mt-1 font-display text-3xl font-semibold text-atelier-ivory">
                  {selectedProject.title_vi}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Đóng hồ sơ công trình"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border brass-hairline bg-atelier-bg text-atelier-ivory"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {selectedProject.before_image_url && (
                <div>
                  <p className="mb-1.5 text-xs text-atelier-muted">Tình trạng ban đầu:</p>
                  <img
                    src={selectedProject.before_image_url}
                    alt={`Trước phục hồi — ${selectedProject.title_vi}`}
                    className="aspect-[16/10] w-full rounded-xl object-cover border brass-hairline"
                  />
                </div>
              )}
              <div>
                <p className="mb-1.5 text-xs text-atelier-brass font-medium">
                  Sau khi hoàn thiện tại xưởng:
                </p>
                <img
                  src={selectedProject.after_image_url}
                  alt={`Sau phục hồi — ${selectedProject.title_vi}`}
                  className="aspect-[16/10] w-full rounded-xl object-cover border brass-hairline"
                />
              </div>
            </div>

            <p className="mt-5 text-sm text-atelier-ivory/90">{selectedProject.summary_vi}</p>

            {selectedProject.restoration_work?.length > 0 && (
              <ul className="mt-4 space-y-2 text-sm text-atelier-muted">
                {selectedProject.restoration_work.map((rw) => (
                  <li key={rw} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-atelier-brass" />
                    <span>{rw}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-6 flex flex-wrap gap-3 border-t brass-hairline pt-5">
              <a
                href="#bao-gia"
                onClick={() => setSelectedProject(null)}
                className="flex-1 min-h-[46px] inline-flex items-center justify-center rounded-xl bg-atelier-brass px-5 py-2.5 text-sm font-semibold text-atelier-bg"
              >
                Đặt lịch báo giá mẫu tương tự
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
