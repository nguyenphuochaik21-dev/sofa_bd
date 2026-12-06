import { CheckCircle2, MapPin, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { PortfolioProject, ServiceCategory } from '../../types/domain';
import { STYLE_LABELS } from '../../utils/format';

interface PortfolioGallerySectionProps {
  projects: PortfolioProject[];
  services: ServiceCategory[];
  onInspectIn3d: (project: PortfolioProject) => void;
}

const PAGE_SIZE = 6;

export function PortfolioGallerySection({
  projects,
  services,
  onInspectIn3d,
}: PortfolioGallerySectionProps) {
  const [serviceFilter, setServiceFilter] = useState<string>('all');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [serviceFilter]);

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  const filteredProjects = useMemo(() => {
    if (serviceFilter === 'all') return projects;
    return projects.filter((p) => p.service_category_id === serviceFilter);
  }, [projects, serviceFilter]);

  const displayedProjects = useMemo(
    () => filteredProjects.slice(0, visibleCount),
    [filteredProjects, visibleCount]
  );

  const hasMore = visibleCount < filteredProjects.length;

  return (
    <section id="cong-trinh" className="border-b brass-hairline bg-atelier-bg py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="text-xs sm:text-sm font-medium text-atelier-brass">
              Công trình thực tế tại Bình Dương &amp; lân cận
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-semibold text-atelier-ivory sm:text-4xl">
              Hình ảnh bàn giao thực tế từ xưởng Mr. Thuận
            </h2>
          </div>

          {/* Effortless 1-Tap Category Pill Filter (Replaces 3 heavy dropdown boxes) */}
          <div
            className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 no-scrollbar sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
            role="group"
            aria-label="Lọc công trình theo hạng mục ghế"
          >
            <button
              type="button"
              onClick={() => setServiceFilter('all')}
              className={`min-h-[42px] shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-medium transition-colors ${
                serviceFilter === 'all'
                  ? 'bg-atelier-brass text-atelier-bg font-semibold shadow-sm'
                  : 'bg-atelier-surface text-atelier-muted border brass-hairline hover:border-atelier-brass/50 hover:text-atelier-ivory'
              }`}
            >
              Tất cả ({projects.length})
            </button>
            {services.map((svc) => {
              const active = serviceFilter === svc.id;
              const shortLabel = svc.title_vi.split('&')[0]?.split(',')[0]?.trim() || svc.title_vi;
              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => setServiceFilter(svc.id)}
                  className={`min-h-[42px] shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-atelier-brass text-atelier-bg font-semibold shadow-sm'
                      : 'bg-atelier-surface text-atelier-muted border brass-hairline hover:border-atelier-brass/50 hover:text-atelier-ivory'
                  }`}
                >
                  {shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Portfolio Grid (Windowed for smooth rendering even at 100+ projects) */}
        {displayedProjects.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-atelier-surface p-10 text-center atelier-panel">
            <p className="font-display text-2xl text-atelier-ivory">
              Chưa có công trình trong mục này
            </p>
            <button
              type="button"
              onClick={() => setServiceFilter('all')}
              className="mt-4 min-h-[42px] rounded-xl bg-atelier-brass px-5 py-2 text-sm font-semibold text-atelier-bg"
            >
              Xem tất cả công trình
            </button>
          </div>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {displayedProjects.map((proj) => (
                <article
                  key={proj.id}
                  className="group flex flex-col overflow-hidden rounded-2xl bg-atelier-surface atelier-panel hover:border-atelier-brass/55 transition-colors"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-atelier-elevated">
                    <img
                      src={proj.after_image_url || '/assets/services/service-sofa-luxury.png'}
                      alt={proj.title_vi}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                      <span className="rounded-lg bg-atelier-bg/90 px-2.5 py-1 text-[11px] font-medium text-atelier-ivory backdrop-blur-sm border brass-hairline">
                        {STYLE_LABELS[proj.style]}
                      </span>
                      {proj.material && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-atelier-bg/90 px-2.5 py-1 text-[11px] font-medium text-atelier-brass backdrop-blur-sm border brass-hairline">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/25"
                            style={{ backgroundColor: proj.material.color_hex }}
                          />
                          <span className="truncate max-w-[170px] sm:max-w-none">
                            {proj.material.name_vi}
                          </span>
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
                      <h3 className="mt-1.5 font-display text-2xl font-semibold text-atelier-ivory">
                        {proj.title_vi}
                      </h3>
                      <p className="mt-1.5 text-sm text-atelier-muted line-clamp-2">
                        {proj.summary_vi}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-col gap-2 border-t brass-hairline pt-4 sm:flex-row sm:items-center sm:justify-between">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(proj)}
                        className="min-h-[42px] rounded-xl border brass-hairline bg-atelier-bg px-4 py-2 text-xs sm:text-sm font-semibold text-atelier-ivory hover:border-atelier-brass transition-colors"
                      >
                        Xem chi tiết Trước &amp; Sau
                      </button>
                      {proj.enable_3d_preview && (
                        <button
                          type="button"
                          onClick={() => onInspectIn3d(proj)}
                          className="min-h-[42px] rounded-xl bg-atelier-brass/15 border border-atelier-brass/45 px-4 py-2 text-xs sm:text-sm font-semibold text-atelier-brass hover:bg-atelier-brass hover:text-atelier-bg transition-colors"
                        >
                          Xem trên 3D
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {hasMore && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-xl border brass-hairline bg-atelier-surface px-6 py-2.5 text-sm font-semibold text-atelier-ivory hover:border-atelier-brass transition-colors"
                >
                  Xem thêm công trình ({filteredProjects.length - visibleCount} bộ còn lại)
                </button>
              </div>
            )}
          </>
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
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border brass-hairline bg-atelier-bg text-atelier-ivory"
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
