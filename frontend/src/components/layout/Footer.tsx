import { Clock, Lock, MapPin, PhoneCall, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { SiteSettings } from '../../types/domain';
import { buildTelHref, buildZaloHref } from '../../utils/format';

interface FooterProps {
  settings: SiteSettings;
}

export function Footer({ settings }: FooterProps) {
  return (
    <footer className="border-t brass-hairline bg-[#0F0C0A] pb-28 pt-16 text-atelier-muted md:pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-atelier-surface stitched-border font-display text-xl font-bold text-atelier-brass">
                T
              </span>
              <div>
                <p className="font-display text-2xl font-semibold text-atelier-ivory">
                  {settings.brand_name}
                </p>
                <p className="text-xs text-atelier-brass">{settings.owner_title}</p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-atelier-muted">
              {settings.craftsman_bio}
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              {settings.hotlines.map((hl) => (
                <div key={hl.number} className="flex items-center gap-2">
                  <a
                    href={buildTelHref(hl.number)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border brass-hairline bg-atelier-surface px-3.5 py-2 text-sm font-semibold tabular-nums text-atelier-ivory hover:border-atelier-brass transition-colors"
                  >
                    <PhoneCall className="h-4 w-4 text-atelier-brass" aria-hidden="true" />
                    <span>{hl.display}</span>
                  </a>
                  <a
                    href={buildZaloHref(hl.number)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center rounded-xl border border-atelier-leather/50 bg-atelier-leather/20 px-3 py-2 text-xs font-semibold text-atelier-ivory hover:bg-atelier-leather/35 transition-colors"
                  >
                    Zalo
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Workshop Info & Coverage */}
          <div className="lg:col-span-4">
            <h3 className="font-display text-xl font-semibold text-atelier-ivory">
              Xưởng chế tác &amp; Phạm vi phục vụ
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-atelier-brass" aria-hidden="true" />
                <span>{settings.workshop_address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-1 h-4 w-4 shrink-0 text-atelier-brass" aria-hidden="true" />
                <span>{settings.working_hours}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-atelier-brass" aria-hidden="true" />
                <span>Khảo sát mẫu da tận nơi miễn phí tại nhà, biệt thự, văn phòng &amp; KCN:</span>
              </li>
            </ul>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {settings.service_areas.map((area) => (
                <span
                  key={area}
                  className="rounded-md border brass-hairline bg-atelier-surface px-2.5 py-1 text-xs text-atelier-ivory/90"
                >
                  {area}
                </span>
              ))}
            </div>
          </div>

          {/* Quick Service Links */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-xl font-semibold text-atelier-ivory">
              Danh mục chuyên môn
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href="#dich-vu" className="hover:text-atelier-ivory transition-colors">
                  Bọc ghế sofa da bò Ý &amp; biệt thự
                </a>
              </li>
              <li>
                <a href="#dich-vu" className="hover:text-atelier-ivory transition-colors">
                  Bọc da ghế xe hơi &amp; nội thất ô tô
                </a>
              </li>
              <li>
                <a href="#dich-vu" className="hover:text-atelier-ivory transition-colors">
                  Bọc lại ghế giám đốc &amp; ghế văn phòng
                </a>
              </li>
              <li>
                <a href="#phong-thu-3d" className="hover:text-atelier-ivory transition-colors">
                  Phòng thử chất liệu 3D 360°
                </a>
              </li>
              <li>
                <a href="#bao-gia" className="hover:text-atelier-ivory transition-colors">
                  Gửi ảnh nhận báo giá trực tuyến
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t brass-hairline pt-6 text-xs sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {settings.brand_name} — Nghệ nhân {settings.owner_name}. Giữ
            bản quyền nội dung &amp; hình ảnh xưởng.
          </p>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-atelier-muted/80 hover:text-atelier-brass transition-colors"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Quản trị xưởng</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
