import { Box, CheckCircle2, MessageCircle, PhoneCall } from 'lucide-react';
import { useState } from 'react';
import type { MaterialItem, SiteSettings } from '../../types/domain';
import { buildTelHref, buildZaloHref } from '../../utils/format';

interface HeroAtelierProps {
  settings: SiteSettings;
  featuredMaterials: MaterialItem[];
  onLaunch3dWithMaterial: (material: MaterialItem) => void;
}

export function HeroAtelier({
  settings,
  featuredMaterials,
  onLaunch3dWithMaterial,
}: HeroAtelierProps) {
  const hero = settings.hero_content;
  const hl1 = settings.hotlines[0] ?? { number: '0985648122', display: '0985.648.122' };
  const hl2 = settings.hotlines[1] ?? { number: '0974173066', display: '0974.173.066' };
  const quickSwatches = featuredMaterials.slice(0, 4);
  const [hoveredMat, setHoveredMat] = useState<MaterialItem | null>(null);
  const activeHintMat = hoveredMat ?? quickSwatches[0];

  return (
    <section
      id="trang-chu"
      className="relative overflow-hidden border-b brass-hairline bg-atelier-bg pt-7 pb-12 sm:pt-12 sm:pb-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Column — Calm, Clear & Focused (5 cols) */}
          <div className="lg:col-span-5">
            <p className="inline-flex max-w-full items-center gap-2 rounded-full border brass-hairline bg-atelier-surface/90 px-3.5 py-1 text-xs font-medium text-atelier-brass">
              <span className="truncate">{hero.eyebrow}</span>
            </p>

            <h1 className="mt-4 font-display text-[2.1rem] font-semibold text-atelier-ivory sm:text-5xl lg:text-[3.05rem]">
              {hero.headline}
            </h1>

            <p className="mt-4 text-[15px] leading-relaxed text-atelier-muted sm:text-base line-clamp-3">
              {hero.subheadline}
            </p>

            {/* Single Primary + Single Secondary CTA */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href="#bao-gia"
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-atelier-brass px-6 py-3 text-sm font-semibold text-atelier-bg hover:bg-[#d6b47c] transition-colors"
              >
                {hero.primary_cta}
              </a>

              <a
                href="#phong-thu-3d"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border brass-hairline bg-atelier-surface px-5 py-3 text-sm font-medium text-atelier-ivory hover:border-atelier-brass transition-colors"
              >
                <Box className="h-4 w-4 shrink-0 text-atelier-brass" aria-hidden="true" />
                <span>Phòng thử da 3D</span>
              </a>
            </div>

            {/* Minimalist Direct Hotline Strip (Uncluttered, 1-click Call & Zalo) */}
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t brass-hairline pt-4 text-xs text-atelier-muted">
              <span>Gọi / Zalo {settings.owner_name}:</span>
              <a
                href={buildTelHref(hl1.number)}
                className="inline-flex min-h-[36px] items-center gap-1.5 font-semibold tabular-nums text-atelier-ivory hover:text-atelier-brass transition-colors"
              >
                <PhoneCall className="h-3.5 w-3.5 text-atelier-brass" aria-hidden="true" />
                <span>{hl1.display}</span>
              </a>
              <a
                href={buildTelHref(hl2.number)}
                className="inline-flex min-h-[36px] items-center gap-1.5 font-semibold tabular-nums text-atelier-ivory hover:text-atelier-brass transition-colors"
              >
                <PhoneCall className="h-3.5 w-3.5 text-atelier-brass" aria-hidden="true" />
                <span>{hl2.display}</span>
              </a>
              <a
                href={buildZaloHref(hl1.number)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-atelier-leather/55 bg-atelier-leather/20 px-3 py-1 font-semibold text-atelier-ivory hover:bg-atelier-leather/35 transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5 text-atelier-brass" aria-hidden="true" />
                <span>Gửi ảnh qua Zalo</span>
              </a>
            </div>
          </div>

          {/* Right Signature Showcase Frame (7 cols) */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl bg-atelier-surface p-2.5 sm:p-3 shadow-atelier stitched-border">
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-atelier-elevated">
                <img
                  src={hero.hero_image_url || '/assets/hero/atelier-hero-sofa.png'}
                  alt="Không gian xưởng chế tác và sofa da bò Ý thủ công của Mr. Thuận tại Bình Dương"
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Clean Interactive 3D Material Quick-Picker */}
              <div className="mt-2.5 flex flex-col justify-between gap-3 rounded-xl border brass-hairline bg-atelier-bg/95 px-4 py-3 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-atelier-brass">
                    Ướm thử nhanh chất liệu trên ghế 3D 360°
                  </p>
                  <p className="mt-0.5 truncate text-xs text-atelier-muted">
                    {activeHintMat
                      ? `Chạm xem mẫu: ${activeHintMat.name_vi}`
                      : 'Chạm chọn màu da bên cạnh để xoay xem chi tiết'}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2.5">
                  {quickSwatches.map((mat) => (
                    <button
                      key={mat.id}
                      type="button"
                      onMouseEnter={() => setHoveredMat(mat)}
                      onFocus={() => setHoveredMat(mat)}
                      onClick={() => onLaunch3dWithMaterial(mat)}
                      title={`${mat.name_vi} (${mat.color_name_vi})`}
                      aria-label={`Xem mô hình 3D với chất liệu ${mat.name_vi}`}
                      className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-atelier-ivory/35 ring-1 ring-black/50 hover:border-atelier-brass transition-transform hover:scale-105"
                      style={{ backgroundColor: mat.color_hex }}
                    >
                      <span className="sr-only">{mat.name_vi}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Slim, Scannable 3-Stat Trust Bar */}
        <div className="mt-10 grid grid-cols-1 gap-4 rounded-2xl bg-atelier-surface/70 px-5 py-5 atelier-panel sm:grid-cols-3 sm:gap-8 sm:px-7">
          {(hero.stats ?? []).map((stat) => (
            <div
              key={stat.label}
              className="flex items-center gap-3.5 border-b brass-hairline pb-3.5 last:border-b-0 last:pb-0 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-6 last:sm:border-r-0"
            >
              <CheckCircle2 className="h-5 w-5 shrink-0 text-atelier-brass" aria-hidden="true" />
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold tabular-nums leading-tight text-atelier-ivory">
                  {stat.value}
                </p>
                <p className="text-xs sm:text-sm text-atelier-muted">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
