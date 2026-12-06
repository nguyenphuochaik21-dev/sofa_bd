/**
 * Compresses large mobile/camera photos client-side before uploading so:
 * 1. Multi-photo uploads complete in 1–2s even on 4G networks;
 * 2. Requests never exceed Vercel Serverless Function's 4.5MB body limit;
 * 3. Supabase Storage stays lean as data grows to thousands of leads.
 *
 * Gracefully returns the original file in test/non-canvas environments or for small files.
 */
export async function compressImageForUpload(
  file: File,
  options: { maxDimension?: number; quality?: number } = {}
): Promise<File> {
  const maxDimension = options.maxDimension ?? 1600;
  const quality = options.quality ?? 0.82;

  // Skip non-raster files (e.g. .glb) or already-compact images (< 320 KB)
  if (
    !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
    file.size <= 320 * 1024 ||
    typeof window === 'undefined' ||
    typeof document === 'undefined' ||
    typeof createImageBitmap !== 'function'
  ) {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;
    const scale = Math.min(1, maxDimension / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close?.();
      return file;
    }

    ctx.drawImage(bitmap, 0, 0, targetW, targetH);
    bitmap.close?.();

    const outputType = 'image/webp';
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), outputType, quality);
    });

    if (!blob || blob.size >= file.size) {
      return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'chair-photo';
    return new File([blob], `${baseName}.webp`, {
      type: outputType,
      lastModified: Date.now(),
    });
  } catch {
    return file;
  }
}
