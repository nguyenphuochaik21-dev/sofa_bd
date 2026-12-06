import {
  ContactShadows,
  Environment,
  Html,
  Lightformer,
  OrbitControls,
} from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import { Eye, Pause, Play, RotateCcw, ZoomIn } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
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
      position: [0.92, 0.14, 0.25],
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
  { pos: [number, number, number]; target: [number, number, number]; label: string }
> = {
  overview: { pos: [2.45, 1.38, 2.85], target: [0, 0.05, 0], label: 'Góc tổng thể' },
  angle45: { pos: [-2.55, 1.5, 2.35], target: [0, 0.05, 0], label: 'Góc nghiêng' },
  closeup: { pos: [1.05, 0.65, 1.35], target: [0.25, 0.08, 0.05], label: 'Soi vân & chỉ' },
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
  const { camera } = useThree();

  useEffect(() => {
    const cfg = CAMERA_VIEWS[viewKey];
    camera.position.set(...cfg.pos);
    if (controlsRef.current) {
      controlsRef.current.target.set(...cfg.target);
      controlsRef.current.update();
    }
  }, [viewKey, camera, controlsRef]);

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
      maxDistance={5.4}
      minPolarAngle={0.28}
      maxPolarAngle={Math.PI / 2 - 0.04}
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

      {/* Interactive 3D Craftsmanship Hotspots */}
      {showHotspots &&
        hotspots.map((hp, index) => {
          const isOpen = activeHotspotId === hp.id;
          return (
            <Html key={hp.id} position={hp.position} center distanceFactor={6}>
              <div className="relative select-none">
                <button
                  type="button"
                  onClick={() => onSelectHotspot(isOpen ? null : hp.id)}
                  aria-label={hp.title}
                  className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold shadow-lg transition-transform ${
                    isOpen
                      ? 'scale-110 border-atelier-bg bg-atelier-brass text-atelier-bg'
                      : 'border-atelier-brass bg-atelier-bg/90 text-atelier-brass hover:scale-110'
                  }`}
                >
                  {index + 1}
                </button>
                {isOpen && (
                  <div className="mt-2 w-56 rounded-xl bg-atelier-bg/95 p-3 text-left text-xs text-atelier-ivory shadow-atelier border border-atelier-brass/50 backdrop-blur-md">
                    <p className="font-semibold text-atelier-brass">{hp.title}</p>
                    <p className="mt-1 leading-relaxed text-atelier-muted">{hp.detail}</p>
                  </div>
                )}
              </div>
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
  const [showHotspots, setShowHotspots] = useState<boolean>(true);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [viewKey, setViewKey] = useState<CameraViewKey>('overview');
  const controlsRef = { current: null as OrbitControlsImpl | null };

  useEffect(() => {
    setActiveHotspotId(null);
  }, [preset]);

  if (!webglReady) {
    return (
      <div
        data-testid="webgl-fallback"
        className="flex h-full min-h-[420px] flex-col items-center justify-center bg-atelier-bg p-6 text-center"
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
    <div className="relative h-full min-h-[440px] sm:min-h-[540px] w-full bg-atelier-bg">
      {/* Top-Left Live Material Badge */}
      <div className="pointer-events-none absolute left-3.5 top-3.5 z-10 flex items-center gap-2.5 rounded-xl bg-[#211A16]/92 px-3.5 py-2 text-xs backdrop-blur-md border brass-hairline shadow">
        <span
          className="h-4 w-4 shrink-0 rounded-full border border-white/30"
          style={{ backgroundColor: swatch.hex }}
        />
        <div>
          <p className="font-semibold text-atelier-ivory">{MODEL_PRESET_LABELS[preset]}</p>
          <p className="text-[11px] text-atelier-brass">
            {material.name_vi} • {swatch.name_vi}
          </p>
        </div>
      </div>

      {/* Top-Right Studio Toolbar */}
      <div className="absolute right-3.5 top-3.5 z-10 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setAutoRotate((prev) => !prev)}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border brass-hairline bg-[#211A16]/92 px-3 py-1.5 text-xs font-medium text-atelier-ivory backdrop-blur-md hover:border-atelier-brass"
        >
          {autoRotate ? (
            <Pause className="h-3.5 w-3.5 text-atelier-brass" />
          ) : (
            <Play className="h-3.5 w-3.5 text-atelier-brass" />
          )}
          <span>{autoRotate ? 'Tạm dừng xoay' : 'Xoay 360°'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setShowHotspots((prev) => !prev);
            setActiveHotspotId(null);
          }}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium backdrop-blur-md ${
            showHotspots
              ? 'border-atelier-brass bg-atelier-brass/20 text-atelier-ivory'
              : 'brass-hairline bg-atelier-surface/90 text-atelier-muted'
          }`}
        >
          <Eye className="h-3.5 w-3.5 text-atelier-brass" />
          <span>Điểm kỹ thuật</span>
        </button>
      </div>

      {/* Interactive WebGL Canvas */}
      <Canvas
        shadows
        dpr={[1, 2]}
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
          onSelectHotspot={setActiveHotspotId}
        />
        <CameraController
          viewKey={viewKey}
          autoRotate={autoRotate}
          controlsRef={controlsRef}
        />
      </Canvas>

      {/* Bottom Camera Quick-Angle Switcher & Touch Hint */}
      <div className="absolute inset-x-3.5 bottom-3.5 z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(CAMERA_VIEWS) as CameraViewKey[]).map((k) => {
            const active = viewKey === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setViewKey(k)}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium backdrop-blur-md transition-colors ${
                  active
                    ? 'bg-atelier-brass text-atelier-bg font-semibold'
                    : 'bg-atelier-surface/90 text-atelier-ivory border brass-hairline hover:border-atelier-brass'
                }`}
              >
                {k === 'closeup' ? (
                  <ZoomIn className="h-3.5 w-3.5" />
                ) : (
                  <RotateCcw className="h-3.5 w-3.5" />
                )}
                <span>{CAMERA_VIEWS[k].label}</span>
              </button>
            );
          })}
        </div>

        <span className="hidden sm:inline-block rounded-lg bg-atelier-bg/80 px-2.5 py-1 text-[11px] text-atelier-muted backdrop-blur-sm border brass-hairline">
          Kéo chuột / vuốt để xoay 360° • Cuộn để phóng cận vân da
        </span>
      </div>
    </div>
  );
}
