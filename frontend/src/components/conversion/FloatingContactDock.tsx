import { MessageCircle, PhoneCall, Sparkles } from 'lucide-react';
import type { SiteSettings } from '../../types/domain';
import { buildTelHref, buildZaloHref } from '../../utils/format';

interface FloatingContactDockProps {
  settings: SiteSettings;
}

export function FloatingContactDock({ settings }: FloatingContactDockProps) {
  const hl1 = settings.hotlines[0] ?? {
    number: '0985648122',
    display: '0985.648.122',
    zalo: true,
    label: 'Mr. Thuận',
  };
  const hl2 = settings.hotlines[1] ?? {
    number: '0974173066',
    display: '0974.173.066',
    zalo: true,
    label: 'Xưởng',
  };

  return (
    <>
      {/* Desktop Right-Edge Compact Atelier Quick-Action Rail (Never obscures page cards) */}
      <aside
        aria-label="Liên hệ nhanh Mr. Thuận qua Điện thoại và Zalo"
        className="fixed bottom-5 right-4 z-40 hidden md:flex flex-col gap-2 rounded-2xl bg-atelier-bg/95 p-1.5 shadow-atelier atelier-panel backdrop-blur-md"
      >
        <a
          href={buildZaloHref(hl1.number)}
          target="_blank"
          rel="noreferrer"
          aria-label={`Zalo Mr. Thuận ${hl1.display}`}
          className="group relative flex h-11 w-11 items-center justify-center rounded-xl bg-atelier-leather text-white hover:brightness-110 transition-all"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span className="pointer-events-none absolute right-full mr-2.5 hidden whitespace-nowrap rounded-xl border brass-hairline bg-atelier-bg/95 px-3 py-1.5 text-left text-xs text-atelier-ivory shadow-atelier group-hover:block group-focus-visible:block">
            <strong className="block font-semibold text-atelier-brass">Zalo Mr. Thuận</strong>
            <span className="text-[11px] tabular-nums text-atelier-muted">{hl1.display}</span>
          </span>
        </a>

        <a
          href={buildZaloHref(hl2.number)}
          target="_blank"
          rel="noreferrer"
          aria-label={`Zalo Xưởng ${hl2.display}`}
          className="group relative flex h-11 w-11 items-center justify-center rounded-xl border brass-hairline bg-atelier-surface text-atelier-brass hover:border-atelier-brass transition-colors"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span className="pointer-events-none absolute right-full mr-2.5 hidden whitespace-nowrap rounded-xl border brass-hairline bg-atelier-bg/95 px-3 py-1.5 text-left text-xs text-atelier-ivory shadow-atelier group-hover:block group-focus-visible:block">
            <strong className="block font-semibold text-atelier-ivory">Zalo Xưởng</strong>
            <span className="text-[11px] tabular-nums text-atelier-muted">{hl2.display}</span>
          </span>
        </a>

        <a
          href={buildTelHref(hl1.number)}
          aria-label={`Gọi Mr. Thuận ${hl1.display}`}
          className="group relative flex h-11 w-11 items-center justify-center rounded-xl bg-atelier-brass text-atelier-bg hover:bg-[#d6b47c] transition-colors"
        >
          <PhoneCall className="h-4 w-4" aria-hidden="true" />
          <span className="pointer-events-none absolute right-full mr-2.5 hidden whitespace-nowrap rounded-xl border brass-hairline bg-atelier-bg/95 px-3 py-1.5 text-left text-xs text-atelier-ivory shadow-atelier group-hover:block group-focus-visible:block">
            <strong className="block font-bold tabular-nums text-atelier-brass">{hl1.display}</strong>
            <span className="text-[11px] text-atelier-muted">Gọi trực tiếp Mr. Thuận</span>
          </span>
        </a>
      </aside>

      {/* Mobile Thumb-Friendly Sticky Conversion Bar (>= 48px targets, proportional columns) */}
      <div
        role="region"
        aria-label="Thanh gọi điện và nhắn Zalo nhanh trên di động"
        className="fixed inset-x-0 bottom-0 z-40 border-t brass-hairline bg-atelier-bg/95 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-[1.22fr_1.22fr_0.82fr_0.78fr] gap-1.5">
          <a
            href={buildTelHref(hl1.number)}
            className="flex min-h-[48px] flex-col items-center justify-center rounded-xl bg-atelier-brass px-1.5 py-1 text-center text-atelier-bg"
          >
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold leading-none opacity-85">
              <PhoneCall className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Mr. Thuận</span>
            </span>
            <span className="mt-1 text-[11px] font-bold tracking-tight tabular-nums leading-none">
              {hl1.display}
            </span>
          </a>

          <a
            href={buildTelHref(hl2.number)}
            className="flex min-h-[48px] flex-col items-center justify-center rounded-xl border brass-hairline bg-atelier-surface px-1.5 py-1 text-center text-atelier-ivory"
          >
            <span className="inline-flex items-center gap-1 text-[10px] font-medium leading-none text-atelier-muted">
              <PhoneCall className="h-3 w-3 shrink-0 text-atelier-brass" aria-hidden="true" />
              <span>Xưởng</span>
            </span>
            <span className="mt-1 text-[11px] font-semibold tracking-tight tabular-nums leading-none">
              {hl2.display}
            </span>
          </a>

          <a
            href={buildZaloHref(hl1.number)}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-[48px] flex-col items-center justify-center rounded-xl border border-atelier-leather/55 bg-atelier-leather/20 px-1.5 py-1 text-center text-atelier-ivory"
          >
            <MessageCircle className="h-4 w-4 text-atelier-brass" aria-hidden="true" />
            <span className="mt-1 text-[10.5px] font-semibold leading-none">Chat Zalo</span>
          </a>

          <a
            href="#bao-gia"
            className="flex min-h-[48px] flex-col items-center justify-center rounded-xl border brass-hairline bg-atelier-elevated px-1.5 py-1 text-center text-atelier-ivory"
          >
            <Sparkles className="h-4 w-4 text-atelier-brass" aria-hidden="true" />
            <span className="mt-1 text-[10.5px] font-semibold leading-none">Báo Giá</span>
          </a>
        </div>
      </div>
    </>
  );
}
