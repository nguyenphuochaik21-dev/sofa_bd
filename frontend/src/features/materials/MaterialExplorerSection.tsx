import { BookOpenCheck, Box, Check, Eye, RotateCcw, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { MaterialCategory, MaterialItem, SwatchOption } from '../../types/domain';
import { MATERIAL_CATEGORY_LABELS } from '../../utils/format';
import {
  generateDyedMacroPreview,
  parseHexToRgb,
  type DyedMacroResult,
} from './macroDyeEngine';

interface MaterialExplorerSectionProps {
  materials: MaterialItem[];
  onPreviewMaterialIn3d: (material: MaterialItem, swatch: SwatchOption) => void;
  onSelectMaterialForQuote: (material: MaterialItem, swatch: SwatchOption) => void;
}

const FILTER_CATEGORIES: Array<MaterialCategory | 'all'> = [
  'all',
  'cowhide_leather',
  'microfiber_leather',
  'velvet',
  'luxury_fabric',
];

const SPEC_LABELS_VI: Record<string, string> = {
  thickness_mm: 'Độ dày / Định lượng',
  abrasion_cycles: 'Độ bền ma sát',
  water_resistant: 'Khả năng kháng thấm',
  breathability: 'Độ thoáng khí',
  pet_friendly: 'Chống trầy thú cưng',
};

function isLightHex(hex: string): boolean {
  const [r, g, b] = parseHexToRgb(hex);
  const perceived = (r * 299 + g * 587 + b * 114) / 1000;
  return perceived >= 168;
}

function resolveSwatches(material: MaterialItem): SwatchOption[] {
  if (material.swatches_json && material.swatches_json.length > 0) {
    return material.swatches_json;
  }
  return [
    {
      name_vi: material.color_name_vi,
      hex: material.color_hex,
      code: material.code,
    },
  ];
}

export function MaterialExplorerSection({
  materials,
  onPreviewMaterialIn3d,
  onSelectMaterialForQuote,
}: MaterialExplorerSectionProps) {
  const [categoryFilter, setCategoryFilter] = useState<MaterialCategory | 'all'>('all');
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>(materials[0]?.id ?? '');
  const [selectedSwatchKey, setSelectedSwatchKey] = useState<string>('');
  const [showOriginalCompare, setShowOriginalCompare] = useState<boolean>(false);
  const [zoomPos, setZoomPos] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const filtered = useMemo(() => {
    if (categoryFilter === 'all') return materials;
    return materials.filter((m) => m.category === categoryFilter);
  }, [materials, categoryFilter]);

  const activeMaterial =
    filtered.find((m) => m.id === selectedMaterialId) ?? filtered[0] ?? materials[0];

  const swatches = useMemo(
    () => (activeMaterial ? resolveSwatches(activeMaterial) : []),
    [activeMaterial]
  );

  const activeSwatch =
    swatches.find((s) => `${s.code}-${s.hex}` === selectedSwatchKey) ?? swatches[0];

  const baseImageUrl =
    activeMaterial?.swatch_image_url || '/assets/materials/macro-cowhide-cognac.png';
  const activeTextureType = activeMaterial?.pbr_config?.textureType ?? 'cowhide';
  const activeHex = activeSwatch?.hex ?? activeMaterial?.color_hex ?? '#9E5A34';

  const [dyeResult, setDyeResult] = useState<DyedMacroResult>({
    url: baseImageUrl,
    isSimulated: false,
  });

  useEffect(() => {
    setShowOriginalCompare(false);
  }, [activeMaterial?.id, activeHex]);

  useEffect(() => {
    let cancelled = false;
    void generateDyedMacroPreview(baseImageUrl, activeHex, activeTextureType).then((res) => {
      if (!cancelled) {
        setDyeResult((prev) =>
          prev.url === res.url && prev.isSimulated === res.isSimulated ? prev : res
        );
      }
    });
    return () => {
      cancelled = true;
    };
  }, [baseImageUrl, activeHex, activeTextureType]);

  if (!activeMaterial || !activeSwatch) return null;

  const displayedMacroUrl =
    dyeResult.isSimulated && !showOriginalCompare ? dyeResult.url : baseImageUrl;

  return (
    <section id="chat-lieu" className="border-b brass-hairline bg-atelier-bg py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-atelier-brass">
            Quyển mẫu da &amp; vải tuyển chọn trực tiếp
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-atelier-ivory sm:text-4xl lg:text-5xl">
            Chạm mắt vào từng thớ hạt da bò Ý, vi sợi Nappa và sợi nhung tuyết Bỉ
          </h2>
          <p className="mt-3 text-base text-atelier-muted">
            Chọn bất kỳ tông màu nào trong quyển mẫu để xem bề mặt vân hạt chuyển sắc tương ứng, di
            chuột soi cận cảnh 2.2x và ướm thử trực tiếp lên mô hình ghế 3D 360°.
          </p>
        </div>

        {/* Category Filter Bar */}
        <div
          className="mt-8 flex flex-wrap gap-2"
          role="group"
          aria-label="Lọc theo nhóm chất liệu"
        >
          {FILTER_CATEGORIES.map((cat) => {
            const isActive = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategoryFilter(cat);
                  const nextList =
                    cat === 'all' ? materials : materials.filter((m) => m.category === cat);
                  if (nextList[0]) {
                    setSelectedMaterialId(nextList[0].id);
                    setSelectedSwatchKey('');
                  }
                }}
                className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-atelier-brass text-atelier-bg font-semibold'
                    : 'bg-atelier-surface text-atelier-muted border brass-hairline hover:text-atelier-ivory'
                }`}
              >
                {MATERIAL_CATEGORY_LABELS[cat]}
              </button>
            );
          })}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Material Collection Selector (4 cols) */}
          <div className="space-y-3 lg:col-span-4">
            {filtered.map((mat) => {
              const isChosen = mat.id === activeMaterial.id;
              const matSwatches = resolveSwatches(mat);
              const previewHex = isChosen
                ? activeSwatch.hex
                : (matSwatches[0]?.hex ?? mat.color_hex);

              return (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => {
                    setSelectedMaterialId(mat.id);
                    setSelectedSwatchKey('');
                  }}
                  className={`w-full rounded-2xl p-4 text-left transition-colors ${
                    isChosen
                      ? 'bg-atelier-elevated border-2 border-atelier-brass shadow-atelier'
                      : 'bg-atelier-surface border brass-hairline hover:border-atelier-brass/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span
                        className="mt-0.5 h-10 w-10 shrink-0 rounded-full border-2 border-white/25 shadow-inner transition-colors"
                        style={{ backgroundColor: previewHex }}
                      />
                      <div>
                        <p className="font-display text-xl font-semibold leading-snug text-atelier-ivory">
                          {mat.name_vi}
                        </p>
                        <p className="mt-0.5 text-xs text-atelier-muted">{mat.origin_vi}</p>
                        {/* Mini swatch fan showing all available colors in this collection */}
                        <div className="mt-2.5 flex items-center gap-2">
                          <div className="flex -space-x-1.5" aria-hidden="true">
                            {matSwatches.slice(0, 6).map((sw) => (
                              <span
                                key={`${mat.id}-${sw.code}-${sw.hex}`}
                                className="h-4 w-4 rounded-full border border-[#14100E] ring-1 ring-white/20"
                                style={{ backgroundColor: sw.hex }}
                              />
                            ))}
                          </div>
                          <span className="text-[11px] font-medium text-atelier-brass">
                            {matSwatches.length} tông màu
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-md bg-atelier-bg px-2.5 py-1 text-[11px] font-medium text-atelier-brass">
                      {mat.warranty_months}T BH
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Macro Loupe & Swatch Spec Sheet (8 cols) */}
          <div className="grid grid-cols-1 gap-6 rounded-2xl bg-atelier-surface p-6 sm:p-8 stitched-border md:grid-cols-12 lg:col-span-8">
            {/* Optical Macro Texture Inspector + Labeled Swatch Palette */}
            <div className="md:col-span-6">
              <div
                onPointerMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = ((e.clientX - rect.left) / rect.width) * 100;
                  const y = ((e.clientY - rect.top) / rect.height) * 100;
                  setZoomPos({ x, y, active: true });
                }}
                onPointerLeave={() => setZoomPos((prev) => ({ ...prev, active: false }))}
                className="relative aspect-[4/3] overflow-hidden rounded-xl border brass-hairline bg-atelier-bg cursor-zoom-in"
              >
                <img
                  src={displayedMacroUrl}
                  alt={`Cận cảnh bề mặt ${activeMaterial.name_vi} — màu ${activeSwatch.name_vi}`}
                  style={
                    zoomPos.active
                      ? {
                          transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                          transform: 'scale(2.25)',
                        }
                      : undefined
                  }
                  className="h-full w-full object-cover transition-transform duration-150"
                />

                {/* Top Transparency Status & Original Photo Compare Toggle */}
                <div
                  onPointerEnter={() => setZoomPos((prev) => ({ ...prev, active: false }))}
                  className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-1.5"
                >
                  <span className="pointer-events-none inline-flex items-center gap-1.5 rounded-lg bg-[#14100E]/90 px-2.5 py-1 text-[11px] font-medium text-atelier-ivory border brass-hairline backdrop-blur-sm shadow-sm">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        !dyeResult.isSimulated || showOriginalCompare
                          ? 'bg-emerald-400'
                          : 'bg-[#C8A46B]'
                      }`}
                    />
                    <span>
                      {!dyeResult.isSimulated
                        ? 'Ảnh chụp mẫu thật tại xưởng'
                        : showOriginalCompare
                          ? 'Ảnh chụp vân gốc tại xưởng'
                          : 'Mô phỏng theo màu chọn'}
                    </span>
                  </span>

                  {dyeResult.isSimulated && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowOriginalCompare((prev) => !prev);
                      }}
                      className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg bg-[#14100E]/90 px-2.5 py-1 text-[11px] font-semibold text-atelier-brass border border-[#C8A46B]/55 hover:bg-[#14100E] hover:border-[#C8A46B] shadow-sm transition-colors"
                    >
                      {showOriginalCompare ? (
                        <>
                          <RotateCcw className="h-3 w-3" aria-hidden="true" />
                          <span>Xem màu chọn</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3 w-3" aria-hidden="true" />
                          <span>Xem ảnh gốc</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Bottom Active Color & Zoom Hint Pill */}
                <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2 rounded-lg bg-[#14100E]/90 px-3 py-2 text-xs backdrop-blur-sm border brass-hairline shadow-sm">
                  <span className="flex min-w-0 items-center gap-2 font-medium text-atelier-ivory">
                    <span
                      className="h-4 w-4 shrink-0 rounded-full border border-white/35"
                      style={{ backgroundColor: activeSwatch.hex }}
                    />
                    <span className="truncate">{activeSwatch.name_vi}</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-atelier-brass">
                    <Search className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Soi vân 2.2x</span>
                  </span>
                </div>
              </div>

              {/* Labeled Atelier Swatch Cards */}
              <div className="mt-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-atelier-muted">
                    Bảng màu thuộc sẵn có ({swatches.length} tông màu):
                  </p>
                  {activeSwatch.code && (
                    <span className="font-mono text-[11px] text-atelier-brass">
                      Mã mẫu: {activeSwatch.code}
                    </span>
                  )}
                </div>

                <div
                  className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2"
                  role="radiogroup"
                  aria-label={`Chọn màu cho ${activeMaterial.name_vi}`}
                >
                  {swatches.map((sw) => {
                    const swKey = `${sw.code}-${sw.hex}`;
                    const isSwActive =
                      sw.code === activeSwatch.code && sw.hex === activeSwatch.hex;
                    const lightChip = isLightHex(sw.hex);

                    return (
                      <button
                        key={swKey}
                        type="button"
                        role="radio"
                        aria-checked={isSwActive}
                        onClick={() => setSelectedSwatchKey(swKey)}
                        className={`flex min-h-[48px] items-center gap-2 rounded-xl px-2.5 py-2 text-left transition-colors ${
                          isSwActive
                            ? 'bg-atelier-elevated border-2 border-[#C8A46B] text-atelier-ivory shadow-sm'
                            : 'bg-[#14100E]/75 border brass-hairline text-atelier-muted hover:border-[#C8A46B]/50 hover:text-atelier-ivory'
                        }`}
                      >
                        <span
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/25 shadow-inner"
                          style={{ backgroundColor: sw.hex }}
                        >
                          {isSwActive && (
                            <Check
                              className={`h-3.5 w-3.5 stroke-[2.5] ${
                                lightChip ? 'text-[#14100E]' : 'text-white'
                              }`}
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-semibold leading-tight text-atelier-ivory">
                            {sw.name_vi}
                          </span>
                          {sw.code && (
                            <span className="mt-0.5 block font-mono text-[10px] leading-none text-atelier-muted">
                              {sw.code}
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Clear Craftsman Explanation Note */}
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border brass-hairline bg-[#14100E]/80 p-3.5 text-xs leading-relaxed text-atelier-muted">
                  <BookOpenCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-atelier-brass"
                    aria-hidden="true"
                  />
                  <p>
                    <strong className="font-semibold text-atelier-ivory">
                      Chú thích mẫu màu:
                    </strong>{' '}
                    Ảnh cận cảnh giữ nguyên 100% vân hạt &amp; mũi khâu của dòng chất liệu, kết hợp
                    mô phỏng sắc độ theo tông màu bạn chọn (bấm{' '}
                    <span className="text-atelier-brass font-medium">Ướm thử lên ghế 3D</span> để
                    xem dáng tổng thể). Vì màn hình có thể lệch màu nhẹ 5–10%, Mr. Thuận luôn mang
                    quyển mẫu thật đến tận nhà miễn phí để bạn chạm tay đối chiếu.
                  </p>
                </div>
              </div>
            </div>

            {/* Technical Specs & Conversion Triggers */}
            <div className="flex flex-col justify-between md:col-span-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-atelier-brass">
                    Mã dòng: {activeMaterial.code}
                    {activeSwatch.code ? ` • Màu: ${activeSwatch.code}` : ''}
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300 border border-emerald-500/30">
                    {activeMaterial.in_stock ? 'Sẵn mẫu tại xưởng' : 'Đặt nhập theo yêu cầu'}
                  </span>
                </div>

                <h3 className="mt-2 font-display text-2xl font-semibold text-atelier-ivory sm:text-3xl">
                  {activeMaterial.name_vi}
                </h3>
                <p className="mt-1 text-xs font-medium text-atelier-brass">
                  Tông đang xem: {activeSwatch.name_vi} ({activeSwatch.hex.toUpperCase()})
                </p>
                <p className="mt-2.5 text-sm text-atelier-muted">{activeMaterial.description_vi}</p>

                <dl className="mt-5 divide-y divide-white/10 rounded-xl bg-[#14100E]/75 px-4 py-2 border brass-hairline text-xs">
                  {Object.entries(activeMaterial.specs_json ?? {}).map(([k, val]) => (
                    <div key={k} className="flex items-center justify-between gap-3 py-2.5">
                      <dt className="text-atelier-muted">{SPEC_LABELS_VI[k] ?? k}</dt>
                      <dd className="font-semibold text-right text-atelier-ivory">{val}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => onPreviewMaterialIn3d(activeMaterial, activeSwatch)}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-atelier-brass px-4 py-2.5 text-sm font-semibold text-atelier-bg hover:bg-[#d6b47c] transition-colors"
                >
                  <Box className="h-4 w-4" aria-hidden="true" />
                  <span>Ướm thử mẫu {activeSwatch.name_vi} lên ghế 3D</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectMaterialForQuote(activeMaterial, activeSwatch)}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-xl border brass-hairline bg-atelier-bg px-4 py-2.5 text-sm font-medium text-atelier-ivory hover:border-atelier-brass transition-colors"
                >
                  Yêu cầu Mr. Thuận mang mẫu {activeSwatch.name_vi} đến tận nhà
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
