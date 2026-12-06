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
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {settings.warranty_badges.map((badge, idx) => {
            const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
            return (
              <article
                key={badge.title}
                className="rounded-2xl bg-[#FAF6EF] p-6 shadow-linenCard stitched-border-dark"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-atelier-bg text-atelier-brass">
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
        <div className="mt-16 rounded-2xl bg-[#EAE2D3]/75 p-6 sm:p-10 border border-[#1C1512]/12">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold text-[#8A4B29]">
                Quy trình làm việc minh bạch 4 bước
              </p>
              <h3 className="mt-1 font-display text-3xl font-semibold text-atelier-espressoInk sm:text-4xl">
                Thuận tiện tận nhà tại Bình Dương &amp; các tỉnh lân cận
              </h3>
            </div>
            <p className="text-sm font-medium text-[#5A4D44]">
              Miễn phí 100% chi phí mang mẫu khảo sát tận nơi
            </p>
          </div>

          <ol className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {settings.workflow_steps.map((item) => (
              <li
                key={item.step}
                className="relative flex flex-col justify-between rounded-xl bg-[#FAF6EF] p-5 border border-[#1C1512]/10"
              >
                <div>
                  <span className="font-display text-4xl font-bold text-[#9E5A34]">
                    {item.step}
                  </span>
                  <h4 className="mt-2 font-display text-xl font-semibold text-atelier-espressoInk">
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
