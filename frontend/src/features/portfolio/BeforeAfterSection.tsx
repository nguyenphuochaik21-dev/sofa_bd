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
    <section id="truoc-sau" className="border-b brass-hairline bg-atelier-surface py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-atelier-brass">
              Đối chiếu thực tế Trước &amp; Sau phục hồi
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-atelier-ivory sm:text-4xl lg:text-5xl">
              Kéo thanh trượt để kiểm chứng sự khác biệt của phom đệm và đường may
            </h2>
          </div>

          {/* Case Selector Tabs */}
          {items.length > 1 && (
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Chọn công trình so sánh">
              {items.map((proj, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedIndex(idx)}
                    className={`min-h-[44px] rounded-xl px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${
                      isSelected
                        ? 'bg-atelier-brass text-atelier-bg font-semibold'
                        : 'bg-atelier-bg text-atelier-muted border brass-hairline hover:text-atelier-ivory'
                    }`}
                  >
                    {proj.service_category?.title_vi?.split('&')[0]?.trim() || proj.title_vi}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Interactive Drag Slider (7 cols) */}
          <div className="lg:col-span-7">
            <BeforeAfterSlider
              key={active.id}
              beforeUrl={active.before_image_url || '/assets/before-after/sofa-before.png'}
              afterUrl={active.after_image_url || '/assets/before-after/sofa-after.png'}
              title={active.title_vi}
            />
          </div>

          {/* Master Craftsman Diagnostic & Restoration Notes (5 cols) */}
          <div className="rounded-2xl bg-atelier-bg p-6 sm:p-8 stitched-border lg:col-span-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-atelier-brass">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{active.client_area_vi}</span>
              <span className="text-atelier-muted">•</span>
              <span>Hoàn thiện trong {active.duration_days} ngày</span>
            </div>

            <h3 className="mt-3 font-display text-2xl font-semibold text-atelier-ivory sm:text-3xl">
              {active.title_vi}
            </h3>

            <p className="mt-3 text-sm text-atelier-muted">{active.summary_vi}</p>

            {active.craftsman_notes_vi && (
              <div className="mt-5 rounded-xl bg-atelier-surface p-4 border-l-2 border-atelier-brass">
                <p className="flex items-center gap-2 text-xs font-semibold text-atelier-brass">
                  <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ghi chú kỹ thuật từ Mr. Thuận:</span>
                </p>
                <p className="mt-1.5 text-sm italic text-atelier-ivory/90">
                  “{active.craftsman_notes_vi}”
                </p>
              </div>
            )}

            {active.restoration_work && active.restoration_work.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-semibold text-atelier-ivory">
                  Hạng mục đã xử lý tại xưởng:
                </p>
                <ul className="mt-2.5 space-y-2 text-sm text-atelier-muted">
                  {active.restoration_work.map((step) => (
                    <li key={step} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-1 h-4 w-4 shrink-0 text-atelier-brass"
                        aria-hidden="true"
                      />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3 border-t brass-hairline pt-5">
              <a
                href="#bao-gia"
                className="flex-1 min-h-[44px] inline-flex items-center justify-center rounded-xl bg-atelier-brass px-4 py-2.5 text-sm font-semibold text-atelier-bg hover:bg-[#d6b47c]"
              >
                Gửi ảnh ghế tương tự để báo giá
              </a>
              {active.enable_3d_preview && (
                <button
                  type="button"
                  onClick={() => onInspectIn3d(active)}
                  className="min-h-[44px] rounded-xl border brass-hairline bg-atelier-surface px-4 py-2.5 text-xs font-semibold text-atelier-ivory hover:border-atelier-brass"
                >
                  Thử màu da này trên 3D
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
