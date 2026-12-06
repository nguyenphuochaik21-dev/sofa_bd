import { Menu, PhoneCall, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import type { SiteSettings } from '../../types/domain';
import { buildTelHref } from '../../utils/format';

interface NavbarProps {
  settings: SiteSettings;
  onOpen3dStudio: () => void;
}

const NAV_ITEMS = [
  { label: 'Tay nghề', mobileLabel: 'Tay nghề Mr. Thuận', href: '#tay-nghe' },
  { label: 'Dịch vụ', mobileLabel: 'Dịch vụ chế tác', href: '#dich-vu' },
  { label: 'Trước & Sau', mobileLabel: 'Đối chiếu Trước & Sau', href: '#truoc-sau' },
  { label: 'Mẫu da & Vải', mobileLabel: 'Quyển mẫu da & Vải', href: '#chat-lieu' },
  { label: 'Phòng thử 3D', mobileLabel: 'Phòng thử chất liệu 3D', href: '#phong-thu-3d' },
  { label: 'Công trình', mobileLabel: 'Công trình thực tế', href: '#cong-trinh' },
];

export function Navbar({ settings, onOpen3dStudio }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const primaryHotline = settings.hotlines[0] ?? {
    number: '0985648122',
    display: '0985.648.122',
  };

  return (
    <header className="sticky top-0 z-40 border-b brass-hairline bg-atelier-bg/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Monogram & Name */}
        <a
          href="#trang-chu"
          className="group flex min-w-0 items-center gap-2.5 sm:gap-3 text-left"
          aria-label={settings.brand_name}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-atelier-surface stitched-border text-atelier-brass font-display text-2xl font-bold transition-colors group-hover:border-atelier-brass">
            T
          </span>
          <div className="min-w-0">
            <span className="block truncate font-display text-[1.08rem] sm:text-lg font-semibold tracking-tight text-atelier-ivory">
              {settings.brand_name}
            </span>
            <span className="flex items-center gap-1 text-[11px] text-atelier-muted">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-atelier-brass" aria-hidden="true" />
              <span className="truncate">Nghệ nhân: {settings.owner_name}</span>
            </span>
          </div>
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-7" aria-label="Điều hướng chính">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={
                item.href === '#phong-thu-3d'
                  ? () => {
                      onOpen3dStudio();
                    }
                  : undefined
              }
              className="relative whitespace-nowrap py-2 text-[13px] xl:text-sm font-medium text-atelier-muted hover:text-atelier-ivory transition-colors after:absolute after:inset-x-0 after:bottom-0.5 after:h-[1.5px] after:origin-left after:scale-x-0 after:bg-atelier-brass after:transition-transform hover:after:scale-x-100"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex shrink-0 items-center gap-2.5">
          <a
            href={buildTelHref(primaryHotline.number)}
            className="inline-flex min-h-[42px] shrink-0 whitespace-nowrap items-center gap-2 rounded-xl border brass-hairline bg-atelier-surface px-3.5 py-2 text-xs font-semibold tabular-nums text-atelier-ivory hover:border-atelier-brass transition-colors"
          >
            <PhoneCall className="h-3.5 w-3.5 text-atelier-brass" aria-hidden="true" />
            <span>{primaryHotline.display}</span>
          </a>
          <a
            href="#bao-gia"
            className="inline-flex min-h-[42px] shrink-0 whitespace-nowrap items-center justify-center rounded-xl bg-atelier-brass px-4 py-2 text-xs font-semibold text-atelier-bg hover:bg-[#d6b47c] transition-colors"
          >
            Nhận báo giá tận nơi
          </a>
        </div>

        {/* Mobile / Tablet Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border brass-hairline bg-atelier-surface text-atelier-ivory lg:hidden"
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t brass-hairline bg-atelier-surface/98 px-4 py-5 backdrop-blur-md lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Điều hướng di động">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => {
                  setMobileOpen(false);
                  if (item.href === '#phong-thu-3d') onOpen3dStudio();
                }}
                className="rounded-xl px-3.5 py-3 text-base font-medium text-atelier-ivory hover:bg-atelier-elevated transition-colors"
              >
                {item.mobileLabel}
              </a>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-1 gap-2.5 pt-4 border-t brass-hairline sm:grid-cols-2">
            <a
              href={buildTelHref(primaryHotline.number)}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border brass-hairline bg-atelier-bg px-4 py-2.5 text-sm font-semibold tabular-nums text-atelier-ivory"
            >
              <PhoneCall className="h-4 w-4 text-atelier-brass" aria-hidden="true" />
              <span>Gọi {primaryHotline.display}</span>
            </a>
            <a
              href="#bao-gia"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[46px] items-center justify-center rounded-xl bg-atelier-brass px-4 py-2.5 text-sm font-semibold text-atelier-bg"
            >
              Đặt lịch xem mẫu da miễn phí
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
