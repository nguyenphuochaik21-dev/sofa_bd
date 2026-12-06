import * as THREE from 'three';
import type { PbrConfig } from '../../types/domain';

type TextureKind = 'cowhide' | 'microfiber' | 'velvet' | 'woven' | 'walnut';

interface CachedMaps {
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.DataTexture;
}

const mapCache = new Map<string, CachedMaps>();

/**
 * Deterministic fast hash for repeatable procedural grain synthesis.
 */
function hash2(x: number, y: number, seed = 1337): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function valueNoiseTileable(u: number, v: number, freq: number, seed: number): number {
  const x = u * freq;
  const y = v * freq;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);

  const ix0 = ((x0 % freq) + freq) % freq;
  const iy0 = ((y0 % freq) + freq) % freq;
  const ix1 = (ix0 + 1) % freq;
  const iy1 = (iy0 + 1) % freq;

  const n00 = hash2(ix0, iy0, seed);
  const n10 = hash2(ix1, iy0, seed);
  const n01 = hash2(ix0, iy1, seed);
  const n11 = hash2(ix1, iy1, seed);

  const nx0 = n00 + (n10 - n00) * sx;
  const nx1 = n01 + (n11 - n01) * sx;
  return nx0 + (nx1 - nx0) * sy;
}

/**
 * Cellular pebble height function simulating natural full-grain cowhide pores & creases.
 */
function cowhideHeight(u: number, v: number): number {
  const freq = 26;
  const gx = u * freq;
  const gy = v * freq;
  const cx = Math.floor(gx);
  const cy = Math.floor(gy);

  let minDist = 10;
  let secondDist = 10;

  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      const nx = (((cx + dx) % freq) + freq) % freq;
      const ny = (((cy + dy) % freq) + freq) % freq;
      const px = cx + dx + 0.18 + 0.64 * hash2(nx, ny, 11);
      const py = cy + dy + 0.18 + 0.64 * hash2(nx, ny, 29);
      const dist = Math.hypot(gx - px, gy - py);
      if (dist < minDist) {
        secondDist = minDist;
        minDist = dist;
      } else if (dist < secondDist) {
        secondDist = dist;
      }
    }
  }

  const cellEdge = Math.min(1, (secondDist - minDist) * 2.4);
  const dome = Math.sqrt(cellEdge);
  const macroCrease = valueNoiseTileable(u, v, 8, 71) * 0.25;
  return dome * 0.75 + macroCrease;
}

function sampleHeight(kind: TextureKind, u: number, v: number): number {
  switch (kind) {
    case 'cowhide':
      return cowhideHeight(u, v);
    case 'microfiber': {
      const fine = valueNoiseTileable(u, v, 64, 101) * 0.55;
      const mid = valueNoiseTileable(u, v, 24, 203) * 0.45;
      return fine + mid;
    }
    case 'velvet': {
      const nap = valueNoiseTileable(u, v, 96, 307) * 0.65;
      const sweep = Math.sin(u * Math.PI * 12 + valueNoiseTileable(u, v, 10, 311) * 2.5) * 0.18 + 0.18;
      return nap + sweep;
    }
    case 'woven': {
      const threads = 36;
      const wu = (u * threads) % 1;
      const wv = (v * threads) % 1;
      const iu = Math.floor(u * threads);
      const iv = Math.floor(v * threads);
      const warpOver = (iu + iv) % 2 === 0;
      const warpProfile = Math.sin(wu * Math.PI);
      const weftProfile = Math.sin(wv * Math.PI);
      const yarn = warpOver
        ? warpProfile * (0.75 + 0.25 * weftProfile)
        : weftProfile * (0.75 + 0.25 * warpProfile);
      const slub = valueNoiseTileable(u, v, 18, 409) * 0.15;
      return yarn * 0.85 + slub;
    }
    case 'walnut': {
      const grain = Math.sin((v * 18 + valueNoiseTileable(u, v, 6, 509) * 1.8) * Math.PI);
      return 0.5 + 0.5 * grain;
    }
  }
}

/**
 * Generates and caches seamless tangent-space Normal + Roughness DataTextures on GPU.
 */
export function getProceduralPbrMaps(kind: TextureKind, repeatScale = 7): CachedMaps {
  const cacheKey = `${kind}:${repeatScale.toFixed(1)}`;
  const hit = mapCache.get(cacheKey);
  if (hit) return hit;

  const size = 256;
  const heights = new Float32Array(size * size);

  for (let y = 0; y < size; y += 1) {
    const v = y / size;
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      heights[y * size + x] = sampleHeight(kind, u, v);
    }
  }

  const normalData = new Uint8Array(size * size * 4);
  const roughData = new Uint8Array(size * size * 4);

  const strength =
    kind === 'woven' ? 3.2 : kind === 'cowhide' ? 2.6 : kind === 'microfiber' ? 1.2 : 1.4;

  for (let y = 0; y < size; y += 1) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x += 1) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;

      const hL = heights[y * size + xm];
      const hR = heights[y * size + xp];
      const hD = heights[ym * size + x];
      const hU = heights[yp * size + x];
      const hC = heights[y * size + x];

      const dx = (hL - hR) * strength;
      const dy = (hD - hU) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, dz);

      const idx = (y * size + x) * 4;
      normalData[idx] = Math.round(((dx * invLen) * 0.5 + 0.5) * 255);
      normalData[idx + 1] = Math.round(((dy * invLen) * 0.5 + 0.5) * 255);
      normalData[idx + 2] = Math.round(((dz * invLen) * 0.5 + 0.5) * 255);
      normalData[idx + 3] = 255;

      // Valleys/creases are slightly rougher than raised leather domes
      const roughVal = Math.min(255, Math.max(40, Math.round((1.0 - hC * 0.35) * 235)));
      roughData[idx] = roughVal;
      roughData[idx + 1] = roughVal;
      roughData[idx + 2] = roughVal;
      roughData[idx + 3] = 255;
    }
  }

  const normalMap = new THREE.DataTexture(normalData, size, size, THREE.RGBAFormat);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(repeatScale, repeatScale);
  normalMap.needsUpdate = true;

  const roughnessMap = new THREE.DataTexture(roughData, size, size, THREE.RGBAFormat);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(repeatScale, repeatScale);
  roughnessMap.needsUpdate = true;

  const bundle = { normalMap, roughnessMap };
  mapCache.set(cacheKey, bundle);
  return bundle;
}

/**
 * Computes physical material properties from a catalog MaterialItem + active Swatch hex.
 */
export function buildUpholsteryPhysicalProps(colorHex: string, pbr?: Partial<PbrConfig>) {
  const textureType = pbr?.textureType ?? 'cowhide';
  const grainScale = pbr?.grainScale ?? 7;
  const maps = getProceduralPbrMaps(textureType, grainScale);

  const baseColor = new THREE.Color(colorHex || '#9E5A34');
  const sheenTint = baseColor.clone().lerp(new THREE.Color('#ffffff'), 0.38);
  const nScale = pbr?.normalScale ?? 1.05;

  return {
    color: baseColor,
    normalMap: maps.normalMap,
    roughnessMap: maps.roughnessMap,
    normalScale: new THREE.Vector2(nScale, nScale),
    roughness: pbr?.roughness ?? 0.44,
    metalness: pbr?.metalness ?? 0.02,
    clearcoat: pbr?.clearcoat ?? 0.18,
    clearcoatRoughness: pbr?.clearcoatRoughness ?? 0.38,
    sheen: pbr?.sheen ?? 0.15,
    sheenRoughness: pbr?.sheenRoughness ?? 0.55,
    sheenColor: sheenTint,
  };
}
