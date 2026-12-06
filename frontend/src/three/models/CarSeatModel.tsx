import { RoundedBox } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';
import type { SeatingModelSharedProps } from './LuxurySofaModel';
import { VerticalPipingLoop } from './PipedPerimeter';

/**
 * Bespoke SUV / Luxury Grand Tourer Captain Car Seat ("Ghế Xe Hơi Bespoke"):
 * - Metallic floor slide rails + sculpted side trim + brass recline dial
 * - Deep contoured thigh bolsters & lateral rib/shoulder bolsters
 * - Quilted rib center seat & backrest inserts with contrast/matching piping
 * - Integrated sculpted sport-luxury headrest with brass collar grommets
 */
export function CarSeatModel({
  upholsteryMaterial,
  pipingMaterial,
}: SeatingModelSharedProps) {
  const railMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1C1B1A',
        metalness: 0.78,
        roughness: 0.32,
      }),
    []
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

  return (
    <group position={[0, -0.62, 0.04]}>
      {/* Automotive Slide Rails & Lower Trim */}
      {[-0.26, 0.26].map((rx, i) => (
        <RoundedBox
          key={i}
          args={[0.06, 0.045, 0.76]}
          radius={0.01}
          smoothness={3}
          position={[rx, 0.05, 0.02]}
          material={railMaterial}
          castShadow
        />
      ))}

      <RoundedBox
        args={[0.64, 0.14, 0.68]}
        radius={0.03}
        smoothness={4}
        position={[0, 0.15, 0.02]}
        material={railMaterial}
        castShadow
      />

      {/* Recline & Lumbar Control Dial */}
      <mesh
        position={[0.34, 0.17, -0.14]}
        rotation={[0, 0, Math.PI / 2]}
        material={brassMaterial}
      >
        <cylinderGeometry args={[0.045, 0.045, 0.025, 24]} />
      </mesh>

      {/* Seat Pan Center Quilted Insert */}
      <group position={[0, 0.28, 0.06]}>
        <RoundedBox
          args={[0.44, 0.14, 0.68]}
          radius={0.045}
          smoothness={5}
          material={upholsteryMaterial}
          castShadow
          receiveShadow
        />
        {/* Quilted Channel Ribs on Seat Insert */}
        {[-0.2, -0.07, 0.06, 0.19].map((qz) => (
          <RoundedBox
            key={qz}
            args={[0.38, 0.022, 0.09]}
            radius={0.01}
            smoothness={4}
            position={[0, 0.068, qz]}
            material={upholsteryMaterial}
            castShadow
          />
        ))}
        {/* Front Thigh Extension Cushion */}
        <RoundedBox
          args={[0.46, 0.12, 0.15]}
          radius={0.045}
          smoothness={5}
          position={[0, -0.01, 0.37]}
          rotation={[0.2, 0, 0]}
          material={upholsteryMaterial}
          castShadow
        />
      </group>

      {/* Sculpted Left & Right Thigh Lateral Bolsters + Contrast Piping */}
      {[-0.27, 0.27].map((bx, idx) => (
        <group
          key={idx}
          position={[bx, 0.33, 0.06]}
          rotation={[0.04, 0, bx < 0 ? -0.22 : 0.22]}
        >
          <RoundedBox
            args={[0.15, 0.19, 0.72]}
            radius={0.055}
            smoothness={6}
            material={upholsteryMaterial}
            castShadow
            receiveShadow
          />
          <RoundedBox
            args={[0.018, 0.195, 0.725]}
            radius={0.008}
            smoothness={3}
            position={[bx < 0 ? 0.068 : -0.068, 0.02, 0]}
            material={pipingMaterial}
          />
        </group>
      ))}

      {/* Recline Backrest Assembly */}
      <group position={[0, 0.86, -0.24]} rotation={[-0.2, 0, 0]}>
        {/* Rear Hard-Back Leather Shell */}
        <RoundedBox
          args={[0.62, 0.96, 0.11]}
          radius={0.045}
          smoothness={5}
          position={[0, 0, -0.05]}
          material={upholsteryMaterial}
          castShadow
        />

        {/* Quilted Center Backrest Insert */}
        <RoundedBox
          args={[0.38, 0.84, 0.13]}
          radius={0.045}
          smoothness={5}
          position={[0, -0.02, 0.02]}
          material={upholsteryMaterial}
          castShadow
          receiveShadow
        />

        {/* Diamond/Channel Quilt Ribs on Backrest */}
        {[-0.28, -0.14, 0.0, 0.14, 0.28].map((qy) => (
          <RoundedBox
            key={qy}
            args={[0.34, 0.1, 0.028]}
            radius={0.012}
            smoothness={4}
            position={[0, qy, 0.082]}
            material={upholsteryMaterial}
            castShadow
          />
        ))}

        {/* Deep Sport-Luxury Rib & Shoulder Side Wings + Piping */}
        {[-0.25, 0.25].map((wx, idx) => (
          <group
            key={idx}
            position={[wx, -0.02, 0.06]}
            rotation={[0, wx < 0 ? 0.28 : -0.28, 0]}
          >
            <RoundedBox
              args={[0.15, 0.86, 0.18]}
              radius={0.055}
              smoothness={6}
              material={upholsteryMaterial}
              castShadow
              receiveShadow
            />
            <RoundedBox
              args={[0.018, 0.87, 0.185]}
              radius={0.008}
              smoothness={3}
              position={[wx < 0 ? 0.068 : -0.068, 0, 0.03]}
              material={pipingMaterial}
            />
          </group>
        ))}

        {/* Brass Headrest Guide Grommets & Twin Rods */}
        {[-0.11, 0.11].map((hx, idx) => (
          <group key={idx} position={[hx, 0.51, -0.01]}>
            <mesh material={brassMaterial}>
              <cylinderGeometry args={[0.022, 0.022, 0.02, 16]} />
            </mesh>
            <mesh position={[0, 0.05, 0]} material={railMaterial}>
              <cylinderGeometry args={[0.011, 0.011, 0.1, 14]} />
            </mesh>
          </group>
        ))}

        {/* Contoured Bespoke Headrest + Piping */}
        <group position={[0, 0.65, 0.03]}>
          <RoundedBox
            args={[0.38, 0.25, 0.16]}
            radius={0.05}
            smoothness={6}
            material={upholsteryMaterial}
            castShadow
            receiveShadow
          />
          <VerticalPipingLoop
            width={0.31}
            height={0.18}
            z={0.078}
            material={pipingMaterial}
          />
        </group>
      </group>
    </group>
  );
}
