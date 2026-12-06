import { Box, CalendarClock, Check, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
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

  return (
    <section id="dich-vu" className="border-b brass-hairline bg-atelier-bg py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-atelier-brass">
            Danh mục chế tác &amp; phục hồi chuyên sâu
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-atelier-ivory sm:text-4xl lg:text-5xl">
            Mỗi dòng ghế có một cấu trúc chịu lực và kỹ thuật rập may riêng biệt
          </h2>
          <p className="mt-4 text-base text-atelier-muted">
            Từ bộ sofa da bò Ý phòng khách biệt thự, ghế chủ tịch ốp gỗ đến khoang nội thất ô tô đòi
            hỏi chuẩn an toàn túi khí, xưởng đều may đo riêng từng chi tiết.
          </p>
        </div>

        {/* Editorial Asymmetric Service Layout */}
        <div className="mt-10 sm:mt-12 grid grid-cols-1 gap-6 sm:gap-7 lg:grid-cols-12">
          {services.map((svc, index) => {
            const isLead = index === 0;
            return (
              <article
                key={svc.id}
                className={`group flex flex-col overflow-hidden rounded-2xl bg-atelier-surface transition-colors hover:border-atelier-brass/55 ${
                  isLead
                    ? 'stitched-border shadow-atelier lg:col-span-12 lg:grid lg:grid-cols-12'
                    : 'atelier-panel lg:col-span-6'
                }`}
              >
                <div
                  className={`relative overflow-hidden bg-atelier-elevated ${
                    isLead ? 'aspect-[16/10] lg:col-span-7 lg:aspect-auto lg:min-h-[390px]' : 'aspect-[16/10]'
                  }`}
                >
                  <img
                    src={svc.cover_image_url || '/assets/services/service-sofa-luxury.png'}
                    alt={svc.title_vi}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <div className="absolute left-3 top-3 sm:left-3.5 sm:top-3.5 flex flex-wrap gap-1.5 sm:gap-2">
                    <span className="rounded-lg bg-atelier-bg/90 px-2.5 py-1 text-[11px] sm:text-xs font-medium text-atelier-ivory backdrop-blur-sm border brass-hairline shadow-sm">
                      Bảo hành {svc.warranty_months} tháng
                    </span>
                    <span className="rounded-lg bg-atelier-bg/90 px-2.5 py-1 text-[11px] sm:text-xs font-medium text-atelier-brass backdrop-blur-sm border brass-hairline shadow-sm">
                      Hoàn thiện: {svc.turnaround_days}
                    </span>
                  </div>
                </div>

                <div
                  className={`flex flex-1 flex-col justify-between p-5 sm:p-7 ${
                    isLead ? 'lg:col-span-5 lg:p-8' : ''
                  }`}
                >
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-atelier-ivory sm:text-3xl">
                      {svc.title_vi}
                    </h3>
                    <p className="mt-1.5 text-xs font-medium text-atelier-brass">
                      {svc.subtitle_vi}
                    </p>
                    <p className="mt-3 text-sm text-atelier-muted">{svc.summary_vi}</p>

                    <ul className="mt-4 space-y-2 text-sm text-atelier-ivory/90">
                      {(svc.highlights ?? []).slice(0, 3).map((hl) => (
                        <li key={hl} className="flex items-start gap-2.5">
                          <Check
                            className="mt-1 h-4 w-4 shrink-0 text-atelier-brass"
                            aria-hidden="true"
                          />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 border-t brass-hairline pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-xs text-atelier-muted">Chi phí xưởng tham khảo từ</span>
                        <p className="font-display text-2xl font-bold tabular-nums text-atelier-brass">
                          {formatVnd(svc.price_from_vnd)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveDetail(svc)}
                        className="min-h-[44px] rounded-xl border brass-hairline bg-atelier-elevated px-3.5 py-2 text-xs font-semibold text-atelier-ivory hover:border-atelier-brass transition-colors"
                      >
                        Xem bảng giá &amp; chi tiết
                      </button>
                    </div>

                    <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => onSelectServiceForQuote(svc)}
                        className="flex-1 min-h-[46px] rounded-xl bg-atelier-brass px-4 py-2.5 text-sm font-semibold text-atelier-bg hover:bg-[#d6b47c] transition-colors"
                      >
                        Báo giá hạng mục này
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpen3dPreset(svc.model_3d_preset)}
                        className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border brass-hairline bg-atelier-bg px-4 py-2.5 text-xs sm:text-sm font-medium text-atelier-ivory hover:border-atelier-brass transition-colors"
                      >
                        <Box className="h-4 w-4 shrink-0 text-atelier-brass" aria-hidden="true" />
                        <span>Mô hình 3D</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Service Detail & Pricing Modal */}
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
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border brass-hairline bg-atelier-bg text-atelier-ivory hover:border-atelier-brass"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 text-sm text-atelier-muted">{activeDetail.description_vi}</p>

            <div className="mt-5 flex flex-wrap gap-4 rounded-xl bg-atelier-bg/70 p-4 border brass-hairline text-xs text-atelier-ivory">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-atelier-brass" />
                Bảo hành chính thức: <strong>{activeDetail.warranty_months} tháng</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="h-4 w-4 text-atelier-brass" />
                Thời gian thi công: <strong>{activeDetail.turnaround_days}</strong>
              </span>
            </div>

            {activeDetail.pricing_tiers && activeDetail.pricing_tiers.length > 0 && (
              <div className="mt-6">
                <h4 className="font-display text-xl font-semibold text-atelier-ivory">
                  Các gói chất liệu &amp; khoảng giá tại xưởng
                </h4>
                <div className="mt-3 space-y-2.5">
                  {activeDetail.pricing_tiers.map((tier) => (
                    <div
                      key={tier.tier}
                      className="flex flex-col justify-between gap-1 rounded-xl bg-atelier-elevated p-4 border brass-hairline sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-sm font-semibold text-atelier-ivory">{tier.tier}</p>
                        <p className="text-xs text-atelier-muted">Bảo hành: {tier.warranty}</p>
                      </div>
                      <p className="font-display text-xl font-bold text-atelier-brass">
                        {tier.range}
                      </p>
                    </div>
                  ))}
                </div>
                <p className="mt-2.5 text-xs text-atelier-muted">{activeDetail.price_note_vi}</p>
              </div>
            )}

            <div className="mt-6">
              <h4 className="font-display text-xl font-semibold text-atelier-ivory">
                Quy chuẩn kỹ thuật thực hiện
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-atelier-ivory/90">
                {(activeDetail.highlights ?? []).map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-atelier-brass" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-col gap-3 border-t brass-hairline pt-5 sm:flex-row">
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
                className="min-h-[46px] rounded-xl border brass-hairline bg-atelier-bg px-5 py-2.5 text-sm font-medium text-atelier-ivory hover:border-atelier-brass"
              >
                Thử chất liệu trên ghế 3D
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
