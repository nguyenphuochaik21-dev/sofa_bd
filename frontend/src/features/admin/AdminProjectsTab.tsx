import { Edit3, ImageUp, Loader2, Plus, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../../services/apiClient';
import type {
  MaterialItem,
  PortfolioProject,
  ProjectStyle,
  ServiceCategory,
} from '../../types/domain';
import { STYLE_LABELS } from '../../utils/format';
import { compressImageForUpload } from '../../utils/imageCompressor';

interface AdminProjectsTabProps {
  onChanged: () => void;
}

export function AdminProjectsTab({ onChanged }: AdminProjectsTabProps) {
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [services, setServices] = useState<ServiceCategory[]>([]);
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);

  const [titleVi, setTitleVi] = useState('');
  const [clientAreaVi, setClientAreaVi] = useState('TP. Thủ Dầu Một, Bình Dương');
  const [serviceId, setServiceId] = useState('');
  const [materialId, setMaterialId] = useState('');
  const [style, setStyle] = useState<ProjectStyle>('modern_minimalist');
  const [summaryVi, setSummaryVi] = useState('');
  const [craftsmanNotesVi, setCraftsmanNotesVi] = useState('');
  const [restorationWorkText, setRestorationWorkText] = useState('');
  const [beforeUrl, setBeforeUrl] = useState('');
  const [afterUrl, setAfterUrl] = useState('');
  const [durationDays, setDurationDays] = useState('3');
  const [isBeforeAfterFeatured, setIsBeforeAfterFeatured] = useState(true);
  const [enable3dPreview, setEnable3dPreview] = useState(true);
  const [isPublished, setIsPublished] = useState(true);
  const [uploadingField, setUploadingField] = useState<'before' | 'after' | null>(null);
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pj, sv, mt] = await Promise.all([
        adminApi.listProjects(),
        adminApi.listServices(),
        adminApi.listMaterials(),
      ]);
      setProjects(pj);
      setServices(sv);
      setMaterials(mt);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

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
    setClientAreaVi('TP. Thủ Dầu Một, Bình Dương');
    setServiceId(services[0]?.id ?? '');
    setMaterialId(materials[0]?.id ?? '');
    setStyle('modern_minimalist');
    setSummaryVi('');
    setCraftsmanNotesVi('');
    setRestorationWorkText('Gia cố khung gỗ tự nhiên\nNâng cấp đệm mút đúc lạnh D40');
    setBeforeUrl('/assets/before-after/sofa-before.png');
    setAfterUrl('/assets/before-after/sofa-after.png');
    setDurationDays('3');
    setIsBeforeAfterFeatured(true);
    setEnable3dPreview(true);
    setIsPublished(true);
  };

  const startEdit = (proj: PortfolioProject) => {
    setEditingId(proj.id);
    setTitleVi(proj.title_vi);
    setClientAreaVi(proj.client_area_vi);
    setServiceId(proj.service_category_id ?? '');
    setMaterialId(proj.material_id ?? '');
    setStyle(proj.style);
    setSummaryVi(proj.summary_vi);
    setCraftsmanNotesVi(proj.craftsman_notes_vi);
    setRestorationWorkText((proj.restoration_work ?? []).join('\n'));
    setBeforeUrl(proj.before_image_url);
    setAfterUrl(proj.after_image_url);
    setDurationDays(String(proj.duration_days));
    setIsBeforeAfterFeatured(proj.is_before_after_featured);
    setEnable3dPreview(proj.enable_3d_preview);
    setIsPublished(proj.is_published);
  };

  const handleUploadImage = async (which: 'before' | 'after', file?: File) => {
    if (!file) return;
    setUploadingField(which);
    try {
      const compressed = await compressImageForUpload(file, { maxDimension: 1800, quality: 0.85 });
      const uploaded = await adminApi.uploadMedia(compressed, 'projects');
      if (which === 'before') setBeforeUrl(uploaded.publicUrl);
      else setAfterUrl(uploaded.publicUrl);
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleVi.trim()) return;
    setSaving(true);
    const payload = {
      title_vi: titleVi.trim(),
      client_area_vi: clientAreaVi.trim(),
      service_category_id: serviceId || null,
      material_id: materialId || null,
      style,
      summary_vi: summaryVi.trim(),
      craftsman_notes_vi: craftsmanNotesVi.trim(),
      restoration_work: restorationWorkText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      before_image_url: beforeUrl.trim(),
      after_image_url: afterUrl.trim(),
      duration_days: Number(durationDays) || 3,
      is_before_after_featured: isBeforeAfterFeatured,
      enable_3d_preview: enable3dPreview,
      is_published: isPublished,
    };

    try {
      if (editingId === 'new') {
        await adminApi.createProject(payload);
      } else if (editingId) {
        await adminApi.updateProject(editingId, payload);
      }
      setEditingId(null);
      await loadAll();
      onChanged();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (proj: PortfolioProject) => {
    if (!window.confirm(`Xóa công trình "${proj.title_vi}"?`)) return;
    await adminApi.deleteProject(proj.id);
    if (editingId === proj.id) setEditingId(null);
    await loadAll();
    onChanged();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-atelier-ivory">
            Công trình &amp; Cặp ảnh Trước/Sau ({projects.length})
          </h2>
          <p className="text-xs text-atelier-muted">
            Đăng tải ảnh thực tế Trước &amp; Sau (tự động nén nhẹ khi tải lên).
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-atelier-brass px-4 py-2 text-xs font-semibold text-atelier-bg hover:bg-[#d6b47c]"
        >
          <Plus className="h-4 w-4" />
          <span>Đăng công trình mới</span>
        </button>
      </div>

      {loading ? (
        <div className="p-10 text-center text-xs text-atelier-muted">Đang tải danh sách...</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="flex flex-col justify-between rounded-2xl bg-atelier-surface p-5 atelier-panel"
            >
              <div>
                <div className="grid grid-cols-2 gap-2">
                  <img
                    src={proj.before_image_url || '/assets/before-after/sofa-before.png'}
                    alt="Trước"
                    loading="lazy"
                    className="aspect-[16/10] w-full rounded-lg object-cover border brass-hairline"
                  />
                  <img
                    src={proj.after_image_url || '/assets/before-after/sofa-after.png'}
                    alt="Sau"
                    loading="lazy"
                    className="aspect-[16/10] w-full rounded-lg object-cover border brass-hairline"
                  />
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                  <span className="rounded-md bg-atelier-bg px-2 py-0.5 text-atelier-brass border brass-hairline">
                    {STYLE_LABELS[proj.style]}
                  </span>
                  {proj.is_before_after_featured && (
                    <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-amber-300">
                      Nổi bật Trước/Sau
                    </span>
                  )}
                </div>
                <h3 className="mt-2 font-display text-xl font-semibold text-atelier-ivory">
                  {proj.title_vi}
                </h3>
                <p className="text-xs text-atelier-muted">{proj.client_area_vi}</p>
              </div>

              <div className="mt-4 flex justify-end gap-2 border-t brass-hairline pt-3">
                <button
                  type="button"
                  onClick={() => startEdit(proj)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border brass-hairline bg-atelier-bg px-3 py-1.5 text-xs text-atelier-ivory hover:border-atelier-brass"
                >
                  <Edit3 className="h-3.5 w-3.5 text-atelier-brass" />
                  <span>Chỉnh sửa</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(proj)}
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

      {/* Modal Dialog for Create / Edit Project */}
      {editingId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingId === 'new' ? 'Đăng công trình mới' : 'Chỉnh sửa công trình'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setEditingId(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-atelier-surface p-6 sm:p-7 shadow-atelier stitched-border space-y-4"
          >
            <div className="flex items-center justify-between gap-3 border-b brass-hairline pb-3">
              <h3 className="font-display text-2xl font-semibold text-atelier-brass">
                {editingId === 'new' ? 'Thêm công trình hoàn thiện mới' : 'Cập nhật hồ sơ công trình'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                aria-label="Đóng hộp thoại công trình"
                className="flex h-9 w-9 items-center justify-center rounded-xl border brass-hairline bg-atelier-bg text-atelier-ivory"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-atelier-muted">Tên công trình *</label>
                <input
                  type="text"
                  required
                  value={titleVi}
                  onChange={(e) => setTitleVi(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-sm text-atelier-ivory"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-atelier-muted">Khu vực khách hàng</label>
                <input
                  type="text"
                  value={clientAreaVi}
                  onChange={(e) => setClientAreaVi(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-sm text-atelier-ivory"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div>
                <label className="block text-xs font-semibold text-atelier-muted">Hạng mục ghế</label>
                <select
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                  className="atelier-select-dark mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3 py-2 text-xs text-atelier-ivory"
                >
                  <option value="">-- Chọn hạng mục --</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title_vi}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-atelier-muted">Chất liệu</label>
                <select
                  value={materialId}
                  onChange={(e) => setMaterialId(e.target.value)}
                  className="atelier-select-dark mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3 py-2 text-xs text-atelier-ivory"
                >
                  <option value="">-- Chọn chất liệu --</option>
                  {materials.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name_vi}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-atelier-muted">Phong cách</label>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value as ProjectStyle)}
                  className="atelier-select-dark mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3 py-2 text-xs text-atelier-ivory"
                >
                  {(['modern_minimalist', 'luxury_executive', 'neoclassical', 'automotive_bespoke'] as const).map(
                    (st) => (
                      <option key={st} value={st}>
                        {STYLE_LABELS[st]}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-atelier-muted">Số ngày thi công</label>
                <input
                  type="number"
                  min={1}
                  value={durationDays}
                  onChange={(e) => setDurationDays(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3 py-2 text-sm tabular-nums text-atelier-ivory"
                />
              </div>
            </div>

            {/* Before & After Photo Uploaders */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-atelier-bg p-3.5 border brass-hairline space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-atelier-muted">Ảnh TRƯỚC khi bọc</span>
                  <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-atelier-brass">
                    {uploadingField === 'before' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ImageUp className="h-3.5 w-3.5" />
                    )}
                    <span>Tải ảnh lên</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => void handleUploadImage('before', e.target.files?.[0])}
                      className="sr-only"
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={beforeUrl}
                  onChange={(e) => setBeforeUrl(e.target.value)}
                  className="w-full rounded-lg border brass-hairline bg-atelier-surface px-3 py-1.5 text-xs text-atelier-ivory"
                />
              </div>

              <div className="rounded-xl bg-atelier-bg p-3.5 border brass-hairline space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-atelier-brass">Ảnh SAU hoàn thiện</span>
                  <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-atelier-brass">
                    {uploadingField === 'after' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ImageUp className="h-3.5 w-3.5" />
                    )}
                    <span>Tải ảnh lên</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => void handleUploadImage('after', e.target.files?.[0])}
                      className="sr-only"
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={afterUrl}
                  onChange={(e) => setAfterUrl(e.target.value)}
                  className="w-full rounded-lg border brass-hairline bg-atelier-surface px-3 py-1.5 text-xs text-atelier-ivory"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-atelier-muted">Mô tả tóm tắt</label>
                <textarea
                  rows={2}
                  value={summaryVi}
                  onChange={(e) => setSummaryVi(e.target.value)}
                  className="mt-1 w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-xs text-atelier-ivory"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-atelier-muted">
                  Ghi chú kỹ thuật Mr. Thuận
                </label>
                <textarea
                  rows={2}
                  value={craftsmanNotesVi}
                  onChange={(e) => setCraftsmanNotesVi(e.target.value)}
                  className="mt-1 w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-xs text-atelier-ivory"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-atelier-muted">
                Các bước phục hồi đã thực hiện (mỗi dòng 1 bước)
              </label>
              <textarea
                rows={2}
                value={restorationWorkText}
                onChange={(e) => setRestorationWorkText(e.target.value)}
                className="mt-1 w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-xs text-atelier-ivory"
              />
            </div>

            <div className="flex flex-wrap gap-5 text-xs text-atelier-ivory">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isBeforeAfterFeatured}
                  onChange={(e) => setIsBeforeAfterFeatured(e.target.checked)}
                  className="h-4 w-4 accent-[#C8A46B]"
                />
                <span>Hiển thị trên thanh kéo Trước/Sau</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={enable3dPreview}
                  onChange={(e) => setEnable3dPreview(e.target.checked)}
                  className="h-4 w-4 accent-[#C8A46B]"
                />
                <span>Liên kết xem 3D</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="h-4 w-4 accent-[#C8A46B]"
                />
                <span>Xuất bản công khai</span>
              </label>
            </div>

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
                <span>Lưu công trình</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
