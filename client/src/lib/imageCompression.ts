import imageCompression from 'browser-image-compression';

const MAX_BYTES = 150 * 1024;

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function compressToWebP(file: File, mode: 'hero' | 'gallery' = 'gallery') {
  if (!file.type.startsWith('image/')) throw new Error('Only image files can be uploaded.');
  const originalSize = file.size;
  let width = mode === 'hero' ? 1600 : 1200;
  let quality = 0.82;
  let result: File | Blob = file;

  for (let pass = 0; pass < 8; pass += 1) {
    result = await imageCompression(result as File, {
      maxSizeMB: 0.145,
      maxWidthOrHeight: width,
      useWebWorker: true,
      fileType: 'image/webp',
      initialQuality: quality,
    });
    if (result.size <= MAX_BYTES && result.type === 'image/webp') break;
    quality = Math.max(0.35, quality - 0.08);
    width = Math.max(320, Math.floor(width * 0.88));
  }

  if (result.size > MAX_BYTES || result.type !== 'image/webp') {
    throw new Error(`${file.name} could not be compressed below 150 KB.`);
  }
  const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
  const webpFile = new File([result], `${baseName}.webp`, { type: 'image/webp', lastModified: Date.now() });
  return { file: webpFile, originalSize, compressedSize: webpFile.size, previewUrl: URL.createObjectURL(webpFile) };
}
