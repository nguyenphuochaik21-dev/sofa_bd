import { RoundedBox } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';
import { getProceduralPbrMaps } from '../materials/pbrTextureFactory';
import type { SeatingModelSharedProps } from './LuxurySofaModel';
import { HorizontalPipingLoop, VerticalPipingLoop } from './PipedPerimeter';

/**
 * Executive Director Chair ("Ghế Chủ Tịch Ốp Gỗ Óc Chó"):
 * - 5-star carved walnut & brushed brass base with casters
 * - Waterfall plush seat cushion + piped welt border
 * - 3-tier ergonomic lumbar, thoracic tufted backrest, and executive headrest
 * - Curved solid walnut armrests with padded leather arm caps & brass studs
 */
export function ExecutiveChairModel({
  upholsteryMaterial,
  pipingMaterial,
}: SeatingModelSharedProps) {
  const walnutMaps = useMemo(() => getProceduralPbrMaps('walnut', 3), []);

  const walnutMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#2F1D14',
        roughness: 0.36,
        clearcoat: 0.38,
        normalMap: walnutMaps.normalMap,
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

  const darkSteelMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1E1C1A',
        metalness: 0.72,
        roughness: 0.34,
      }),
    []
  );

  const starAngles = [0, 1, 2, 3, 4].map((i) => (i * Math.PI * 2) / 5);

  return (
    <group position={[0, -0.68, 0]}>
      {/* 5-Star Walnut & Brass Base + Twin Casters */}
      <group position={[0, 0.14, 0]}>
        <mesh material={darkSteelMaterial} position={[0, 0.06, 0]} castShadow>
          <cylinderGeometry args={[0.065, 0.08, 0.12, 24]} />
        </mesh>

        {starAngles.map((ang, i) => (
          <group key={i} rotation={[0, ang, 0]}>
            <RoundedBox
              args={[0.07, 0.048, 0.44]}
              radius={0.015}
              smoothness={4}
              position={[0, 0.02, 0.21]}
              rotation={[0.08, 0, 0]}
              material={walnutMaterial}
              castShadow
            />
            {/* Brass Toe Cap */}
            <RoundedBox
              args={[0.074, 0.02, 0.09]}
              radius={0.008}
              smoothness={3}
              position={[0, 0.032, 0.39]}
              material={brassMaterial}
            />
            {/* Caster Wheel */}
            <mesh
              position={[0, -0.045, 0.4]}
              rotation={[0, 0, Math.PI / 2]}
              material={darkSteelMaterial}
              castShadow
            >
              <cylinderGeometry args={[0.038, 0.038, 0.035, 18]} />
            </mesh>
          </group>
        ))}

        {/* Pneumatic Cylinder & Tilt Mechanism */}
        <mesh material={darkSteelMaterial} position={[0, 0.25, 0]} castShadow>
          <cylinderGeometry args={[0.036, 0.042, 0.32, 20]} />
        </mesh>
        <RoundedBox
          args={[0.32, 0.07, 0.34]}
          radius={0.015}
          smoothness={3}
          position={[0, 0.42, 0]}
          material={darkSteelMaterial}
        />
        {/* Brass Tension Adjustment Lever */}
        <mesh
          position={[0.21, 0.42, 0.04]}
          rotation={[0, 0, Math.PI / 2]}
          material={brassMaterial}
        >
          <cylinderGeometry args={[0.01, 0.01, 0.16, 12]} />
        </mesh>
      </group>

      {/* Carved Walnut Seat Trim Frame */}
      <RoundedBox
        args={[0.76, 0.07, 0.72]}
        radius={0.025}
        smoothness={4}
        position={[0, 0.61, 0.03]}
        material={walnutMaterial}
        castShadow
        receiveShadow
      />

      {/* Plush Ergonomic Seat Cushion + Piped Seam */}
      <group position={[0, 0.71, 0.04]}>
        <RoundedBox
          args={[0.72, 0.16, 0.68]}
          radius={0.05}
          smoothness={6}
          material={upholsteryMaterial}
          castShadow
          receiveShadow
        />
        <HorizontalPipingLoop
          width={0.64}
          depth={0.6}
          y={0.078}
          material={pipingMaterial}
        />
      </group>

      {/* High-Back Sculpted Walnut Outer Shell & Multi-Tier Leather Backrest */}
      <group position={[0, 1.24, -0.27]} rotation={[-0.14, 0, 0]}>
        {/* Outer Walnut Back Shell */}
        <RoundedBox
          args={[0.74, 1.08, 0.07]}
          radius={0.03}
          smoothness={5}
          position={[0, 0, -0.06]}
          material={walnutMaterial}
          castShadow
        />

        {/* Lower Lumbar Bolster */}
        <RoundedBox
          args={[0.66, 0.28, 0.15]}
          radius={0.06}
          smoothness={6}
          position={[0, -0.34, 0.03]}
          material={upholsteryMaterial}
          castShadow
          receiveShadow
        />

        {/* Mid-Thoracic Tufted Cushion + Recessed Buttons */}
        <RoundedBox
          args={[0.66, 0.38, 0.15]}
          radius={0.06}
          smoothness={6}
          position={[0, 0.01, 0.025]}
          material={upholsteryMaterial}
          castShadow
          receiveShadow
        />
        {[-0.14, 0.14].map((bx) =>
          [-0.06, 0.1].map((by) => (
            <mesh
              key={`${bx}-${by}`}
              position={[bx, by, 0.102]}
              rotation={[Math.PI / 2, 0, 0]}
              material={brassMaterial}
            >
              <cylinderGeometry args={[0.014, 0.014, 0.015, 16]} />
            </mesh>
          ))
        )}

        {/* Executive Plush Headrest + Piping */}
        <RoundedBox
          args={[0.68, 0.29, 0.17]}
          radius={0.055}
          smoothness={6}
          position={[0, 0.37, 0.04]}
          material={upholsteryMaterial}
          castShadow
          receiveShadow
        />
        <group position={[0, 0.37, 0]}>
          <VerticalPipingLoop
            width={0.6}
            height={0.22}
            z={0.122}
            material={pipingMaterial}
          />
        </group>

        {/* Side Wing Bolsters */}
        {[-0.33, 0.33].map((sx, idx) => (
          <RoundedBox
            key={idx}
            args={[0.09, 0.96, 0.16]}
            radius={0.035}
            smoothness={5}
            position={[sx, 0.0, 0.02]}
            material={upholsteryMaterial}
            castShadow
          />
        ))}
      </group>

      {/* Left & Right Curved Walnut Armrests + Padded Leather Caps + Brass Studs */}
      {[-0.41, 0.41].map((ax, idx) => (
        <group key={idx} position={[ax, 0.88, 0.02]}>
          {/* Front & Rear Walnut Arm Pillars */}
          <RoundedBox
            args={[0.065, 0.3, 0.07]}
            radius={0.02}
            smoothness={4}
            position={[0, -0.1, 0.21]}
            rotation={[-0.2, 0, 0]}
            material={walnutMaterial}
            castShadow
          />
          <RoundedBox
            args={[0.065, 0.32, 0.07]}
            radius={0.02}
            smoothness={4}
            position={[0, -0.08, -0.22]}
            rotation={[0.15, 0, 0]}
            material={walnutMaterial}
            castShadow
          />
          {/* Walnut Arm Rail */}
          <RoundedBox
            args={[0.085, 0.055, 0.56]}
            radius={0.02}
            smoothness={4}
            position={[0, 0.06, 0]}
            material={walnutMaterial}
            castShadow
          />
          {/* Padded Leather Armrest Pad */}
          <RoundedBox
            args={[0.1, 0.055, 0.48]}
            radius={0.024}
            smoothness={5}
            position={[0, 0.105, 0.01]}
            material={upholsteryMaterial}
            castShadow
          />
          {/* Brass Nailhead Trim Row */}
          {[-0.18, -0.09, 0, 0.09, 0.18].map((sz) => (
            <mesh
              key={sz}
              position={[ax > 0 ? 0.048 : -0.048, 0.075, sz]}
              rotation={[0, 0, Math.PI / 2]}
              material={brassMaterial}
            >
              <sphereGeometry args={[0.007, 10, 10]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
