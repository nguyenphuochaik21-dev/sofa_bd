import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FALLBACK_MATERIALS } from '../data/fallbackCatalog';
import AtelierCanvas from '../three/AtelierCanvas';
import {
  buildUpholsteryPhysicalProps,
  getProceduralPbrMaps,
} from '../three/materials/pbrTextureFactory';

describe('3D PBR Engine & WebGL Atelier Safeguards', () => {
  it('Synthesizes and caches procedural normal & roughness DataTextures for all upholstery families', () => {
    const cowhide = getProceduralPbrMaps('cowhide', 7);
    const cowhideCached = getProceduralPbrMaps('cowhide', 7);
    const velvet = getProceduralPbrMaps('velvet', 18);
    const woven = getProceduralPbrMaps('woven', 16);

    expect(cowhide).toBe(cowhideCached);
    expect(cowhide.normalMap.image.width).toBe(256);
    expect(cowhide.roughnessMap.image.height).toBe(256);
    expect(velvet.normalMap).not.toBe(cowhide.normalMap);
    expect(woven.roughnessMap).toBeDefined();
  });

  it('Maps MaterialItem PBR config and swatch hex into physical clearcoat/sheen parameters', () => {
    const cognacProps = buildUpholsteryPhysicalProps(
      '#9E5A34',
      FALLBACK_MATERIALS[0].pbr_config
    );
    expect(cognacProps.roughness).toBeCloseTo(0.44);
    expect(cognacProps.clearcoat).toBeCloseTo(0.18);
    expect(cognacProps.normalMap).toBeDefined();

    const velvetProps = buildUpholsteryPhysicalProps(
      '#383A3F',
      FALLBACK_MATERIALS[1].pbr_config
    );
    expect(velvetProps.sheen).toBeCloseTo(1.0);
  });

  it('Renders graceful Vietnamese fallback in headless environments without WebGL', () => {
    render(
      <AtelierCanvas
        preset="sofa"
        material={FALLBACK_MATERIALS[0]}
        swatch={{ name_vi: 'Nâu Da Bò Cognac', hex: '#9E5A34', code: 'CG-01' }}
        stitchingContrast={true}
      />
    );

    expect(screen.getByTestId('webgl-fallback')).toBeInTheDocument();
    expect(screen.getByText(/Ghế Sofa Góc Luxury/i)).toBeInTheDocument();
  });
});
