import { RoundedBox } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';
import { getProceduralPbrMaps } from '../materials/pbrTextureFactory';
import { HorizontalPipingLoop, VerticalPipingLoop } from './PipedPerimeter';

export interface SeatingModelSharedProps {
  upholsteryMaterial: THREE.MeshPhysicalMaterial;
  pipingMaterial: THREE.MeshStandardMaterial;
}

/**
 * Luxury L-Shape Sectional Sofa with:
 * - Smoked Walnut plinth & tapered brass-ferrule legs
 * - 2 wide main cushions + extended left chaise lounge module
 * - Twin-needle piped seam borders on cushions
 * - Plush angled backrests & bolster throw pillows
 */
export function LuxurySofaModel({
  upholsteryMaterial,
  pipingMaterial,
}: SeatingModelSharedProps) {
  const walnutMaps = useMemo(() => getProceduralPbrMaps('walnut', 3), []);

  const walnutMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#342117',
        roughness: 0.42,
        clearcoat: 0.3,
        normalMap: walnutMaps.normalMap,
        normalScale: new THREE.Vector2(0.45, 0.45),
      }),
    [walnutMaps]
  );

  const brassMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#C8A46B',
        metalness: 0.88,
        roughness: 0.24,
      }),
    []
  );

  const legPositions: Array<[number, number, number]> = [
    [-1.42, 0.11, -0.52],
    [-0.35, 0.11, -0.52],
    [1.42, 0.11, -0.52],
    [1.42, 0.11, 0.38],
    [-0.35, 0.11, 1.18],
    [-1.42, 0.11, 1.18],
  ];

  return (
    <group position={[0, -0.46, -0.15]}>
      {/* Tapered Walnut Legs + Brushed Brass Ferrules */}
      {legPositions.map(([x, y, z], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh material={walnutMaterial} position={[0, 0.03, 0]} castShadow>
            <cylinderGeometry args={[0.036, 0.024, 0.16, 20]} />
          </mesh>
          <mesh material={brassMaterial} position={[0, -0.075, 0]} castShadow>
            <cylinderGeometry args={[0.025, 0.021, 0.055, 20]} />
          </mesh>
        </group>
      ))}

      {/* Smoked Walnut Architectural Plinth Base */}
      <RoundedBox
        args={[2.02, 0.08, 0.98]}
        radius={0.02}
        smoothness={4}
        position={[0.52, 0.23, -0.08]}
        material={walnutMaterial}
        castShadow
        receiveShadow
      />
      <RoundedBox
        args={[1.04, 0.08, 1.82]}
        radius={0.02}
        smoothness={4}
        position={[-0.98, 0.23, 0.34]}
        material={walnutMaterial}
        castShadow
        receiveShadow
      />

      {/* Upholstered Lower Deck Box */}
      <RoundedBox
        args={[1.98, 0.14, 0.95]}
        radius={0.035}
        smoothness={5}
        position={[0.52, 0.33, -0.08]}
        material={upholsteryMaterial}
        castShadow
        receiveShadow
      />
      <RoundedBox
        args={[1.02, 0.14, 1.79]}
        radius={0.035}
        smoothness={5}
        position={[-0.98, 0.33, 0.34]}
        material={upholsteryMaterial}
        castShadow
        receiveShadow
      />

      {/* Chaise Lounge Cushion (Left Extended Module) */}
      <group position={[-0.92, 0.49, 0.38]}>
        <RoundedBox
          args={[0.88, 0.2, 1.66]}
          radius={0.055}
          smoothness={6}
          material={upholsteryMaterial}
          castShadow
          receiveShadow
        />
        <HorizontalPipingLoop
          width={0.82}
          depth={1.6}
          y={0.098}
          material={pipingMaterial}
        />
      </group>

      {/* Center Seat Cushion */}
      <group position={[0.0, 0.49, -0.04]}>
        <RoundedBox
          args={[0.93, 0.2, 0.84]}
          radius={0.055}
          smoothness={6}
          material={upholsteryMaterial}
          castShadow
          receiveShadow
        />
        <HorizontalPipingLoop
          width={0.87}
          depth={0.78}
          y={0.098}
          material={pipingMaterial}
        />
      </group>

      {/* Right Seat Cushion */}
      <group position={[0.94, 0.49, -0.04]}>
        <RoundedBox
          args={[0.93, 0.2, 0.84]}
          radius={0.055}
          smoothness={6}
          material={upholsteryMaterial}
          castShadow
          receiveShadow
        />
        <HorizontalPipingLoop
          width={0.87}
          depth={0.78}
          y={0.098}
          material={pipingMaterial}
        />
      </group>

      {/* Structural Backrest Wall */}
      <RoundedBox
        args={[3.02, 0.62, 0.18]}
        radius={0.05}
        smoothness={5}
        position={[0.0, 0.64, -0.49]}
        material={upholsteryMaterial}
        castShadow
        receiveShadow
      />

      {/* 3 Plush Angled Backrest Cushions with Edge Piping */}
      {[-0.92, 0.01, 0.94].map((xPos, i) => (
        <group key={i} position={[xPos, 0.78, -0.32]} rotation={[-0.14, 0, 0]}>
          <RoundedBox
            args={[0.9, 0.44, 0.21]}
            radius={0.06}
            smoothness={6}
            material={upholsteryMaterial}
            castShadow
            receiveShadow
          />
          <VerticalPipingLoop
            width={0.82}
            height={0.36}
            z={0.102}
            material={pipingMaterial}
          />
        </group>
      ))}

      {/* Sculpted Left & Right Armrests + Top Piped Seam */}
      <group position={[-1.44, 0.56, -0.04]}>
        <RoundedBox
          args={[0.18, 0.46, 0.96]}
          radius={0.05}
          smoothness={5}
          material={upholsteryMaterial}
          castShadow
          receiveShadow
        />
        <HorizontalPipingLoop
          width={0.13}
          depth={0.9}
          y={0.228}
          thickness={0.006}
          material={pipingMaterial}
        />
      </group>

      <group position={[1.48, 0.56, -0.04]}>
        <RoundedBox
          args={[0.18, 0.46, 0.96]}
          radius={0.05}
          smoothness={5}
          material={upholsteryMaterial}
          castShadow
          receiveShadow
        />
        <HorizontalPipingLoop
          width={0.13}
          depth={0.9}
          y={0.228}
          thickness={0.006}
          material={pipingMaterial}
        />
      </group>

      {/* Cylindrical Tailored Bolster Pillows */}
      <mesh
        position={[1.26, 0.67, -0.06]}
        rotation={[Math.PI / 2, 0, 0.08]}
        material={upholsteryMaterial}
        castShadow
      >
        <cylinderGeometry args={[0.085, 0.085, 0.54, 24]} />
      </mesh>
      <mesh
        position={[-1.24, 0.67, -0.06]}
        rotation={[Math.PI / 2, 0, -0.08]}
        material={upholsteryMaterial}
        castShadow
      >
        <cylinderGeometry args={[0.085, 0.085, 0.54, 24]} />
      </mesh>
    </group>
  );
}
