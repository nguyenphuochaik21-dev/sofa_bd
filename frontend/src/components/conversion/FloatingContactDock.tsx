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
      {/* Desktop Right-Edge Sleek Atelier Quick-Action Dock */}
      <aside
        aria-label="Liên hệ nhanh Mr. Thuận qua Điện thoại và Zalo"
        className="fixed bottom-5 right-5 z-40 hidden md:flex flex-col gap-2 rounded-2xl bg-[#14100E]/95 p-2 shadow-atelier stitched-border backdrop-blur-md"
      >
        <a
          href={buildZaloHref(hl1.number)}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-[42px] items-center gap-2.5 rounded-xl bg-[#211A16] px-3 py-1.5 text-left text-xs text-atelier-ivory hover:border-atelier-brass border border-transparent transition-colors"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#9E5A34] text-white">
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span>
            <strong className="block text-xs font-semibold">Zalo Mr. Thuận</strong>
            <span className="text-[11px] text-atelier-muted">{hl1.display}</span>
          </span>
        </a>

        <a
          href={buildZaloHref(hl2.number)}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-[42px] items-center gap-2.5 rounded-xl bg-[#211A16] px-3 py-1.5 text-left text-xs text-atelier-ivory hover:border-atelier-brass border border-transparent transition-colors"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#14100E] border brass-hairline text-atelier-brass">
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span>
            <strong className="block text-xs font-semibold">Zalo Xưởng</strong>
            <span className="text-[11px] text-atelier-muted">{hl2.display}</span>
          </span>
        </a>

        <a
          href={buildTelHref(hl1.number)}
          className="flex min-h-[44px] items-center gap-2.5 rounded-xl bg-[#C8A46B] px-3.5 py-2 text-left text-xs text-[#14100E] hover:bg-[#d6b47c] transition-colors"
        >
          <PhoneCall className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            <strong className="block text-xs font-bold">{hl1.display}</strong>
            <span className="text-[11px] font-medium opacity-85">Gọi Mr. Thuận</span>
          </span>
        </a>
      </aside>

      {/* Mobile Thumb-Friendly Sticky Conversion Bar (>= 48px targets) */}
      <div
        role="region"
        aria-label="Thanh gọi điện và nhắn Zalo nhanh trên di động"
        className="fixed inset-x-0 bottom-0 z-40 border-t brass-hairline bg-[#14100E]/95 px-2.5 py-2 backdrop-blur-md md:hidden"
      >
        <div className="grid grid-cols-4 gap-1.5">
          <a
            href={buildTelHref(hl1.number)}
            className="flex min-h-[48px] flex-col items-center justify-center rounded-lg bg-atelier-brass px-1.5 py-1 text-center text-atelier-bg"
          >
            <PhoneCall className="h-4 w-4" aria-hidden="true" />
            <span className="mt-0.5 text-[11px] font-bold leading-tight">0985.648.122</span>
          </a>

          <a
            href={buildTelHref(hl2.number)}
            className="flex min-h-[48px] flex-col items-center justify-center rounded-lg border brass-hairline bg-atelier-surface px-1.5 py-1 text-center text-atelier-ivory"
          >
            <PhoneCall className="h-4 w-4 text-atelier-brass" aria-hidden="true" />
            <span className="mt-0.5 text-[11px] font-semibold leading-tight">0974.173.066</span>
          </a>

          <a
            href={buildZaloHref(hl1.number)}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-[48px] flex-col items-center justify-center rounded-lg border border-atelier-leather/60 bg-atelier-leather/25 px-1.5 py-1 text-center text-atelier-ivory"
          >
            <MessageCircle className="h-4 w-4 text-atelier-brass" aria-hidden="true" />
            <span className="mt-0.5 text-[11px] font-semibold leading-tight">Chat Zalo</span>
          </a>

          <a
            href="#bao-gia"
            className="flex min-h-[48px] flex-col items-center justify-center rounded-lg border brass-hairline bg-atelier-elevated px-1.5 py-1 text-center text-atelier-ivory"
          >
            <Sparkles className="h-4 w-4 text-atelier-brass" aria-hidden="true" />
            <span className="mt-0.5 text-[11px] font-semibold leading-tight">Báo Giá</span>
          </a>
        </div>
      </div>
    </>
  );
}
