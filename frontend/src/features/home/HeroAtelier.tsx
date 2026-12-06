import { Box, CheckCircle2, MessageCircle, PhoneCall } from 'lucide-react';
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

  return (
    <section
      id="trang-chu"
      className="relative overflow-hidden border-b brass-hairline bg-atelier-bg pt-7 pb-12 sm:pt-12 sm:pb-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Column (5 cols) */}
          <div className="lg:col-span-5">
            <p className="inline-flex max-w-full items-center gap-2 rounded-full border brass-hairline bg-atelier-surface/90 px-3.5 py-1.5 text-xs font-medium text-atelier-brass">
              <span className="truncate">{hero.eyebrow}</span>
            </p>

            <h1 className="mt-4 sm:mt-5 font-display text-[2.15rem] font-semibold text-atelier-ivory sm:text-5xl lg:text-[3.1rem] xl:text-[3.35rem]">
              {hero.headline}
            </h1>

            <p className="mt-4 sm:mt-5 text-[15px] sm:text-base lg:text-[17px] text-atelier-muted">
              {hero.subheadline}
            </p>

            {/* Primary Craftsmanship Actions */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a
                href="#bao-gia"
                className="inline-flex min-h-[50px] items-center justify-center rounded-xl bg-atelier-brass px-6 py-3 text-sm font-semibold text-atelier-bg hover:bg-[#d6b47c] transition-colors"
              >
                {hero.primary_cta}
              </a>

              <a
                href="#phong-thu-3d"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border brass-hairline bg-atelier-surface px-5 py-3 text-sm font-medium text-atelier-ivory hover:border-atelier-brass transition-colors"
              >
                <Box className="h-4 w-4 shrink-0 text-atelier-brass" aria-hidden="true" />
                <span>{hero.secondary_cta}</span>
              </a>
            </div>

            {/* Direct Master Craftsman Contact Strip */}
            <div className="mt-6 rounded-2xl bg-atelier-surface/90 p-4 atelier-panel">
              <p className="text-xs leading-relaxed text-atelier-muted">
                Tư vấn trực tiếp cùng <strong className="text-atelier-ivory">{settings.owner_name}</strong>{' '}
                (Gửi ảnh ghế qua Zalo nhận báo giá sơ bộ sau 10 phút):
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
                <a
                  href={buildTelHref(hl1.number)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border brass-hairline bg-atelier-elevated px-3 py-2 text-sm font-semibold tabular-nums text-atelier-ivory hover:border-atelier-brass hover:text-atelier-brass transition-colors"
                >
                  <PhoneCall className="h-4 w-4 shrink-0 text-atelier-brass" aria-hidden="true" />
                  <span>{hl1.display}</span>
                </a>
                <a
                  href={buildTelHref(hl2.number)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border brass-hairline bg-atelier-elevated px-3 py-2 text-sm font-semibold tabular-nums text-atelier-ivory hover:border-atelier-brass hover:text-atelier-brass transition-colors"
                >
                  <PhoneCall className="h-4 w-4 shrink-0 text-atelier-brass" aria-hidden="true" />
                  <span>{hl2.display}</span>
                </a>
                <a
                  href={buildZaloHref(hl1.number)}
                  target="_blank"
                  rel="noreferrer"
                  className="col-span-2 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-atelier-leather/60 bg-atelier-leather/20 px-4 py-2 text-sm font-semibold text-atelier-ivory hover:bg-atelier-leather/35 transition-colors"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-atelier-brass" aria-hidden="true" />
                  <span>Nhắn Zalo ngay</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Signature Atelier Frame (7 cols) — Unobstructed Studio Photo + Integrated Swatch Tray */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl bg-atelier-surface p-2.5 sm:p-3.5 shadow-atelier stitched-border">
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-atelier-elevated">
                <img
                  src={hero.hero_image_url || '/assets/hero/atelier-hero-sofa.png'}
                  alt="Không gian xưởng chế tác và sofa da bò Ý thủ công của Mr. Thuận tại Bình Dương"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-atelier-bg/75 to-transparent" />
                <span className="pointer-events-none absolute bottom-3 left-3 hidden sm:inline-flex items-center gap-1.5 rounded-lg border brass-hairline bg-atelier-bg/85 px-3 py-1 text-[11px] font-medium text-atelier-ivory backdrop-blur-sm">
                  Chế tác thủ công trực tiếp tại xưởng Bình Dương
                </span>
              </div>

              {/* Integrated Bottom Swatch Tray Launching 3D Customizer (Never covers sofa photo) */}
              <div className="mt-2.5 sm:mt-3 flex flex-col justify-between gap-3 rounded-xl border brass-hairline bg-atelier-bg/95 p-3.5 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-atelier-brass">
                    Thử trực tiếp chất liệu trên mô hình 3D 360°
                  </p>
                  <p className="mt-0.5 text-xs text-atelier-muted">
                    Chạm chọn mẫu da/vải để xoay 360° &amp; phóng cận đường kim mũi chỉ
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2.5">
                  {featuredMaterials.slice(0, 4).map((mat) => (
                    <button
                      key={mat.id}
                      type="button"
                      onClick={() => onLaunch3dWithMaterial(mat)}
                      title={`${mat.name_vi} (${mat.color_name_vi})`}
                      aria-label={`Xem mô hình 3D với chất liệu ${mat.name_vi}`}
                      className="group relative flex h-11 w-11 items-center justify-center rounded-full border-2 border-atelier-ivory/35 ring-1 ring-black/50 hover:border-atelier-brass transition-transform hover:scale-105"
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

        {/* Architectural Stats & Trust Bar */}
        <div className="mt-10 sm:mt-14 grid grid-cols-1 gap-4 rounded-2xl bg-atelier-surface/80 p-5 sm:p-7 atelier-panel sm:grid-cols-3 sm:gap-8">
          {(hero.stats ?? []).map((stat) => (
            <div
              key={stat.label}
              className="flex items-start gap-3.5 border-b brass-hairline pb-4 last:border-b-0 last:pb-0 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-6 last:sm:border-r-0"
            >
              <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-atelier-brass" aria-hidden="true" />
              <div>
                <p className="font-display text-3xl font-bold tabular-nums text-atelier-ivory">
                  {stat.value}
                </p>
                <p className="mt-0.5 text-sm text-atelier-muted">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
