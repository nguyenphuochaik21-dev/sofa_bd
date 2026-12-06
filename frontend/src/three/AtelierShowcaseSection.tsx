import { Box, Check, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type {
  CustomizerSelection,
  MaterialItem,
  Model3dPreset,
  SwatchOption,
} from '../types/domain';
import { MODEL_PRESET_LABELS } from '../utils/format';

interface AtelierShowcaseSectionProps {
  materials: MaterialItem[];
  activePreset: Model3dPreset;
  activeMaterial: MaterialItem;
  activeSwatch: SwatchOption;
  stitchingContrast: boolean;
  onChangePreset: (preset: Model3dPreset) => void;
  onChangeMaterial: (material: MaterialItem) => void;
  onChangeSwatch: (swatch: SwatchOption) => void;
  onToggleStitchingContrast: () => void;
  onApplySelectionToQuote: (selection: CustomizerSelection) => void;
  canvasSlot?: React.ReactNode;
}

const PRESETS: Model3dPreset[] = ['sofa', 'executive_chair', 'car_seat'];

const PRESET_FALLBACK_IMAGE: Record<Model3dPreset, string> = {
  sofa: '/assets/services/service-sofa-luxury.png',
  executive_chair: '/assets/services/service-executive-chair.png',
  car_seat: '/assets/services/service-car-seat.png',
  office_chair: '/assets/services/service-executive-chair.png',
};

export function AtelierShowcaseSection({
  materials,
  activePreset,
  activeMaterial,
  activeSwatch,
  stitchingContrast,
  onChangePreset,
  onChangeMaterial,
  onChangeSwatch,
  onToggleStitchingContrast,
  onApplySelectionToQuote,
  canvasSlot,
}: AtelierShowcaseSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [shouldMountCanvas, setShouldMountCanvas] = useState<boolean>(
    () => typeof IntersectionObserver === 'undefined'
  );

  // Lazy-initialize heavy WebGL Three.js context only when scrolling near #phong-thu-3d
  useEffect(() => {
    if (shouldMountCanvas || typeof IntersectionObserver === 'undefined') return;
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldMountCanvas(true);
          observer.disconnect();
        }
      },
      { rootMargin: '450px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldMountCanvas]);

  const swatches =
    activeMaterial.swatches_json && activeMaterial.swatches_json.length > 0
      ? activeMaterial.swatches_json
      : [
          {
            name_vi: activeMaterial.color_name_vi,
            hex: activeMaterial.color_hex,
            code: activeMaterial.code,
          },
        ];

  const handleSendToQuote = () => {
    onApplySelectionToQuote({
      preset: activePreset,
      presetLabelVi: MODEL_PRESET_LABELS[activePreset],
      materialId: activeMaterial.id,
      materialCode: activeMaterial.code,
      materialNameVi: activeMaterial.name_vi,
      colorNameVi: activeSwatch.name_vi,
      colorHex: activeSwatch.hex,
      stitchingContrast,
    });
  };

  return (
    <section
      ref={sectionRef}
      id="phong-thu-3d"
      className="border-b brass-hairline bg-atelier-surface py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-atelier-brass">
              <Box className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Phòng thử chất liệu 3D 360°</span>
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-semibold text-atelier-ivory sm:text-4xl">
              Xoay 360° &amp; ướm màu da trực quan trước khi may
            </h2>
          </div>

          {/* 1-Tap 3D Seating Model Selector */}
          <div
            className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 no-scrollbar sm:mx-0 sm:px-0 sm:pb-0 lg:shrink-0"
            role="tablist"
            aria-label="Chọn kiểu dáng ghế 3D"
          >
            {PRESETS.map((preset) => {
              const isSelected = preset === activePreset;
              return (
                <button
                  key={preset}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setShouldMountCanvas(true);
                    onChangePreset(preset);
                  }}
                  className={`min-h-[42px] shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs xl:text-sm font-medium transition-colors ${
                    isSelected
                      ? 'bg-atelier-brass text-atelier-bg font-semibold shadow-sm'
                      : 'bg-atelier-bg text-atelier-muted border brass-hairline hover:border-atelier-brass/50 hover:text-atelier-ivory'
                  }`}
                >
                  {MODEL_PRESET_LABELS[preset]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-7">
          {/* Interactive 3D Stage (8 cols) */}
          <div className="relative flex flex-col overflow-hidden rounded-2xl bg-atelier-bg shadow-atelier stitched-border lg:col-span-8">
            {shouldMountCanvas && canvasSlot ? (
              canvasSlot
            ) : (
              <div className="relative flex min-h-[420px] flex-1 sm:min-h-[540px] flex-col items-center justify-center p-6 text-center">
                <img
                  src={PRESET_FALLBACK_IMAGE[activePreset]}
                  alt={MODEL_PRESET_LABELS[activePreset]}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover opacity-35"
                />
                <div className="relative z-10 max-w-md rounded-2xl bg-atelier-surface/90 p-6 backdrop-blur-md border brass-hairline">
                  <span
                    className="mx-auto block h-12 w-12 rounded-full border-2 border-atelier-brass shadow-md"
                    style={{ backgroundColor: activeSwatch.hex }}
                  />
                  <p className="mt-3 font-display text-2xl font-semibold text-atelier-ivory">
                    {MODEL_PRESET_LABELS[activePreset]}
                  </p>
                  <p className="mt-1 text-sm text-atelier-brass">
                    {activeMaterial.name_vi} — {activeSwatch.name_vi}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right Clean Tactile Swatch & Finish Control Panel (4 cols) */}
          <div className="flex flex-col justify-between rounded-2xl bg-atelier-bg p-5 sm:p-6 atelier-panel lg:col-span-4">
            <div>
              <p className="text-xs font-semibold text-atelier-brass">
                1. Chọn dòng chất liệu
              </p>
              <div className="mt-2.5 space-y-2">
                {materials.map((mat) => {
                  const isChosen = mat.id === activeMaterial.id;
                  return (
                    <button
                      key={mat.id}
                      type="button"
                      onClick={() => {
                        setShouldMountCanvas(true);
                        onChangeMaterial(mat);
                      }}
                      className={`flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-xl px-3.5 py-2 text-left text-xs transition-colors ${
                        isChosen
                          ? 'bg-atelier-elevated border border-atelier-brass text-atelier-ivory shadow-sm'
                          : 'bg-atelier-surface border brass-hairline text-atelier-muted hover:border-atelier-brass/45 hover:text-atelier-ivory'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/30"
                          style={{ backgroundColor: mat.color_hex }}
                        />
                        <span className="truncate font-medium">{mat.name_vi}</span>
                      </span>
                      <span className="shrink-0 text-[11px] text-atelier-brass">
                        {mat.origin_vi.split('(')[0]?.split('—')[0]?.trim()}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex items-baseline justify-between gap-2">
                <p className="text-xs font-semibold text-atelier-brass">
                  2. Đổi màu sắc
                </p>
                <span className="truncate text-xs text-atelier-ivory font-medium">
                  {activeSwatch.name_vi}
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {swatches.map((sw) => {
                  const isSw = sw.hex === activeSwatch.hex && sw.code === activeSwatch.code;
                  return (
                    <button
                      key={`${sw.code}-${sw.hex}`}
                      type="button"
                      onClick={() => {
                        setShouldMountCanvas(true);
                        onChangeSwatch(sw);
                      }}
                      title={sw.name_vi}
                      aria-label={`Đổi màu 3D sang ${sw.name_vi}`}
                      className={`flex h-11 w-11 items-center justify-center rounded-full border-2 transition-transform ${
                        isSw
                          ? 'scale-105 border-atelier-brass ring-2 ring-atelier-brass/40'
                          : 'border-atelier-ivory/25 hover:border-atelier-ivory/65'
                      }`}
                      style={{ backgroundColor: sw.hex }}
                    >
                      {isSw && <Check className="h-4 w-4 text-white drop-shadow" />}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 rounded-xl bg-atelier-surface p-3 border brass-hairline">
                <label className="flex cursor-pointer items-center justify-between gap-3 text-xs text-atelier-ivory">
                  <span>Viền gân &amp; chỉ khâu đôi nổi tương phản</span>
                  <input
                    type="checkbox"
                    checked={stitchingContrast}
                    onChange={onToggleStitchingContrast}
                    className="h-4 w-4 shrink-0 accent-[#C8A46B]"
                  />
                </label>
              </div>
            </div>

            <div className="mt-5 border-t brass-hairline pt-4">
              <button
                type="button"
                onClick={handleSendToQuote}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-atelier-brass px-4 py-3 text-sm font-semibold text-atelier-bg hover:bg-[#d6b47c] transition-colors"
              >
                <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Nhận báo giá cấu hình đang chọn</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
