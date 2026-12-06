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
      className="bg-atelier-linen py-16 text-atelier-espressoInk sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Craftsman Personal Commitment Header */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-sm font-semibold text-[#8A4B29]">
              Bảo chứng tay nghề trực tiếp từ {settings.owner_name}
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-atelier-espressoInk sm:text-4xl lg:text-5xl">
              Làm kỹ từ phần khung khuất mắt trước khi căng tấm da bên ngoài
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base text-[#5A4D44]">
              {settings.craftsman_bio}
            </p>
          </div>
        </div>

        {/* 4 Direct-Workshop Trust Pillars */}
        <div className="mt-10 sm:mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-5">
          {settings.warranty_badges.map((badge, idx) => {
            const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
            return (
              <article
                key={badge.title}
                className="flex flex-col rounded-2xl bg-[#FAF6EF] p-6 atelier-panel-light transition-colors hover:border-[#9E5A34]/35"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-atelier-bg text-atelier-brass shadow-sm">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-2xl font-semibold text-atelier-espressoInk">
                  {badge.title}
                </h3>
                <p className="mt-2 text-sm text-[#5A4D44]">{badge.description}</p>
              </article>
            );
          })}
        </div>

        {/* Authentic 4-Step Restoration Sequence (01 -> 04) */}
        <div className="mt-14 sm:mt-16 rounded-2xl bg-[#EAE2D3]/80 p-6 sm:p-10 stitched-border-dark">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold text-[#8A4B29]">
                Quy trình làm việc minh bạch 4 bước
              </p>
              <h3 className="mt-1 font-display text-3xl font-semibold text-atelier-espressoInk sm:text-4xl">
                Thuận tiện tận nhà tại Bình Dương &amp; các tỉnh lân cận
              </h3>
            </div>
            <p className="inline-flex self-start sm:self-auto items-center rounded-full bg-[#FAF6EF] px-3.5 py-1.5 text-xs font-semibold text-[#8A4B29] border border-[#1C1512]/10">
              Miễn phí 100% chi phí mang mẫu khảo sát tận nơi
            </p>
          </div>

          <ol className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {settings.workflow_steps.map((item) => (
              <li
                key={item.step}
                className="relative flex flex-col justify-between rounded-xl bg-[#FAF6EF] p-5 atelier-panel-light"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-display text-4xl font-bold tabular-nums leading-none text-[#9E5A34]">
                      {item.step}
                    </span>
                    <span className="h-px flex-1 bg-[#9E5A34]/20" aria-hidden="true" />
                  </div>
                  <h4 className="mt-3 font-display text-xl font-semibold text-atelier-espressoInk">
                    {item.title}
                  </h4>
                  <p className="mt-2 text-sm text-[#5A4D44]">{item.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
