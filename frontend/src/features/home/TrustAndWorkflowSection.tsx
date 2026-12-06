import { Award, Compass, Hammer, ShieldCheck } from 'lucide-react';
import type { SiteSettings } from '../../types/domain';

interface TrustAndWorkflowSectionProps {
  settings: SiteSettings;
}

const PILLAR_ICONS = [Hammer, Compass, ShieldCheck, Award];

export function TrustAndWorkflowSection({ settings }: TrustAndWorkflowSectionProps) {
  return (
    <section
      id="tay-nghe"
      className="bg-atelier-linen py-14 text-atelier-espressoInk sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Concise Craftsman Commitment Header */}
        <div className="max-w-3xl">
          <p className="text-xs sm:text-sm font-semibold text-[#8A4B29]">
            Cam kết trực tiếp từ {settings.owner_name} • Miễn phí mang quyển mẫu tận nhà
          </p>
          <h2 className="mt-1.5 font-display text-3xl font-semibold text-atelier-espressoInk sm:text-4xl">
            Làm kỹ từ khung sườn bên trong trước khi căng tấm da bên ngoài
          </h2>
        </div>

        {/* 4 Scannable Direct-Workshop Pillars */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {settings.warranty_badges.map((badge, idx) => {
            const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
            return (
              <article
                key={badge.title}
                className="flex items-start gap-3.5 rounded-2xl bg-[#FAF6EF] p-5 atelier-panel-light"
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-atelier-bg text-atelier-brass">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-xl font-semibold leading-snug text-atelier-espressoInk">
                    {badge.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#5A4D44] line-clamp-3">
                    {badge.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        {/* Clean 4-Step Horizontal Sequence (01 -> 04) */}
        <div className="mt-8 rounded-2xl bg-[#EAE2D3]/75 p-5 sm:p-7 stitched-border-dark">
          <p className="text-xs font-semibold text-[#8A4B29]">
            Quy trình phục hồi 4 bước gọn nhẹ tại Bình Dương &amp; vùng lân cận
          </p>

          <ol className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {settings.workflow_steps.map((item) => (
              <li
                key={item.step}
                className="rounded-xl bg-[#FAF6EF] p-4 atelier-panel-light"
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-display text-3xl font-bold tabular-nums leading-none text-[#9E5A34]">
                    {item.step}
                  </span>
                  <span className="h-px flex-1 bg-[#9E5A34]/20" aria-hidden="true" />
                </div>
                <h4 className="mt-2 font-display text-lg font-semibold leading-snug text-atelier-espressoInk">
                  {item.title}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-[#5A4D44] line-clamp-3">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
