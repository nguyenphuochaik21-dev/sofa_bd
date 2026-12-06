import { CheckCircle2, Loader2, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { adminApi, publicApi } from '../../services/apiClient';
import type { SiteSettings } from '../../types/domain';

export function AdminSettingsTab() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [brandName, setBrandName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerTitle, setOwnerTitle] = useState('');
  const [hotline1, setHotline1] = useState('0985.648.122');
  const [hotline2, setHotline2] = useState('0974.173.066');
  const [workshopAddress, setWorkshopAddress] = useState('');
  const [workingHours, setWorkingHours] = useState('');
  const [areasText, setAreasText] = useState('');
  const [heroHeadline, setHeroHeadline] = useState('');
  const [heroSubheadline, setHeroSubheadline] = useState('');
  const [craftsmanBio, setCraftsmanBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    void publicApi.getSettings().then((st) => {
      setSettings(st);
      setBrandName(st.brand_name);
      setOwnerName(st.owner_name);
      setOwnerTitle(st.owner_title);
      setHotline1(st.hotlines[0]?.display ?? '0985.648.122');
      setHotline2(st.hotlines[1]?.display ?? '0974.173.066');
      setWorkshopAddress(st.workshop_address);
      setWorkingHours(st.working_hours);
      setAreasText((st.service_areas ?? []).join(', '));
      setHeroHeadline(st.hero_content?.headline ?? '');
      setHeroSubheadline(st.hero_content?.subheadline ?? '');
      setCraftsmanBio(st.craftsman_bio);
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setSavedNotice('');

    const cleanDigits = (s: string) => s.replace(/[^0-9]/g, '');

    try {
      const updated = await adminApi.updateSettings({
        brand_name: brandName.trim(),
        owner_name: ownerName.trim(),
        owner_title: ownerTitle.trim(),
        workshop_address: workshopAddress.trim(),
        working_hours: workingHours.trim(),
        craftsman_bio: craftsmanBio.trim(),
        service_areas: areasText
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean),
        hotlines: [
          {
            number: cleanDigits(hotline1),
            display: hotline1.trim(),
            zalo: true,
            label: `Hotline & Zalo ${ownerName.trim()}`,
          },
          {
            number: cleanDigits(hotline2),
            display: hotline2.trim(),
            zalo: true,
            label: 'Hotline & Zalo Xưởng',
          },
        ],
        hero_content: {
          ...settings.hero_content,
          headline: heroHeadline.trim(),
          subheadline: heroSubheadline.trim(),
        },
      });
      setSettings(updated);
      setSavedNotice('Đã lưu cấu hình thương hiệu & thông tin liên hệ thành công.');
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return (
      <div className="p-10 text-center text-xs text-atelier-muted">
        Đang tải cấu hình thương hiệu...
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSave}
      className="rounded-2xl bg-atelier-surface p-6 sm:p-8 stitched-border space-y-5"
    >
      <div>
        <h2 className="font-display text-2xl font-semibold text-atelier-ivory">
          Cấu hình Thương hiệu, Hotline Zalo &amp; Nội dung Trang chủ
        </h2>
        <p className="text-xs text-atelier-muted">
          Mọi thay đổi tại đây được áp dụng trực tiếp trên toàn bộ giao diện khách hàng.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-semibold text-atelier-muted">Tên thương hiệu</label>
          <input
            type="text"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-sm text-atelier-ivory"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-atelier-muted">Tên nghệ nhân / Chủ xưởng</label>
          <input
            type="text"
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-sm text-atelier-ivory"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-atelier-muted">Danh xưng chuyên môn</label>
          <input
            type="text"
            value={ownerTitle}
            onChange={(e) => setOwnerTitle(e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-sm text-atelier-ivory"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-atelier-muted">
            Hotline &amp; Zalo 1 (Chính)
          </label>
          <input
            type="text"
            value={hotline1}
            onChange={(e) => setHotline1(e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-sm font-semibold text-atelier-brass"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-atelier-muted">
            Hotline &amp; Zalo 2 (Điều phối xưởng)
          </label>
          <input
            type="text"
            value={hotline2}
            onChange={(e) => setHotline2(e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-sm font-semibold text-atelier-brass"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-atelier-muted">Địa chỉ xưởng</label>
          <input
            type="text"
            value={workshopAddress}
            onChange={(e) => setWorkshopAddress(e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-sm text-atelier-ivory"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-atelier-muted">Khung giờ phục vụ</label>
          <input
            type="text"
            value={workingHours}
            onChange={(e) => setWorkingHours(e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-sm text-atelier-ivory"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-atelier-muted">
          Các khu vực phục vụ tận nơi (ngăn cách bằng dấu phẩy)
        </label>
        <input
          type="text"
          value={areasText}
          onChange={(e) => setAreasText(e.target.value)}
          className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-xs text-atelier-ivory"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-atelier-muted">
          Tiêu đề chính trang chủ (Hero Headline)
        </label>
        <input
          type="text"
          value={heroHeadline}
          onChange={(e) => setHeroHeadline(e.target.value)}
          className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-sm text-atelier-ivory"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-atelier-muted">
          Lời dẫn trang chủ (Hero Subheadline)
        </label>
        <textarea
          rows={2}
          value={heroSubheadline}
          onChange={(e) => setHeroSubheadline(e.target.value)}
          className="mt-1 w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-xs text-atelier-ivory"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-atelier-muted">
          Giới thiệu tâm huyết nghề của Mr. Thuận
        </label>
        <textarea
          rows={3}
          value={craftsmanBio}
          onChange={(e) => setCraftsmanBio(e.target.value)}
          className="mt-1 w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-xs text-atelier-ivory"
        />
      </div>

      {savedNotice && (
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          <span>{savedNotice}</span>
        </p>
      )}

      <div className="flex justify-end border-t brass-hairline pt-4">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-atelier-brass px-6 py-2.5 text-sm font-semibold text-atelier-bg hover:bg-[#d6b47c]"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Lưu toàn bộ cấu hình</span>
        </button>
      </div>
    </form>
  );
}
