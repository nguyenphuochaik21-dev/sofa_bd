import {
  ContactShadows,
  Environment,
  Html,
  Lightformer,
  OrbitControls,
} from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import { Eye, Pause, Play, RotateCcw, X, ZoomIn } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { MaterialItem, Model3dPreset, SwatchOption } from '../types/domain';
import { MODEL_PRESET_LABELS } from '../utils/format';
import { buildUpholsteryPhysicalProps } from './materials/pbrTextureFactory';
import { CarSeatModel } from './models/CarSeatModel';
import { ExecutiveChairModel } from './models/ExecutiveChairModel';
import { LuxurySofaModel } from './models/LuxurySofaModel';

export interface AtelierCanvasProps {
  preset: Model3dPreset;
  material: MaterialItem;
  swatch: SwatchOption;
  stitchingContrast: boolean;
}

interface HotspotItem {
  id: string;
  position: [number, number, number];
  title: string;
  detail: string;
}

const HOTSPOTS_BY_PRESET: Record<Model3dPreset, HotspotItem[]> = {
  sofa: [
    {
      id: 'sofa-stitch',
      position: [0.24, 0.22, 0.18],
      title: 'Đường diễu chỉ đôi chỉ dù Ý',
      detail: 'May gân nổi đều tăm tắp trên máy khâu da 2 kim, chịu lực căng lớn không bung đường nối.',
    },
    {
      id: 'sofa-foam',
      position: [-0.9, 0.08, 0.45],
      title: 'Lõi đệm mút đúc lạnh D40',
      detail: 'Độ đàn hồi cao kết hợp lớp gòn tơ 3cm bên trên giúp ngồi êm sâu mà không xẹp lún góc chữ L.',
    },
    {
      id: 'sofa-frame',
      position: [1.38, -0.32, 0.22],
      title: 'Khung gỗ tự nhiên & Chân bọc đồng',
      detail: 'Gia cố mộng gỗ chống kêu cót két, chân gỗ óc chó bọc chụp đồng xước chống ẩm sàn.',
    },
  ],
  executive_chair: [
    {
      id: 'chair-headrest',
      position: [0.0, 0.9, -0.18],
      title: 'Tựa đầu & Đệm lưng đa tầng',
      detail: 'Đắp phom công thái học nâng đỡ đốt sống cổ và thắt lưng suốt ngày làm việc dài.',
    },
    {
      id: 'chair-arm',
      position: [0.42, 0.28, 0.12],
      title: 'Tay gỗ óc chó đính đinh đồng',
      detail: 'Đánh bóng phục hồi vân gỗ tự nhiên kết hợp ốp đệm tay da mềm và đinh tán đồng cổ điển.',
    },
    {
      id: 'chair-base',
      position: [0.0, -0.46, 0.24],
      title: 'Ty hơi & Mâm ngả bảo dưỡng chuẩn',
      detail: 'Kiểm tra thay thế ty hơi chịu tải 150kg và bánh xe PU di chuyển êm không trầy sàn gỗ.',
    },
  ],
  car_seat: [
    {
      id: 'car-quilt',
      position: [0.0, 0.28, -0.12],
      title: 'Lưng ghế chần múi thoáng khí',
      detail: 'Tạo rãnh lưu thông không khí giảm hầm nóng lưng khi di chuyển đường dài dưới nắng miền Nam.',
    },
    {
      id: 'car-bolster',
      position: [0.28, -0.22, 0.2],
      title: 'Má ghế định hình & Chỉ túi khí chuẩn',
      detail: 'Phục hồi hai bên má ghế bị xẹp và may chỉ tiêu chuẩn an toàn tương thích túi khí hông.',
    },
  ],
  office_chair: [],
};

type CameraViewKey = 'overview' | 'angle45' | 'closeup';

const CAMERA_VIEWS: Record<
  CameraViewKey,
  { pos: [number, number, number]; target: [number, number, number]; label: string; shortLabel: string }
> = {
  overview: { pos: [2.45, 1.38, 2.85], target: [0, 0.05, 0], label: 'Góc tổng thể', shortLabel: 'Tổng thể' },
  angle45: { pos: [-2.55, 1.5, 2.35], target: [0, 0.05, 0], label: 'Góc nghiêng', shortLabel: 'Góc nghiêng' },
  closeup: { pos: [1.05, 0.65, 1.35], target: [0.25, 0.08, 0.05], label: 'Soi vân & chỉ', shortLabel: 'Soi vân' },
};

function detectWebGlSupport(): boolean {
  if (
    typeof window === 'undefined' ||
    typeof document === 'undefined' ||
    !('WebGLRenderingContext' in window)
  ) {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function CameraController({
  viewKey,
  autoRotate,
  controlsRef,
}: {
  viewKey: CameraViewKey;
  autoRotate: boolean;
  controlsRef: React.MutableRefObject<OrbitControlsImpl | null>;
}) {
  const { camera, size, invalidate } = useThree();

  useEffect(() => {
    const cfg = CAMERA_VIEWS[viewKey];
    const aspect = size.height > 0 ? size.width / size.height : 1.45;
    // Scale camera distance smoothly on portrait/square viewports so wide L-sofa never clips
    const distanceScale = aspect < 1.42 ? Math.min(1.62, 1.42 / Math.max(0.72, aspect)) : 1;

    camera.position.set(
      cfg.pos[0] * distanceScale,
      cfg.pos[1] * (1 + (distanceScale - 1) * 0.42),
      cfg.pos[2] * distanceScale
    );
    if (controlsRef.current) {
      controlsRef.current.target.set(...cfg.target);
      controlsRef.current.update();
    }
    invalidate();
  }, [viewKey, camera, controlsRef, size.width, size.height, invalidate]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      autoRotate={autoRotate}
      autoRotateSpeed={1.1}
      enableDamping
      dampingFactor={0.06}
      enablePan={false}
      minDistance={1.25}
      maxDistance={6.8}
      minPolarAngle={0.28}
      maxPolarAngle={Math.PI / 2 - 0.04}
      onChange={() => invalidate()}
    />
  );
}

function SceneContents({
  preset,
  material,
  swatch,
  stitchingContrast,
  showHotspots,
  activeHotspotId,
  onSelectHotspot,
}: AtelierCanvasProps & {
  showHotspots: boolean;
  activeHotspotId: string | null;
  onSelectHotspot: (id: string | null) => void;
}) {
  const upholsteryMaterial = useMemo(() => {
    const props = buildUpholsteryPhysicalProps(swatch.hex, material.pbr_config);
    return new THREE.MeshPhysicalMaterial(props);
  }, [swatch.hex, material.pbr_config]);

  const pipingMaterial = useMemo(() => {
    const pipingHex = stitchingContrast ? '#EADFCB' : swatch.hex;
    return new THREE.MeshStandardMaterial({
      color: pipingHex,
      roughness: stitchingContrast ? 0.65 : 0.45,
      metalness: 0.05,
    });
  }, [stitchingContrast, swatch.hex]);

  // Dispose transient GPU materials cleanly when swatches/materials change
  useEffect(() => {
    return () => {
      upholsteryMaterial.dispose();
    };
  }, [upholsteryMaterial]);

  useEffect(() => {
    return () => {
      pipingMaterial.dispose();
    };
  }, [pipingMaterial]);

  const normalizedPreset = preset === 'office_chair' ? 'executive_chair' : preset;
  const hotspots = HOTSPOTS_BY_PRESET[normalizedPreset] ?? [];

  return (
    <>
      <color attach="background" args={['#14100E']} />
      <ambientLight intensity={0.45} />

      {/* Warm Atelier Key Light */}
      <directionalLight
        position={[3.8, 5.2, 3.4]}
        intensity={2.1}
        color="#FFF3E0"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {/* Subtle Cool Rim Light to Reveal Leather Grain & Velvet Grazing Sheen */}
      <directionalLight position={[-3.5, 2.8, -2.8]} intensity={0.95} color="#CBD8E8" />
      <pointLight position={[0, 2.2, 2.2]} intensity={0.55} color="#FFE4BD" />

      {/* 100% Local GPU Studio PMREM Environment (Zero External Network Dependency) */}
      <Environment frames={1} resolution={256}>
        <Lightformer
          intensity={2.4}
          rotation-x={Math.PI / 2}
          position={[0, 4.5, -1]}
          scale={[8, 8, 1]}
          color="#FFF5E6"
        />
        <Lightformer
          intensity={1.8}
          rotation-y={Math.PI / 2}
          position={[-5, 2, 0]}
          scale={[6, 3, 1]}
          color="#F5D7B0"
        />
        <Lightformer
          intensity={1.5}
          rotation-y={-Math.PI / 2}
          position={[5, 2, 1]}
          scale={[6, 3, 1]}
          color="#D8E2F0"
        />
      </Environment>

      {/* Active 3D Seating Assembly */}
      {normalizedPreset === 'sofa' && (
        <LuxurySofaModel
          upholsteryMaterial={upholsteryMaterial}
          pipingMaterial={pipingMaterial}
        />
      )}
      {normalizedPreset === 'executive_chair' && (
        <ExecutiveChairModel
          upholsteryMaterial={upholsteryMaterial}
          pipingMaterial={pipingMaterial}
        />
      )}
      {normalizedPreset === 'car_seat' && (
        <CarSeatModel
          upholsteryMaterial={upholsteryMaterial}
          pipingMaterial={pipingMaterial}
        />
      )}

      {/* Ground Contact Shadow */}
      <ContactShadows
        position={[0, -0.58, 0]}
        opacity={0.68}
        scale={7.5}
        blur={2.2}
        far={2.6}
        color="#050302"
      />

      {/* Interactive 3D Craftsmanship Hotspots — Crisp screen-space pins (no giant 3D scale) */}
      {showHotspots &&
        hotspots.map((hp, index) => {
          const isOpen = activeHotspotId === hp.id;
          return (
            <Html key={hp.id} position={hp.position} center zIndexRange={[10, 0]}>
              <button
                type="button"
                onClick={() => onSelectHotspot(isOpen ? null : hp.id)}
                aria-label={hp.title}
                aria-expanded={isOpen}
                className={`flex h-7 w-7 sm:h-8 sm:w-8 select-none items-center justify-center rounded-full border-2 text-xs font-bold tabular-nums shadow-lg transition-transform ${
                  isOpen
                    ? 'scale-110 border-atelier-bg bg-atelier-brass text-atelier-bg ring-2 ring-atelier-brass/50'
                    : 'border-atelier-brass bg-atelier-bg/90 text-atelier-brass hover:scale-110'
                }`}
              >
                {index + 1}
              </button>
            </Html>
          );
        })}
    </>
  );
}

export default function AtelierCanvas({
  preset,
  material,
  swatch,
  stitchingContrast,
}: AtelierCanvasProps) {
  const [webglReady] = useState<boolean>(() => detectWebGlSupport());
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [isStageVisible, setIsStageVisible] = useState<boolean>(true);
  const [showHotspots, setShowHotspots] = useState<boolean>(true);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [viewKey, setViewKey] = useState<CameraViewKey>('overview');
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  // Automatically suspend continuous 60fps WebGL loop when #phong-thu-3d scrolls off-screen
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const el = stageContainerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsStageVisible(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const normalizedPreset = preset === 'office_chair' ? 'executive_chair' : preset;
  const hotspots = HOTSPOTS_BY_PRESET[normalizedPreset] ?? [];
  const activeHotspotIndex = hotspots.findIndex((h) => h.id === activeHotspotId);
  const activeHotspot = activeHotspotIndex >= 0 ? hotspots[activeHotspotIndex] : null;

  useEffect(() => {
    setActiveHotspotId(null);
  }, [preset]);

  if (!webglReady) {
    return (
      <div
        data-testid="webgl-fallback"
        className="flex h-full min-h-[420px] flex-1 flex-col items-center justify-center bg-atelier-bg p-6 text-center"
      >
        <span
          className="h-14 w-14 rounded-full border-2 border-atelier-brass shadow-md"
          style={{ backgroundColor: swatch.hex }}
        />
        <p className="mt-4 font-display text-2xl font-semibold text-atelier-ivory">
          {MODEL_PRESET_LABELS[preset]}
        </p>
        <p className="mt-1 text-sm text-atelier-brass">
          {material.name_vi} — {swatch.name_vi}
        </p>
        <p className="mt-2 max-w-md text-xs text-atelier-muted">
          Trình duyệt hiện tại đang tắt tăng tốc phần cứng đồ họa WebGL. Bạn vẫn có thể chọn màu da
          và gửi cấu hình nhận báo giá bình thường.
        </p>
      </div>
    );
  }

  return (
    <div ref={stageContainerRef} className="flex h-full w-full flex-col bg-atelier-bg">
      {/* 1. Non-Overlapping Studio Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b brass-hairline bg-atelier-surface/95 px-3.5 py-2.5 sm:px-5 sm:py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="h-4 w-4 shrink-0 rounded-full border border-white/30 shadow-inner"
            style={{ backgroundColor: swatch.hex }}
          />
          <div className="min-w-0">
            <p className="truncate text-xs sm:text-sm font-semibold text-atelier-ivory">
              {MODEL_PRESET_LABELS[preset]}
            </p>
            <p className="truncate text-[11px] text-atelier-brass">
              {material.name_vi} • {swatch.name_vi}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border brass-hairline bg-atelier-bg px-3 py-1.5 text-xs font-medium text-atelier-ivory hover:border-atelier-brass transition-colors"
          >
            {autoRotate ? (
              <Pause className="h-3.5 w-3.5 shrink-0 text-atelier-brass" />
            ) : (
              <Play className="h-3.5 w-3.5 shrink-0 text-atelier-brass" />
            )}
            <span>{autoRotate ? 'Tạm dừng xoay' : 'Xoay 360°'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowHotspots((prev) => !prev);
              setActiveHotspotId(null);
            }}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
              showHotspots
                ? 'border-atelier-brass bg-atelier-brass/20 text-atelier-ivory'
                : 'brass-hairline bg-atelier-bg text-atelier-muted hover:text-atelier-ivory'
            }`}
          >
            <Eye className="h-3.5 w-3.5 shrink-0 text-atelier-brass" />
            <span>Điểm kỹ thuật</span>
          </button>
        </div>
      </div>

      {/* 2. Pure Interactive WebGL Stage */}
      <div className="relative h-[330px] sm:h-[440px] lg:h-[470px] w-full flex-1 bg-atelier-bg">
        <Canvas
          shadows
          dpr={[1, 1.75]}
          frameloop={autoRotate && isStageVisible ? 'always' : 'demand'}
          camera={{ position: [2.45, 1.38, 2.85], fov: 38 }}
          gl={{
            antialias: true,
            preserveDrawingBuffer: true,
            toneMapping: THREE.ACESFilmicToneMapping,
          }}
        >
          <SceneContents
            preset={preset}
            material={material}
            swatch={swatch}
            stitchingContrast={stitchingContrast}
            showHotspots={showHotspots}
            activeHotspotId={activeHotspotId}
            onSelectHotspot={(id) => {
              setActiveHotspotId(id);
              if (id) setAutoRotate(false);
            }}
          />
          <CameraController
            viewKey={viewKey}
            autoRotate={autoRotate}
            controlsRef={controlsRef}
          />
        </Canvas>

        {/* Anchored Hotspot Craftsmanship Callout (Never clips outside canvas edges) */}
        {activeHotspot && showHotspots && (
          <div className="absolute inset-x-3 bottom-3 z-20 mx-auto max-w-md rounded-xl border border-atelier-brass/55 bg-atelier-bg/95 p-3.5 text-left text-xs text-atelier-ivory shadow-atelier backdrop-blur-md">
            <div className="flex items-start justify-between gap-2">
              <p className="font-semibold text-atelier-brass">
                Điểm kỹ thuật {activeHotspotIndex + 1}: {activeHotspot.title}
              </p>
              <button
                type="button"
                onClick={() => setActiveHotspotId(null)}
                aria-label="Đóng chú thích kỹ thuật"
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-atelier-muted hover:bg-atelier-surface hover:text-atelier-ivory"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-1 leading-relaxed text-atelier-muted">{activeHotspot.detail}</p>
          </div>
        )}
      </div>

      {/* 3. Non-Clipping Bottom Camera Angle Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t brass-hairline bg-atelier-surface/95 px-3 py-2.5 sm:px-5">
        <div className="grid w-full grid-cols-3 gap-1.5 sm:flex sm:w-auto">
          {(Object.keys(CAMERA_VIEWS) as CameraViewKey[]).map((k) => {
            const active = viewKey === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setViewKey(k)}
                className={`inline-flex min-h-[38px] items-center justify-center gap-1 sm:gap-1.5 rounded-xl px-1.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-medium transition-colors ${
                  active
                    ? 'bg-atelier-brass text-atelier-bg font-semibold'
                    : 'bg-atelier-bg text-atelier-ivory border brass-hairline hover:border-atelier-brass'
                }`}
              >
                {k === 'closeup' ? (
                  <ZoomIn className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                )}
                <span className="sm:hidden">{CAMERA_VIEWS[k].shortLabel}</span>
                <span className="hidden sm:inline">{CAMERA_VIEWS[k].label}</span>
              </button>
            );
          })}
        </div>

        <span className="hidden xl:inline-block text-[11px] text-atelier-muted">
          Kéo chuột / vuốt để xoay 360° • Cuộn để phóng cận vân da
        </span>
      </div>
    </div>
  );
}
