import { CheckCircle2, MapPin, Wrench } from 'lucide-react';
import { useState } from 'react';
import { BeforeAfterSlider } from '../../components/common/BeforeAfterSlider';
import type { PortfolioProject } from '../../types/domain';

interface BeforeAfterSectionProps {
  projects: PortfolioProject[];
  onInspectIn3d: (project: PortfolioProject) => void;
}

export function BeforeAfterSection({ projects, onInspectIn3d }: BeforeAfterSectionProps) {
  const featuredPairs = projects.filter(
    (p) => p.before_image_url && p.after_image_url && p.is_before_after_featured
  );
  const items = featuredPairs.length > 0 ? featuredPairs : projects.slice(0, 3);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const active = items[selectedIndex] ?? items[0];
  if (!active) return null;

  return (
    <section id="truoc-sau" className="border-b brass-hairline bg-atelier-surface py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="text-xs sm:text-sm font-medium text-atelier-brass">
              Đối chiếu thực tế Trước &amp; Sau phục hồi
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-semibold text-atelier-ivory sm:text-4xl">
              Kéo thanh trượt kiểm chứng phom đệm và đường may
            </h2>
          </div>

          {/* 1-Tap Case Selector Tabs */}
          {items.length > 1 && (
            <div
              className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 no-scrollbar sm:mx-0 sm:px-0 sm:pb-0 lg:shrink-0"
              role="tablist"
              aria-label="Chọn công trình so sánh"
            >
              {items.map((proj, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedIndex(idx)}
                    className={`min-h-[42px] shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs xl:text-sm font-medium transition-colors ${
                      isSelected
                        ? 'bg-atelier-brass text-atelier-bg font-semibold shadow-sm'
                        : 'bg-atelier-bg text-atelier-muted border brass-hairline hover:border-atelier-brass/50 hover:text-atelier-ivory'
                    }`}
                  >
                    {proj.service_category?.title_vi?.split('&')[0]?.trim() || proj.title_vi}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-8">
          {/* Interactive Drag Slider (7 cols) */}
          <div className="flex flex-col justify-between gap-3.5 lg:col-span-7">
            <BeforeAfterSlider
              key={active.id}
              beforeUrl={active.before_image_url || '/assets/before-after/sofa-before.png'}
              afterUrl={active.after_image_url || '/assets/before-after/sofa-after.png'}
              title={active.title_vi}
              afterLabel="Sau phục hồi tại xưởng"
            />

            <div className="hidden lg:flex items-center justify-between gap-3 rounded-xl bg-atelier-bg/80 px-4 py-3 text-xs atelier-panel">
              <span className="text-atelier-muted">
                Kéo thanh trượt trái / phải để xem chi tiết bề mặt trước và sau bọc lại
              </span>
              {active.material && (
                <span className="inline-flex items-center gap-2 font-medium text-atelier-brass">
                  <span
                    className="h-3 w-3 rounded-full border border-white/30"
                    style={{ backgroundColor: active.material.color_hex }}
                  />
                  <span>{active.material.name_vi}</span>
                </span>
              )}
            </div>
          </div>

          {/* Concise Restoration Summary Card (5 cols) */}
          <div className="flex flex-col justify-between rounded-2xl bg-atelier-bg p-5 sm:p-6 atelier-panel lg:col-span-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-atelier-brass">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{active.client_area_vi}</span>
                <span className="text-atelier-muted">•</span>
                <span>{active.duration_days} ngày hoàn thiện</span>
              </div>

              <h3 className="mt-2.5 font-display text-2xl font-semibold text-atelier-ivory sm:text-[1.75rem]">
                {active.title_vi}
              </h3>

              <p className="mt-2 text-sm text-atelier-muted line-clamp-3">{active.summary_vi}</p>

              {active.craftsman_notes_vi && (
                <div className="mt-4 rounded-xl bg-atelier-surface p-3.5 border-l-2 border-atelier-brass">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-atelier-brass">
                    <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Nhận định Mr. Thuận:</span>
                  </p>
                  <p className="mt-1 text-xs sm:text-sm italic text-atelier-ivory/90 line-clamp-3">
                    “{active.craftsman_notes_vi}”
                  </p>
                </div>
              )}

              {active.restoration_work && active.restoration_work.length > 0 && (
                <ul className="mt-4 space-y-1.5 text-xs sm:text-sm text-atelier-muted">
                  {active.restoration_work.slice(0, 3).map((step) => (
                    <li key={step} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-atelier-brass"
                        aria-hidden="true"
                      />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-2.5 border-t brass-hairline pt-4 sm:flex-row">
              <a
                href="#bao-gia"
                className="inline-flex flex-1 min-h-[46px] items-center justify-center rounded-xl bg-atelier-brass px-4 py-2.5 text-center text-sm font-semibold text-atelier-bg hover:bg-[#d6b47c] transition-colors"
              >
                Gửi ảnh ghế tương tự để báo giá
              </a>
              {active.enable_3d_preview && (
                <button
                  type="button"
                  onClick={() => onInspectIn3d(active)}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-xl border brass-hairline bg-atelier-surface px-4 py-2.5 text-xs sm:text-sm font-semibold text-atelier-ivory hover:border-atelier-brass transition-colors"
                >
                  Thử màu trên 3D
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
