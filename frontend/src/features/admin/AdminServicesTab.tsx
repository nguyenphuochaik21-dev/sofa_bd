import { Edit3, ImageUp, Loader2, Plus, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../../services/apiClient';
import type { Model3dPreset, ServiceCategory } from '../../types/domain';
import { MODEL_PRESET_LABELS, formatVnd } from '../../utils/format';
import { compressImageForUpload } from '../../utils/imageCompressor';

interface AdminServicesTabProps {
  onChanged: () => void;
}

export function AdminServicesTab({ onChanged }: AdminServicesTabProps) {
  const [services, setServices] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);

  const [titleVi, setTitleVi] = useState('');
  const [subtitleVi, setSubtitleVi] = useState('');
  const [summaryVi, setSummaryVi] = useState('');
  const [descriptionVi, setDescriptionVi] = useState('');
  const [priceFrom, setPriceFrom] = useState('3200000');
  const [warrantyMonths, setWarrantyMonths] = useState('48');
  const [turnaroundDays, setTurnaroundDays] = useState('2 – 4 ngày');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [preset3d, setPreset3d] = useState<Model3dPreset>('sofa');
  const [highlightsText, setHighlightsText] = useState('');
  const [displayOrder, setDisplayOrder] = useState('1');
  const [isActive, setIsActive] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const loadServices = useCallback(async () => {
    setLoading(true);
    try {
      const list = await adminApi.listServices();
      setServices(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadServices();
  }, [loadServices]);

  useEffect(() => {
    if (!editingId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditingId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingId]);

  const startCreate = () => {
    setEditingId('new');
    setTitleVi('');
    setSubtitleVi('');
    setSummaryVi('');
    setDescriptionVi('');
    setPriceFrom('2500000');
    setWarrantyMonths('36');
    setTurnaroundDays('2 – 4 ngày');
    setCoverImageUrl('/assets/services/service-sofa-luxury.png');
    setPreset3d('sofa');
    setHighlightsText('Gia cố khung gỗ tự nhiên miễn phí\nNâng cấp đệm mút đúc lạnh D40');
    setDisplayOrder(String(services.length + 1));
    setIsActive(true);
    setMsg('');
  };

  const startEdit = (svc: ServiceCategory) => {
    setEditingId(svc.id);
    setTitleVi(svc.title_vi);
    setSubtitleVi(svc.subtitle_vi);
    setSummaryVi(svc.summary_vi);
    setDescriptionVi(svc.description_vi);
    setPriceFrom(String(svc.price_from_vnd));
    setWarrantyMonths(String(svc.warranty_months));
    setTurnaroundDays(svc.turnaround_days);
    setCoverImageUrl(svc.cover_image_url);
    setPreset3d(svc.model_3d_preset);
    setHighlightsText((svc.highlights ?? []).join('\n'));
    setDisplayOrder(String(svc.display_order));
    setIsActive(svc.is_active);
    setMsg('');
  };

  const handleUploadCover = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const compressed = await compressImageForUpload(file, { maxDimension: 1800, quality: 0.85 });
      const res = await adminApi.uploadMedia(compressed, 'services');
      setCoverImageUrl(res.publicUrl);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Tải ảnh bìa thất bại.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleVi.trim()) return;
    setSaving(true);
    setMsg('');
    const payload = {
      title_vi: titleVi.trim(),
      subtitle_vi: subtitleVi.trim(),
      summary_vi: summaryVi.trim(),
      description_vi: descriptionVi.trim(),
      price_from_vnd: Number(priceFrom) || 0,
      warranty_months: Number(warrantyMonths) || 36,
      turnaround_days: turnaroundDays.trim(),
      cover_image_url: coverImageUrl.trim(),
      model_3d_preset: preset3d,
      highlights: highlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      display_order: Number(displayOrder) || 0,
      is_active: isActive,
    };

    try {
      if (editingId === 'new') {
        await adminApi.createService(payload);
      } else if (editingId) {
        await adminApi.updateService(editingId, payload);
      }
      setEditingId(null);
      await loadServices();
      onChanged();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Lưu dịch vụ thất bại.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (svc: ServiceCategory) => {
    if (!window.confirm(`Xóa hạng mục dịch vụ "${svc.title_vi}"?`)) return;
    await adminApi.deleteService(svc.id);
    if (editingId === svc.id) setEditingId(null);
    await loadServices();
    onChanged();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-atelier-ivory">
            Hạng mục Dịch vụ ({services.length})
          </h2>
          <p className="text-xs text-atelier-muted">
            Nhấn Chỉnh sửa hoặc Thêm mới để mở hộp thoại cập nhật nhanh.
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-atelier-brass px-4 py-2 text-xs font-semibold text-atelier-bg hover:bg-[#d6b47c]"
        >
          <Plus className="h-4 w-4" />
          <span>Thêm dịch vụ mới</span>
        </button>
      </div>

      {loading ? (
        <div className="p-10 text-center text-xs text-atelier-muted">Đang tải danh sách...</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {services.map((svc) => (
            <div
              key={svc.id}
              className="flex flex-col justify-between rounded-2xl bg-atelier-surface p-5 atelier-panel"
            >
              <div className="flex gap-4">
                <img
                  src={svc.cover_image_url || '/assets/services/service-sofa-luxury.png'}
                  alt={svc.title_vi}
                  loading="lazy"
                  className="h-20 w-28 shrink-0 rounded-xl object-cover border brass-hairline"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        svc.is_active
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-zinc-500/20 text-zinc-400'
                      }`}
                    >
                      {svc.is_active ? 'Đang hiển thị' : 'Đang ẩn'}
                    </span>
                    <span className="text-[11px] font-medium tabular-nums text-atelier-brass">
                      Từ {formatVnd(svc.price_from_vnd)}
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-xl font-semibold text-atelier-ivory">
                    {svc.title_vi}
                  </h3>
                  <p className="text-xs text-atelier-muted line-clamp-2">{svc.summary_vi}</p>
                </div>
              </div>

              <div className="mt-4 flex justify-end gap-2 border-t brass-hairline pt-3">
                <button
                  type="button"
                  onClick={() => startEdit(svc)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border brass-hairline bg-atelier-bg px-3 py-1.5 text-xs text-atelier-ivory hover:border-atelier-brass"
                >
                  <Edit3 className="h-3.5 w-3.5 text-atelier-brass" />
                  <span>Chỉnh sửa</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(svc)}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Xóa</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Dialog for Create / Edit Service */}
      {editingId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingId === 'new' ? 'Tạo hạng mục dịch vụ mới' : 'Chỉnh sửa dịch vụ'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setEditingId(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-atelier-surface p-6 sm:p-7 shadow-atelier stitched-border space-y-4"
          >
            <div className="flex items-center justify-between gap-3 border-b brass-hairline pb-3">
              <h3 className="font-display text-2xl font-semibold text-atelier-brass">
                {editingId === 'new' ? 'Tạo hạng mục dịch vụ mới' : 'Chỉnh sửa hạng mục dịch vụ'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                aria-label="Đóng hộp thoại dịch vụ"
                className="flex h-9 w-9 items-center justify-center rounded-xl border brass-hairline bg-atelier-bg text-atelier-ivory"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-atelier-muted">Tên dịch vụ *</label>
                <input
                  type="text"
                  required
                  value={titleVi}
                  onChange={(e) => setTitleVi(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-sm text-atelier-ivory"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-atelier-muted">Tiêu đề phụ</label>
                <input
                  type="text"
                  value={subtitleVi}
                  onChange={(e) => setSubtitleVi(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-sm text-atelier-ivory"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div>
                <label className="block text-xs font-semibold text-atelier-muted">Giá từ (VNĐ)</label>
                <input
                  type="number"
                  value={priceFrom}
                  onChange={(e) => setPriceFrom(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-sm tabular-nums text-atelier-ivory"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-atelier-muted">Bảo hành (tháng)</label>
                <input
                  type="number"
                  value={warrantyMonths}
                  onChange={(e) => setWarrantyMonths(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-sm tabular-nums text-atelier-ivory"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-atelier-muted">Thời gian</label>
                <input
                  type="text"
                  value={turnaroundDays}
                  onChange={(e) => setTurnaroundDays(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-sm text-atelier-ivory"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-atelier-muted">Mô hình 3D</label>
                <select
                  value={preset3d}
                  onChange={(e) => setPreset3d(e.target.value as Model3dPreset)}
                  className="atelier-select-dark mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3 py-2 text-xs text-atelier-ivory"
                >
                  {(Object.keys(MODEL_PRESET_LABELS) as Model3dPreset[]).map((k) => (
                    <option key={k} value={k}>
                      {MODEL_PRESET_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-atelier-muted">Tóm tắt ngắn</label>
              <textarea
                rows={2}
                value={summaryVi}
                onChange={(e) => setSummaryVi(e.target.value)}
                className="mt-1 w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-sm text-atelier-ivory"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-atelier-muted">
                Điểm nổi bật kỹ thuật (mỗi dòng 1 ý)
              </label>
              <textarea
                rows={3}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                className="mt-1 w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-sm text-atelier-ivory"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-7">
                <label className="block text-xs font-semibold text-atelier-muted">
                  Ảnh đại diện
                </label>
                <input
                  type="text"
                  value={coverImageUrl}
                  onChange={(e) => setCoverImageUrl(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-xs text-atelier-ivory"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border brass-hairline bg-atelier-bg px-3 py-2 text-xs font-semibold text-atelier-brass hover:border-atelier-brass">
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageUp className="h-4 w-4" />}
                  <span>Tải ảnh lên</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => void handleUploadCover(e.target.files?.[0])}
                    className="sr-only"
                  />
                </label>
              </div>
              <div className="sm:col-span-2">
                <label className="flex items-center gap-2 text-xs text-atelier-ivory py-2.5">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 accent-[#C8A46B]"
                  />
                  <span>Hiển thị</span>
                </label>
              </div>
            </div>

            {msg && <p className="text-xs text-amber-300">{msg}</p>}

            <div className="flex justify-end gap-2.5 border-t brass-hairline pt-4">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="min-h-[40px] rounded-xl border brass-hairline px-4 py-2 text-xs text-atelier-muted hover:text-atelier-ivory"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-atelier-brass px-5 py-2 text-xs font-semibold text-atelier-bg"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Lưu dịch vụ</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
