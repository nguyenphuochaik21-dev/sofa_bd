import { Edit3, ImageUp, Loader2, Plus, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../../services/apiClient';
import type { MaterialCategory, MaterialItem, PbrConfig, SwatchOption } from '../../types/domain';
import { MATERIAL_CATEGORY_LABELS } from '../../utils/format';
import { compressImageForUpload } from '../../utils/imageCompressor';

interface AdminMaterialsTabProps {
  onChanged: () => void;
}

export function AdminMaterialsTab({ onChanged }: AdminMaterialsTabProps) {
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);

  const [code, setCode] = useState('');
  const [nameVi, setNameVi] = useState('');
  const [category, setCategory] = useState<MaterialCategory>('cowhide_leather');
  const [originVi, setOriginVi] = useState('Nhập khẩu Ý');
  const [descriptionVi, setDescriptionVi] = useState('');
  const [colorNameVi, setColorNameVi] = useState('Nâu Cognac');
  const [colorHex, setColorHex] = useState('#9E5A34');
  const [swatchImageUrl, setSwatchImageUrl] = useState('/assets/materials/macro-cowhide-cognac.png');
  const [textureType, setTextureType] = useState<PbrConfig['textureType']>('cowhide');
  const [roughness, setRoughness] = useState('0.44');
  const [clearcoat, setClearcoat] = useState('0.18');
  const [sheen, setSheen] = useState('0.15');
  const [warrantyMonths, setWarrantyMonths] = useState('48');
  const [inStock, setInStock] = useState(true);
  const [swatchesList, setSwatchesList] = useState<SwatchOption[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadMaterials = useCallback(async () => {
    setLoading(true);
    try {
      const list = await adminApi.listMaterials();
      setMaterials(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMaterials();
  }, [loadMaterials]);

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
    setCode(`MAT-${Math.floor(100 + Math.random() * 900)}`);
    setNameVi('');
    setCategory('cowhide_leather');
    setOriginVi('Nhập khẩu Ý');
    setDescriptionVi('');
    setColorNameVi('Nâu Da Bò');
    setColorHex('#9E5A34');
    setSwatchImageUrl('/assets/materials/macro-cowhide-cognac.png');
    setTextureType('cowhide');
    setRoughness('0.44');
    setClearcoat('0.18');
    setSheen('0.15');
    setWarrantyMonths('48');
    setInStock(true);
    setSwatchesList([{ name_vi: 'Nâu Da Bò', hex: '#9E5A34', code: 'CG-01' }]);
  };

  const startEdit = (mat: MaterialItem) => {
    setEditingId(mat.id);
    setCode(mat.code);
    setNameVi(mat.name_vi);
    setCategory(mat.category);
    setOriginVi(mat.origin_vi);
    setDescriptionVi(mat.description_vi);
    setColorNameVi(mat.color_name_vi);
    setColorHex(mat.color_hex);
    setSwatchImageUrl(mat.swatch_image_url);
    setTextureType(mat.pbr_config?.textureType ?? 'cowhide');
    setRoughness(String(mat.pbr_config?.roughness ?? 0.44));
    setClearcoat(String(mat.pbr_config?.clearcoat ?? 0.18));
    setSheen(String(mat.pbr_config?.sheen ?? 0.15));
    setWarrantyMonths(String(mat.warranty_months));
    setInStock(mat.in_stock);
    setSwatchesList(
      mat.swatches_json && mat.swatches_json.length > 0
        ? mat.swatches_json.map((sw) => ({ ...sw }))
        : [{ name_vi: mat.color_name_vi, hex: mat.color_hex, code: `${mat.code}-01` }]
    );
  };

  const handleUploadTexture = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      const compressed = await compressImageForUpload(file, { maxDimension: 1600, quality: 0.85 });
      const res = await adminApi.uploadMedia(compressed, 'materials');
      setSwatchImageUrl(res.publicUrl);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !nameVi.trim()) return;
    setSaving(true);
    const cleanedSwatches = swatchesList
      .map((sw, idx) => ({
        name_vi: sw.name_vi.trim() || `Màu ${idx + 1}`,
        hex: /^#[0-9A-Fa-f]{6}$/.test(sw.hex.trim()) ? sw.hex.trim().toUpperCase() : colorHex,
        code: sw.code.trim() || `${code.trim().toUpperCase()}-0${idx + 1}`,
      }))
      .filter((sw) => sw.name_vi.length > 0);

    const finalSwatches =
      cleanedSwatches.length > 0
        ? cleanedSwatches
        : [{ name_vi: colorNameVi.trim(), hex: colorHex, code: `${code.trim().toUpperCase()}-01` }];

    const payload: Partial<MaterialItem> = {
      code: code.trim().toUpperCase(),
      name_vi: nameVi.trim(),
      category,
      origin_vi: originVi.trim(),
      description_vi: descriptionVi.trim(),
      color_name_vi: finalSwatches[0]?.name_vi ?? colorNameVi.trim(),
      color_hex: finalSwatches[0]?.hex ?? colorHex,
      swatch_image_url: swatchImageUrl.trim(),
      warranty_months: Number(warrantyMonths) || 36,
      in_stock: inStock,
      swatches_json: finalSwatches,
      pbr_config: {
        textureType,
        roughness: Number(roughness),
        metalness: 0.02,
        normalScale: 1.05,
        clearcoat: Number(clearcoat),
        clearcoatRoughness: 0.36,
        sheen: Number(sheen),
        sheenRoughness: 0.45,
        grainScale: textureType === 'velvet' ? 18 : 8,
      },
    };

    try {
      if (editingId === 'new') {
        await adminApi.createMaterial(payload);
      } else if (editingId) {
        await adminApi.updateMaterial(editingId, payload);
      }
      setEditingId(null);
      await loadMaterials();
      onChanged();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (mat: MaterialItem) => {
    if (!window.confirm(`Xóa bộ chất liệu "${mat.name_vi}"?`)) return;
    await adminApi.deleteMaterial(mat.id);
    if (editingId === mat.id) setEditingId(null);
    await loadMaterials();
    onChanged();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-atelier-ivory">
            Quản lý Chất liệu &amp; Vật liệu PBR 3D ({materials.length})
          </h2>
          <p className="text-xs text-atelier-muted">
            Cập nhật kho mẫu da bò, Nappa, nhung, vải bố và tinh chỉnh độ bóng/nhám cho phòng thử 3D.
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-atelier-brass px-4 py-2 text-xs font-semibold text-atelier-bg"
        >
          <Plus className="h-4 w-4" />
          <span>Thêm mẫu chất liệu</span>
        </button>
      </div>

      {editingId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Hộp thoại chỉnh sửa chất liệu"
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
              {editingId === 'new' ? 'Thêm bộ sưu tập chất liệu mới' : 'Chỉnh sửa thông số chất liệu'}
            </h3>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              aria-label="Đóng hộp thoại chất liệu"
              className="flex h-9 w-9 items-center justify-center rounded-xl border brass-hairline bg-atelier-bg text-atelier-ivory"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-atelier-muted">Mã chất liệu *</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3 py-2 text-sm text-atelier-ivory"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-atelier-muted">Tên chất liệu *</label>
              <input
                type="text"
                required
                value={nameVi}
                onChange={(e) => setNameVi(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-sm text-atelier-ivory"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-atelier-muted">Nhóm chất liệu</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as MaterialCategory)}
                className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3 py-2 text-xs text-atelier-ivory"
              >
                {(['cowhide_leather', 'microfiber_leather', 'velvet', 'luxury_fabric'] as const).map(
                  (c) => (
                    <option key={c} value={c}>
                      {MATERIAL_CATEGORY_LABELS[c]}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-atelier-muted">Xuất xứ</label>
              <input
                type="text"
                value={originVi}
                onChange={(e) => setOriginVi(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3 py-2 text-sm text-atelier-ivory"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-atelier-muted">Tên màu đại diện</label>
              <input
                type="text"
                value={colorNameVi}
                onChange={(e) => setColorNameVi(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3 py-2 text-sm text-atelier-ivory"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-atelier-muted">Mã màu HEX</label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="color"
                  value={colorHex}
                  onChange={(e) => setColorHex(e.target.value)}
                  className="h-10 w-12 cursor-pointer rounded border brass-hairline bg-atelier-bg"
                />
                <input
                  type="text"
                  value={colorHex}
                  onChange={(e) => setColorHex(e.target.value)}
                  className="min-h-[42px] flex-1 rounded-xl border brass-hairline bg-atelier-bg px-3 py-2 text-xs font-mono text-atelier-ivory"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-atelier-muted">Bảo hành (tháng)</label>
              <input
                type="number"
                value={warrantyMonths}
                onChange={(e) => setWarrantyMonths(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3 py-2 text-sm text-atelier-ivory"
              />
            </div>
          </div>

          {/* Multi-Color Swatches Palette Editor */}
          <div className="rounded-xl bg-atelier-bg p-4 border brass-hairline space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-atelier-brass">
                  Bảng màu thuộc của dòng chất liệu ({swatchesList.length} tông màu)
                </p>
                <p className="text-[11px] text-atelier-muted">
                  Mỗi tông màu sẽ tự động mô phỏng sắc độ trên ảnh vân thật và cho phép khách ướm thử 3D.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setSwatchesList((prev) => [
                    ...prev,
                    {
                      name_vi: `Tông màu mới ${prev.length + 1}`,
                      hex: '#8C6246',
                      code: `${code.trim().toUpperCase() || 'SW'}-0${prev.length + 1}`,
                    },
                  ])
                }
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border brass-hairline bg-atelier-surface px-3 py-1 text-xs font-medium text-atelier-brass hover:border-atelier-brass"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Thêm tông màu</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {swatchesList.map((sw, idx) => (
                <div
                  key={`sw-edit-${idx}`}
                  className="flex items-center gap-2 rounded-xl border brass-hairline bg-atelier-surface p-2.5"
                >
                  <input
                    type="color"
                    value={/^#[0-9A-Fa-f]{6}$/.test(sw.hex) ? sw.hex : '#9E5A34'}
                    onChange={(e) => {
                      const nextHex = e.target.value.toUpperCase();
                      setSwatchesList((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, hex: nextHex } : item))
                      );
                      if (idx === 0) setColorHex(nextHex);
                    }}
                    aria-label={`Chọn màu cho tông ${idx + 1}`}
                    className="h-9 w-10 shrink-0 cursor-pointer rounded border brass-hairline bg-atelier-bg"
                  />
                  <input
                    type="text"
                    value={sw.name_vi}
                    placeholder="Tên màu (VD: Kem Ngà Ivory)"
                    onChange={(e) => {
                      const nextName = e.target.value;
                      setSwatchesList((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, name_vi: nextName } : item))
                      );
                      if (idx === 0) setColorNameVi(nextName);
                    }}
                    className="min-h-[36px] min-w-0 flex-1 rounded-lg border brass-hairline bg-atelier-bg px-2.5 py-1 text-xs text-atelier-ivory"
                  />
                  <input
                    type="text"
                    value={sw.code}
                    placeholder="Mã"
                    onChange={(e) => {
                      const nextCode = e.target.value;
                      setSwatchesList((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, code: nextCode } : item))
                      );
                    }}
                    className="min-h-[36px] w-20 rounded-lg border brass-hairline bg-atelier-bg px-2 py-1 font-mono text-xs text-atelier-ivory"
                  />
                  {swatchesList.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setSwatchesList((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label={`Xóa màu ${sw.name_vi}`}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-500/30 bg-red-500/10 text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* PBR 3D Parameters */}
          <div className="rounded-xl bg-atelier-bg p-4 border brass-hairline">
            <p className="text-xs font-semibold text-atelier-brass">
              Cấu hình vật lý PBR hiển thị trên mô hình ghế 3D
            </p>
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-4 text-xs">
              <div>
                <label className="block text-atelier-muted">Vân nổi Normal Map</label>
                <select
                  value={textureType}
                  onChange={(e) => setTextureType(e.target.value as PbrConfig['textureType'])}
                  className="mt-1 min-h-[38px] w-full rounded-lg border brass-hairline bg-atelier-surface px-2.5 py-1.5 text-atelier-ivory"
                >
                  <option value="cowhide">Vân hạt da bò tự nhiên</option>
                  <option value="microfiber">Vi sợi Nappa mịn</option>
                  <option value="velvet">Sợi nhung tuyết bắt sáng</option>
                  <option value="woven">Sợi vải bố dệt thoi</option>
                </select>
              </div>
              <div>
                <label className="block text-atelier-muted">Độ nhám (Roughness: {roughness})</label>
                <input
                  type="range"
                  min={0.15}
                  max={0.95}
                  step={0.02}
                  value={roughness}
                  onChange={(e) => setRoughness(e.target.value)}
                  className="mt-2 w-full accent-[#C8A46B]"
                />
              </div>
              <div>
                <label className="block text-atelier-muted">Độ bóng da (Clearcoat: {clearcoat})</label>
                <input
                  type="range"
                  min={0}
                  max={0.6}
                  step={0.02}
                  value={clearcoat}
                  onChange={(e) => setClearcoat(e.target.value)}
                  className="mt-2 w-full accent-[#C8A46B]"
                />
              </div>
              <div>
                <label className="block text-atelier-muted">Ánh tơ nhung (Sheen: {sheen})</label>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={sheen}
                  onChange={(e) => setSheen(e.target.value)}
                  className="mt-2 w-full accent-[#C8A46B]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-7">
              <label className="block text-xs font-semibold text-atelier-muted">
                Ảnh cận cảnh bề mặt (Macro Swatch)
              </label>
              <input
                type="text"
                value={swatchImageUrl}
                onChange={(e) => setSwatchImageUrl(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border brass-hairline bg-atelier-bg px-3 py-2 text-xs text-atelier-ivory"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border brass-hairline bg-atelier-bg px-3 py-2 text-xs font-semibold text-atelier-brass">
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageUp className="h-4 w-4" />}
                <span>Tải ảnh vân da</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleUploadTexture(e.target.files?.[0])}
                  className="sr-only"
                />
              </label>
            </div>
            <div className="sm:col-span-2">
              <label className="flex items-center gap-2 text-xs text-atelier-ivory py-2.5">
                <input
                  type="checkbox"
                  checked={inStock}
                  onChange={(e) => setInStock(e.target.checked)}
                  className="h-4 w-4 accent-[#C8A46B]"
                />
                <span>Sẵn kho</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-atelier-muted">Mô tả chi tiết</label>
            <textarea
              rows={2}
              value={descriptionVi}
              onChange={(e) => setDescriptionVi(e.target.value)}
              className="mt-1 w-full rounded-xl border brass-hairline bg-atelier-bg px-3.5 py-2 text-xs text-atelier-ivory"
            />
          </div>

          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="min-h-[40px] rounded-xl border brass-hairline px-4 py-2 text-xs text-atelier-muted"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-atelier-brass px-5 py-2 text-xs font-semibold text-atelier-bg"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Lưu mẫu chất liệu</span>
            </button>
          </div>
        </form>
        </div>
      )}

      {loading ? (
        <div className="p-10 text-center text-xs text-atelier-muted">Đang tải danh mục...</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {materials.map((mat) => (
            <div
              key={mat.id}
              className="flex flex-col justify-between rounded-2xl bg-atelier-surface p-5 atelier-panel"
            >
              <div className="flex gap-4">
                <img
                  src={mat.swatch_image_url || '/assets/materials/macro-cowhide-cognac.png'}
                  alt={mat.name_vi}
                  className="h-20 w-24 shrink-0 rounded-xl object-cover border brass-hairline"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="h-4 w-4 rounded-full border border-white/30"
                      style={{ backgroundColor: mat.color_hex }}
                    />
                    <span className="font-mono text-xs text-atelier-brass">{mat.code}</span>
                    <span className="text-[11px] text-atelier-muted">• {mat.origin_vi}</span>
                  </div>
                  <h3 className="mt-1 font-display text-xl font-semibold text-atelier-ivory">
                    {mat.name_vi}
                  </h3>
                  <p className="text-xs text-atelier-muted line-clamp-2">{mat.description_vi}</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t brass-hairline pt-3">
                <div className="flex gap-1.5">
                  {(mat.swatches_json ?? []).slice(0, 5).map((sw) => (
                    <span
                      key={`${sw.code}-${sw.hex}`}
                      title={sw.name_vi}
                      className="h-5 w-5 rounded-full border border-white/25"
                      style={{ backgroundColor: sw.hex }}
                    />
                  ))}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(mat)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border brass-hairline bg-atelier-bg px-3 py-1.5 text-xs text-atelier-ivory"
                  >
                    <Edit3 className="h-3.5 w-3.5 text-atelier-brass" />
                    <span>Chỉnh sửa</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(mat)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Xóa</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
