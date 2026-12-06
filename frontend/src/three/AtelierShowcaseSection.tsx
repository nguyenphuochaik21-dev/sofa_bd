import { Box, Check, Sparkles } from 'lucide-react';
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
      id="phong-thu-3d"
      className="border-b brass-hairline bg-atelier-surface py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-sm font-medium text-atelier-brass">
              <Box className="h-4 w-4" aria-hidden="true" />
              <span>Phòng thử chất liệu &amp; phối màu 3D tương tác 360°</span>
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-atelier-ivory sm:text-4xl lg:text-5xl">
              Xoay 360°, phóng cận mặt da và ướm màu trực quan trước khi may
            </h2>
          </div>

          {/* 3D Seating Model Selector */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Chọn kiểu dáng ghế 3D">
            {PRESETS.map((preset) => {
              const isSelected = preset === activePreset;
              return (
                <button
                  key={preset}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onChangePreset(preset)}
                  className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                    isSelected
                      ? 'bg-atelier-brass text-atelier-bg font-semibold'
                      : 'bg-atelier-bg text-atelier-muted border brass-hairline hover:text-atelier-ivory'
                  }`}
                >
                  {MODEL_PRESET_LABELS[preset]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-7 lg:grid-cols-12">
          {/* Interactive 3D Stage (8 cols) */}
          <div className="relative min-h-[420px] sm:min-h-[520px] overflow-hidden rounded-2xl bg-atelier-bg shadow-atelier stitched-border lg:col-span-8">
            {canvasSlot ?? (
              <div className="relative flex h-full min-h-[420px] sm:min-h-[520px] flex-col items-center justify-center p-6 text-center">
                <img
                  src={PRESET_FALLBACK_IMAGE[activePreset]}
                  alt={MODEL_PRESET_LABELS[activePreset]}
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

          {/* Right Tactile Swatch & Finish Control Panel (4 cols) */}
          <div className="flex flex-col justify-between rounded-2xl bg-atelier-bg p-6 stitched-border lg:col-span-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-atelier-brass">
                1. Chọn dòng chất liệu bọc
              </p>
              <div className="mt-3 space-y-2">
                {materials.map((mat) => {
                  const isChosen = mat.id === activeMaterial.id;
                  return (
                    <button
                      key={mat.id}
                      type="button"
                      onClick={() => onChangeMaterial(mat)}
                      className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs transition-colors ${
                        isChosen
                          ? 'bg-atelier-elevated border border-atelier-brass text-atelier-ivory'
                          : 'bg-atelier-surface border border-transparent text-atelier-muted hover:text-atelier-ivory'
                      }`}
                    >
                      <span className="font-medium">{mat.name_vi}</span>
                      <span className="text-[11px] text-atelier-brass">{mat.origin_vi.split('(')[0]}</span>
                    </button>
                  );
                })}
              </div>

              <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-atelier-brass">
                2. Chọn sắc độ màu ({activeSwatch.name_vi})
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {swatches.map((sw) => {
                  const isSw = sw.hex === activeSwatch.hex && sw.code === activeSwatch.code;
                  return (
                    <button
                      key={`${sw.code}-${sw.hex}`}
                      type="button"
                      onClick={() => onChangeSwatch(sw)}
                      title={sw.name_vi}
                      aria-label={`Đổi màu 3D sang ${sw.name_vi}`}
                      className={`flex h-11 w-11 items-center justify-center rounded-full border-2 transition-transform ${
                        isSw
                          ? 'scale-110 border-atelier-brass ring-2 ring-atelier-brass/40'
                          : 'border-white/20 hover:border-white/60'
                      }`}
                      style={{ backgroundColor: sw.hex }}
                    >
                      {isSw && <Check className="h-4 w-4 text-white drop-shadow" />}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 rounded-xl bg-atelier-surface p-3.5 border brass-hairline">
                <label className="flex cursor-pointer items-center justify-between gap-3 text-xs text-atelier-ivory">
                  <span>Đường gân &amp; chỉ khâu đôi nổi tương phản kem/đồng</span>
                  <input
                    type="checkbox"
                    checked={stitchingContrast}
                    onChange={onToggleStitchingContrast}
                    className="h-4 w-4 accent-[#C8A46B]"
                  />
                </label>
              </div>
            </div>

            <div className="mt-6 border-t brass-hairline pt-5">
              <div className="mb-3 flex items-center justify-between text-xs text-atelier-muted">
                <span>Độ nhám bề mặt (Roughness):</span>
                <span className="font-mono text-atelier-ivory">
                  {activeMaterial.pbr_config?.roughness ?? 0.44}
                </span>
              </div>
              <button
                type="button"
                onClick={handleSendToQuote}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-atelier-brass px-4 py-3 text-sm font-semibold text-atelier-bg hover:bg-[#d6b47c] transition-colors"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Nhận báo giá cấu hình đang chọn</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
