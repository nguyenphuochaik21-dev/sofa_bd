import * as THREE from 'three';

interface HorizontalPipingLoopProps {
  width: number;
  depth: number;
  y?: number;
  thickness?: number;
  material: THREE.Material;
}

/**
 * Renders 4 thin cylindrical welt-cord seams around the horizontal perimeter
 * of a seat cushion so the center leather/fabric surface remains 100% exposed.
 */
export function HorizontalPipingLoop({
  width,
  depth,
  y = 0,
  thickness = 0.008,
  material,
}: HorizontalPipingLoopProps) {
  const hw = width / 2;
  const hd = depth / 2;

  return (
    <group position={[0, y, 0]}>
      {/* Front & Back welt cords */}
      <mesh position={[0, 0, hd]} rotation={[0, 0, Math.PI / 2]} material={material}>
        <cylinderGeometry args={[thickness, thickness, width, 12]} />
      </mesh>
      <mesh position={[0, 0, -hd]} rotation={[0, 0, Math.PI / 2]} material={material}>
        <cylinderGeometry args={[thickness, thickness, width, 12]} />
      </mesh>
      {/* Left & Right welt cords */}
      <mesh position={[-hw, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={material}>
        <cylinderGeometry args={[thickness, thickness, depth, 12]} />
      </mesh>
      <mesh position={[hw, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={material}>
        <cylinderGeometry args={[thickness, thickness, depth, 12]} />
      </mesh>
    </group>
  );
}

interface VerticalPipingLoopProps {
  width: number;
  height: number;
  z?: number;
  thickness?: number;
  material: THREE.Material;
}

/**
 * Renders 4 thin cylindrical welt-cord seams around the vertical face perimeter
 * of a backrest or headrest cushion.
 */
export function VerticalPipingLoop({
  width,
  height,
  z = 0,
  thickness = 0.008,
  material,
}: VerticalPipingLoopProps) {
  const hw = width / 2;
  const hh = height / 2;

  return (
    <group position={[0, 0, z]}>
      {/* Top & Bottom cords */}
      <mesh position={[0, hh, 0]} rotation={[0, 0, Math.PI / 2]} material={material}>
        <cylinderGeometry args={[thickness, thickness, width, 12]} />
      </mesh>
      <mesh position={[0, -hh, 0]} rotation={[0, 0, Math.PI / 2]} material={material}>
        <cylinderGeometry args={[thickness, thickness, width, 12]} />
      </mesh>
      {/* Left & Right cords */}
      <mesh position={[-hw, 0, 0]} material={material}>
        <cylinderGeometry args={[thickness, thickness, height, 12]} />
      </mesh>
      <mesh position={[hw, 0, 0]} material={material}>
        <cylinderGeometry args={[thickness, thickness, height, 12]} />
      </mesh>
    </group>
  );
}
