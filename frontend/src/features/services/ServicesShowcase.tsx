import { Box, CalendarClock, Check, ShieldCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Model3dPreset, ServiceCategory } from '../../types/domain';
import { formatVnd } from '../../utils/format';

interface ServicesShowcaseProps {
  services: ServiceCategory[];
  onSelectServiceForQuote: (service: ServiceCategory) => void;
  onOpen3dPreset: (preset: Model3dPreset) => void;
}

export function ServicesShowcase({
  services,
  onSelectServiceForQuote,
  onOpen3dPreset,
}: ServicesShowcaseProps) {
  const [activeDetail, setActiveDetail] = useState<ServiceCategory | null>(null);

  useEffect(() => {
    if (!activeDetail) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveDetail(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDetail]);

  return (
    <section id="dich-vu" className="border-b brass-hairline bg-atelier-bg py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs sm:text-sm font-medium text-atelier-brass">
            Dịch vụ chế tác &amp; bọc mới tại xưởng
          </p>
          <h2 className="mt-1.5 font-display text-3xl font-semibold text-atelier-ivory sm:text-4xl">
            Chọn hạng mục ghế bạn cần phục hồi
          </h2>
        </div>

        {/* Clean, Scannable Service Cards (1 Primary CTA + 1 Detail/3D Trigger per card) */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
          {services.map((svc, index) => {
            const isLead = index === 0;
            return (
              <article
                key={svc.id}
                className={`group flex flex-col overflow-hidden rounded-2xl bg-atelier-surface transition-colors hover:border-atelier-brass/55 ${
                  isLead
                    ? 'stitched-border shadow-atelier md:col-span-2 lg:col-span-12 lg:grid lg:grid-cols-12'
                    : 'atelier-panel lg:col-span-6'
                }`}
              >
                <div
                  className={`relative overflow-hidden bg-atelier-elevated ${
                    isLead
                      ? 'aspect-[16/10] lg:col-span-7 lg:aspect-auto lg:min-h-[330px]'
                      : 'aspect-[16/10]'
                  }`}
                >
                  <img
                    src={svc.cover_image_url || '/assets/services/service-sofa-luxury.png'}
                    alt={svc.title_vi}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <span className="rounded-lg bg-atelier-bg/90 px-2.5 py-1 text-[11px] font-medium text-atelier-ivory backdrop-blur-sm border brass-hairline">
                      BH {svc.warranty_months} tháng • {svc.turnaround_days}
                    </span>
                  </div>
                </div>

                <div
                  className={`flex flex-1 flex-col justify-between p-5 sm:p-6 ${
                    isLead ? 'lg:col-span-5 lg:p-7' : ''
                  }`}
                >
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-atelier-ivory sm:text-[1.7rem]">
                      {svc.title_vi}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-atelier-muted line-clamp-2">
                      {svc.summary_vi}
                    </p>

                    {isLead && (svc.highlights ?? []).length > 0 && (
                      <ul className="mt-3.5 hidden space-y-1.5 text-xs text-atelier-ivory/85 lg:block">
                        {(svc.highlights ?? []).slice(0, 2).map((hl) => (
                          <li key={hl} className="flex items-start gap-2">
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-atelier-brass"
                              aria-hidden="true"
                            />
                            <span className="line-clamp-1">{hl}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-5 border-t brass-hairline pt-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs text-atelier-muted">Chi phí tham khảo từ</span>
                      <p className="font-display text-2xl font-bold tabular-nums text-atelier-brass">
                        {formatVnd(svc.price_from_vnd)}
                      </p>
                    </div>

                    <div className="mt-3.5 flex flex-col gap-2 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => onSelectServiceForQuote(svc)}
                        className="flex-1 min-h-[44px] rounded-xl bg-atelier-brass px-4 py-2 text-sm font-semibold text-atelier-bg hover:bg-[#d6b47c] transition-colors"
                      >
                        Nhận báo giá
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveDetail(svc)}
                        className="min-h-[44px] rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-xs sm:text-sm font-medium text-atelier-ivory hover:border-atelier-brass transition-colors"
                      >
                        Bảng giá &amp; 3D
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Progressive Disclosure: Service Detail, Pricing Tiers & 3D Launch Modal */}
      {activeDetail && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Chi tiết dịch vụ ${activeDetail.title_vi}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setActiveDetail(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-atelier-surface p-6 sm:p-8 shadow-atelier stitched-border"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-atelier-brass">{activeDetail.subtitle_vi}</p>
                <h3 className="mt-1 font-display text-3xl font-semibold text-atelier-ivory">
                  {activeDetail.title_vi}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveDetail(null)}
                aria-label="Đóng cửa sổ chi tiết dịch vụ"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border brass-hairline bg-atelier-bg text-atelier-ivory hover:border-atelier-brass"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3 text-sm text-atelier-muted">{activeDetail.description_vi}</p>

            <div className="mt-4 flex flex-wrap gap-4 rounded-xl bg-atelier-bg/80 p-3.5 border brass-hairline text-xs text-atelier-ivory">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-atelier-brass" />
                Bảo hành: <strong>{activeDetail.warranty_months} tháng</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="h-4 w-4 text-atelier-brass" />
                Thi công: <strong>{activeDetail.turnaround_days}</strong>
              </span>
            </div>

            {activeDetail.pricing_tiers && activeDetail.pricing_tiers.length > 0 && (
              <div className="mt-5">
                <h4 className="font-display text-xl font-semibold text-atelier-ivory">
                  Khoảng giá tham khảo theo chất liệu
                </h4>
                <div className="mt-2.5 space-y-2">
                  {activeDetail.pricing_tiers.map((tier) => (
                    <div
                      key={tier.tier}
                      className="flex flex-col justify-between gap-1 rounded-xl bg-atelier-elevated p-3.5 border brass-hairline sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-sm font-semibold text-atelier-ivory">{tier.tier}</p>
                        <p className="text-xs text-atelier-muted">Bảo hành: {tier.warranty}</p>
                      </div>
                      <p className="font-display text-xl font-bold tabular-nums text-atelier-brass">
                        {tier.range}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(activeDetail.highlights ?? []).length > 0 && (
              <div className="mt-5">
                <h4 className="font-display text-xl font-semibold text-atelier-ivory">
                  Hạng mục kỹ thuật thực hiện
                </h4>
                <ul className="mt-2.5 space-y-2 text-sm text-atelier-ivory/90">
                  {(activeDetail.highlights ?? []).map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-atelier-brass" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-7 flex flex-col gap-3 border-t brass-hairline pt-5 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  const chosen = activeDetail;
                  setActiveDetail(null);
                  onSelectServiceForQuote(chosen);
                }}
                className="flex-1 min-h-[46px] rounded-xl bg-atelier-brass px-5 py-2.5 text-sm font-semibold text-atelier-bg hover:bg-[#d6b47c]"
              >
                Đặt lịch mang mẫu báo giá hạng mục này
              </button>
              <button
                type="button"
                onClick={() => {
                  const preset = activeDetail.model_3d_preset;
                  setActiveDetail(null);
                  onOpen3dPreset(preset);
                }}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border brass-hairline bg-atelier-bg px-5 py-2.5 text-sm font-medium text-atelier-ivory hover:border-atelier-brass"
              >
                <Box className="h-4 w-4 text-atelier-brass" />
                <span>Thử trên ghế 3D</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
