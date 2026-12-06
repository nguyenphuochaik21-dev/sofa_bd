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
  thickness_mm: 'Độ dày',
  abrasion_cycles: 'Độ bền',
  water_resistant: 'Kháng thấm',
  breathability: 'Thoáng khí',
  pet_friendly: 'Chống trầy',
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

  const specEntries = Object.entries(activeMaterial.specs_json ?? {}).slice(0, 4);

  return (
    <section id="chat-lieu" className="border-b brass-hairline bg-atelier-bg py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="text-xs sm:text-sm font-medium text-atelier-brass">
              Quyển mẫu da &amp; vải tuyển chọn tại xưởng
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-semibold text-atelier-ivory sm:text-4xl">
              Soi cận cảnh vân hạt &amp; chọn tông màu yêu thích
            </h2>
          </div>

          {/* 1-Tap Category Filter Pills */}
          <div
            className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 no-scrollbar sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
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
                  className={`min-h-[42px] shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-atelier-brass text-atelier-bg font-semibold shadow-sm'
                      : 'bg-atelier-surface text-atelier-muted border brass-hairline hover:border-atelier-brass/50 hover:text-atelier-ivory'
                  }`}
                >
                  {MATERIAL_CATEGORY_LABELS[cat]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-7">
          {/* Left Material Collection Selector — Horizontal snap strip on mobile, compact list on PC */}
          <div className="-mx-1 flex gap-3 overflow-x-auto snap-x snap-mandatory px-1 pb-2 no-scrollbar lg:mx-0 lg:col-span-4 lg:block lg:space-y-2.5 lg:overflow-visible lg:px-0 lg:pb-0">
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
                  className={`w-[264px] sm:w-[290px] shrink-0 snap-start rounded-2xl p-3.5 text-left transition-colors lg:w-full ${
                    isChosen
                      ? 'bg-atelier-elevated border-2 border-atelier-brass shadow-atelierCard'
                      : 'bg-atelier-surface atelier-panel hover:border-atelier-brass/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="h-9 w-9 shrink-0 rounded-full border-2 border-white/25 shadow-inner transition-colors"
                        style={{ backgroundColor: previewHex }}
                      />
                      <div className="min-w-0">
                        <p className="truncate font-display text-lg font-semibold leading-snug text-atelier-ivory">
                          {mat.name_vi}
                        </p>
                        <p className="truncate text-xs text-atelier-muted">
                          {mat.origin_vi} • {matSwatches.length} màu
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-md bg-atelier-bg px-2 py-1 text-[11px] font-medium text-atelier-brass border brass-hairline">
                      {mat.warranty_months}T
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Macro Loupe & Clean Swatch Picker (8 cols) */}
          <div className="rounded-2xl bg-atelier-surface p-5 sm:p-7 stitched-border lg:col-span-8">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
              {/* Macro Loupe Frame */}
              <div className="md:col-span-6">
                <div className="mb-2 flex items-center justify-between gap-1.5">
                  <span className="inline-flex min-w-0 items-center gap-1.5 rounded-lg border brass-hairline bg-atelier-bg/90 px-2.5 py-1 text-[10.5px] sm:text-[11px] font-medium text-atelier-ivory">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        !dyeResult.isSimulated || showOriginalCompare
                          ? 'bg-emerald-400'
                          : 'bg-atelier-brass'
                      }`}
                    />
                    <span className="truncate">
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
                      onClick={() => setShowOriginalCompare((prev) => !prev)}
                      className="inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-lg border border-atelier-brass/55 bg-atelier-bg px-2.5 py-1 text-[10.5px] sm:text-[11px] font-semibold text-atelier-brass hover:border-atelier-brass transition-colors"
                    >
                      {showOriginalCompare ? (
                        <>
                          <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>Xem màu chọn</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>Xem ảnh gốc</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                <div
                  onClick={() =>
                    setZoomPos((prev) => ({
                      x: 50,
                      y: 50,
                      active: !prev.active,
                    }))
                  }
                  onPointerMove={(e) => {
                    if (e.pointerType !== 'mouse') return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = ((e.clientX - rect.left) / rect.width) * 100;
                    const y = ((e.clientY - rect.top) / rect.height) * 100;
                    setZoomPos({ x, y, active: true });
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType !== 'mouse') return;
                    setZoomPos((prev) => ({ ...prev, active: false }));
                  }}
                  className="relative aspect-[4/3] overflow-hidden rounded-xl border brass-hairline bg-atelier-bg cursor-zoom-in select-none"
                >
                  <img
                    src={displayedMacroUrl}
                    alt={`Cận cảnh bề mặt ${activeMaterial.name_vi} — màu ${activeSwatch.name_vi}`}
                    loading="lazy"
                    decoding="async"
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

                  <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2 rounded-lg border brass-hairline bg-atelier-bg/90 px-3 py-1.5 text-xs backdrop-blur-sm">
                    <span className="flex min-w-0 items-center gap-2 font-medium text-atelier-ivory">
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/35"
                        style={{ backgroundColor: activeSwatch.hex }}
                      />
                      <span className="truncate">{activeSwatch.name_vi}</span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-atelier-brass">
                      <Search className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{zoomPos.active ? 'Đang soi 2.2x' : 'Soi 2.2x'}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Clean Summary + Compact Pill Specs (No heavy spreadsheet clutter) */}
              <div className="md:col-span-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-atelier-brass">
                    {activeMaterial.code}
                  </span>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                    {activeMaterial.in_stock !== false ? 'Sẵn mẫu tại xưởng' : 'Đặt nhập riêng'}
                  </span>
                </div>

                <h3 className="mt-2 font-display text-2xl font-semibold text-atelier-ivory sm:text-[1.75rem]">
                  {activeMaterial.name_vi}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-atelier-muted line-clamp-3">
                  {activeMaterial.description_vi}
                </p>

                {specEntries.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {specEntries.map(([k, val]) => (
                      <div
                        key={k}
                        className="rounded-xl border brass-hairline bg-atelier-bg/80 px-3 py-2 text-xs"
                      >
                        <span className="block text-[11px] text-atelier-muted">
                          {SPEC_LABELS_VI[k] ?? k}
                        </span>
                        <strong className="mt-0.5 block truncate font-semibold text-atelier-ivory">
                          {val}
                        </strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Interactive Swatches & Concise Action Bar */}
            <div className="mt-5 border-t brass-hairline pt-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-atelier-muted">
                  Chọn tông màu ({swatches.length} màu sẵn có):
                </p>
                {activeSwatch.code && (
                  <span className="font-mono text-[11px] text-atelier-brass">
                    Mã mẫu: {activeSwatch.code}
                  </span>
                )}
              </div>

              <div
                className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3"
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
                      className={`flex min-h-[46px] items-center gap-2.5 rounded-xl px-3 py-2 text-left transition-colors ${
                        isSwActive
                          ? 'bg-atelier-elevated border-2 border-atelier-brass text-atelier-ivory'
                          : 'bg-atelier-bg/80 border brass-hairline text-atelier-muted hover:border-atelier-brass/50 hover:text-atelier-ivory'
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
                        <span className="block truncate text-xs font-semibold text-atelier-ivory">
                          {sw.name_vi}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="mt-3.5 flex items-center gap-2 text-xs text-atelier-muted">
                <BookOpenCheck className="h-4 w-4 shrink-0 text-atelier-brass" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-atelier-ivory">Chú thích mẫu màu:</strong>{' '}
                  Giữ nguyên 100% vân thật mô phỏng theo tông chọn — Mr. Thuận mang quyển mẫu thật
                  đến tận nhà đối chiếu miễn phí.
                </span>
              </p>

              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => onPreviewMaterialIn3d(activeMaterial, activeSwatch)}
                  className="inline-flex flex-1 min-h-[46px] items-center justify-center gap-2 rounded-xl bg-atelier-brass px-4 py-2.5 text-sm font-semibold text-atelier-bg hover:bg-[#d6b47c] transition-colors"
                >
                  <Box className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Ướm thử mẫu {activeSwatch.name_vi} lên ghế 3D</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectMaterialForQuote(activeMaterial, activeSwatch)}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-xl border brass-hairline bg-atelier-bg px-4 py-2.5 text-sm font-medium text-atelier-ivory hover:border-atelier-brass transition-colors"
                >
                  Mang mẫu này tư vấn tận nhà
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
