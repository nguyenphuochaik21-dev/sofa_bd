import type { PbrConfig } from '../../types/domain';

export interface DyedMacroResult {
  url: string;
  isSimulated: boolean;
}

interface BasePhotoProfile {
  width: number;
  height: number;
  srcL: Float32Array;
  srcC: Float32Array;
  p02: number;
  p50: number;
  p98: number;
  medA: number;
  medB: number;
  medC: number;
}

const SRGB_TO_LINEAR = new Float32Array(256);
for (let i = 0; i < 256; i += 1) {
  const s = i / 255;
  SRGB_TO_LINEAR[i] = s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function linearToSrgbByte(x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 255;
  const s = x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
  return Math.round(s * 255);
}

function rgbBytesToOklab(r: number, g: number, b: number): [number, number, number] {
  const lr = SRGB_TO_LINEAR[r] ?? 0;
  const lg = SRGB_TO_LINEAR[g] ?? 0;
  const lb = SRGB_TO_LINEAR[b] ?? 0;

  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);

  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklabToLinearRgb(L: number, a: number, b: number): [number, number, number] {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export function parseHexToRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, '');
  if (clean.length !== 6) return [158, 90, 52];
  const num = Number.parseInt(clean, 16);
  if (Number.isNaN(num)) return [158, 90, 52];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

const profileCache = new Map<string, Promise<BasePhotoProfile | null>>();
const dyedUrlCache = new Map<string, DyedMacroResult>();

function canUseCanvas2d(): boolean {
  if (typeof document === 'undefined') return false;
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return false;
  try {
    const testCanvas = document.createElement('canvas');
    return Boolean(testCanvas.getContext('2d'));
  } catch {
    return false;
  }
}

function loadBasePhotoProfile(srcUrl: string): Promise<BasePhotoProfile | null> {
  const cached = profileCache.get(srcUrl);
  if (cached) return cached;

  const promise = new Promise<BasePhotoProfile | null>((resolve) => {
    if (!canUseCanvas2d()) {
      resolve(null);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        const maxWidth = 760;
        const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
        const width = Math.max(1, Math.round(img.naturalWidth * scale));
        const height = Math.max(1, Math.round(img.naturalHeight * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const { data } = ctx.getImageData(0, 0, width, height);
        const total = width * height;
        const srcL = new Float32Array(total);
        const srcC = new Float32Array(total);

        const sampledL: number[] = [];
        const sampledA: number[] = [];
        const sampledB: number[] = [];

        for (let i = 0; i < total; i += 1) {
          const idx = i * 4;
          const [L, a, b] = rgbBytesToOklab(data[idx] ?? 0, data[idx + 1] ?? 0, data[idx + 2] ?? 0);
          srcL[i] = L;
          srcC[i] = Math.hypot(a, b);
          if ((i & 7) === 0) {
            sampledL.push(L);
            sampledA.push(a);
            sampledB.push(b);
          }
        }

        const sortedL = [...sampledL].sort((x, y) => x - y);
        const len = sortedL.length || 1;
        const p02 = sortedL[Math.floor(len * 0.02)] ?? 0.12;
        const p50 = sortedL[Math.floor(len * 0.5)] ?? 0.55;
        const p98 = sortedL[Math.floor(len * 0.98)] ?? 0.9;

        // Average opponent chroma around the surface midtone band
        let sumA = 0;
        let sumB = 0;
        let bandCount = 0;
        for (let k = 0; k < sampledL.length; k += 1) {
          const sl = sampledL[k] ?? 0;
          if (Math.abs(sl - p50) <= 0.08) {
            sumA += sampledA[k] ?? 0;
            sumB += sampledB[k] ?? 0;
            bandCount += 1;
          }
        }
        const medA = bandCount > 0 ? sumA / bandCount : 0;
        const medB = bandCount > 0 ? sumB / bandCount : 0;
        const medC = Math.hypot(medA, medB);

        resolve({
          width,
          height,
          srcL,
          srcC,
          p02,
          p50,
          p98,
          medA,
          medB,
          medC,
        });
      } catch {
        resolve(null);
      }
    };

    img.onerror = () => resolve(null);
    img.src = srcUrl;
  });

  profileCache.set(srcUrl, promise);
  return promise;
}

/**
 * Generates a perceptually accurate OKLab-dyed macro surface preview
 * while preserving natural leather pores, velvet sheen, woven yarn depth,
 * and contrast saddle-stitching threads.
 */
export async function generateDyedMacroPreview(
  srcUrl: string,
  targetHex: string,
  textureType: PbrConfig['textureType'] = 'cowhide'
): Promise<DyedMacroResult> {
  const normalizedHex = targetHex.trim().toUpperCase();
  const cacheKey = `${srcUrl}::${normalizedHex}::${textureType}`;
  const existing = dyedUrlCache.get(cacheKey);
  if (existing) return existing;

  const profile = await loadBasePhotoProfile(srcUrl);
  if (!profile) {
    return { url: srcUrl, isSimulated: false };
  }

  const [tr, tg, tb] = parseHexToRgb(normalizedHex);
  const [targetL, targetA, targetB] = rgbBytesToOklab(tr, tg, tb);

  // If the selected swatch color is optically close to the studio photo's native color,
  // display the untouched original studio photograph.
  const deltaE = Math.hypot(
    (profile.p50 - targetL) * 0.85,
    profile.medA - targetA,
    profile.medB - targetB
  );

  if (deltaE < 0.072) {
    const nativeResult: DyedMacroResult = { url: srcUrl, isSimulated: false };
    dyedUrlCache.set(cacheKey, nativeResult);
    return nativeResult;
  }

  const canvas = document.createElement('canvas');
  canvas.width = profile.width;
  canvas.height = profile.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { url: srcUrl, isSimulated: false };
  }

  const imageData = ctx.createImageData(profile.width, profile.height);
  const out = imageData.data;

  const L_mid = Math.min(0.92, Math.max(0.19, targetL));
  const isVelvet = textureType === 'velvet';
  const shadowFloor = Math.max(0.045, L_mid - (0.18 + 0.22 * L_mid));
  const highlightCeil = Math.min(
    0.975,
    L_mid + (isVelvet ? 0.38 : 0.28) * (1 - 0.62 * L_mid) + 0.04
  );

  const loDenom = Math.max(0.08, profile.p50 - profile.p02);
  const hiDenom = Math.max(0.06, profile.p98 - profile.p50);
  const hasContrastStitch = textureType === 'cowhide' && profile.medC > 0.068;

  // Ecru / warm ivory contrast saddle-stitching thread in OKLab
  const stitchL = L_mid >= 0.75 ? 0.935 : 0.895;
  const stitchA = 0.005;
  const stitchB = 0.024;

  const total = profile.width * profile.height;
  const { srcL, srcC, p02, p50, medC } = profile;

  for (let i = 0; i < total; i += 1) {
    const ls = srcL[i] ?? p50;
    let outL: number;
    let chromaScale: number;

    if (ls <= p50) {
      const rawLo = (ls - p02) / loDenom;
      if (rawLo < 0) {
        outL = Math.max(0.025, shadowFloor + rawLo * 0.08);
        chromaScale = 0.32;
      } else {
        const tLo = Math.min(1, rawLo);
        const shaped = Math.pow(tLo, 0.94);
        outL = shadowFloor + (L_mid - shadowFloor) * shaped;
        chromaScale = 0.36 + 0.64 * shaped;
      }
    } else {
      const tHi = Math.min(1.18, (ls - p50) / hiDenom);
      const clampedHi = Math.min(1, tHi);
      outL = Math.min(0.985, L_mid + (highlightCeil - L_mid) * Math.pow(tHi, 0.92));
      // Specular dielectric Fresnel reflection naturally desaturates toward studio light
      chromaScale = 1 - (isVelvet ? 0.45 : 0.66) * Math.pow(clampedHi, 1.35);
    }

    let outA = targetA * chromaScale;
    let outB = targetB * chromaScale;

    if (hasContrastStitch) {
      const cs = srcC[i] ?? medC;
      if (ls > p50 + 0.09 && cs < medC * 0.68) {
        const brightFactor = Math.min(1, (ls - (p50 + 0.09)) / 0.14);
        const achromaticFactor = Math.min(1, (medC * 0.68 - cs) / (medC * 0.38));
        const w = brightFactor * achromaticFactor * 0.88;
        outL = outL * (1 - w) + stitchL * w;
        outA = outA * (1 - w) + stitchA * w;
        outB = outB * (1 - w) + stitchB * w;
      }
    }

    // Gamut-preserving chroma compression so saturated dark/bright shades never hue-shift
    let [lr, lg, lb] = oklabToLinearRgb(outL, outA, outB);
    if (lr < 0 || lr > 1 || lg < 0 || lg > 1 || lb < 0 || lb > 1) {
      for (let step = 0; step < 3; step += 1) {
        outA *= 0.72;
        outB *= 0.72;
        [lr, lg, lb] = oklabToLinearRgb(outL, outA, outB);
        if (lr >= 0 && lr <= 1 && lg >= 0 && lg <= 1 && lb >= 0 && lb <= 1) break;
      }
    }

    const idx = i * 4;
    out[idx] = linearToSrgbByte(lr);
    out[idx + 1] = linearToSrgbByte(lg);
    out[idx + 2] = linearToSrgbByte(lb);
    out[idx + 3] = 255;
  }

  ctx.putImageData(imageData, 0, 0);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  const result: DyedMacroResult = { url: dataUrl, isSimulated: true };
  dyedUrlCache.set(cacheKey, result);
  return result;
}
