import { ChangeEvent, DragEvent, useEffect, useRef, useState } from 'react';
import { ImagePlus, LoaderCircle, Upload } from 'lucide-react';
import { mediaApi, MediaAsset } from '../../lib/api';
import { compressToWebP, formatBytes } from '../../lib/imageCompression';

type UploadRow = { name: string; originalSize: number; compressedSize?: number; previewUrl?: string; status: string };
const accepted = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

export function ImageUploader({ onUploaded }: { onUploaded: (assets: MediaAsset[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<UploadRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const previews = useRef<string[]>([]);
  useEffect(() => () => previews.current.forEach(URL.revokeObjectURL), []);

  const addFiles = async (files: File[]) => {
    const images = files.filter(file => accepted.includes(file.type));
    if (!images.length) { setError('Choose JPEG, PNG, WebP, or AVIF images.'); return; }
    setError(''); setBusy(true);
    const start = rows.length;
    setRows(current => [...current, ...images.map(file => ({ name: file.name, originalSize: file.size, status: 'Compressing…' }))]);
    try {
      const compressed = await Promise.all(images.map(async (file, index) => {
        try {
          const result = await compressToWebP(file);
          previews.current.push(result.previewUrl);
          setRows(current => current.map((row, i) => i === start + index ? { ...row, compressedSize: result.compressedSize, previewUrl: result.previewUrl, status: 'Uploading…' } : row));
          return result.file;
        } catch (cause) {
          setRows(current => current.map((row, i) => i === start + index ? { ...row, status: cause instanceof Error ? cause.message : 'Compression failed.' } : row));
          throw cause;
        }
      }));
      const assets = await mediaApi.uploadImages(compressed, 'projects');
      setRows(current => current.map((row, i) => i >= start && i < start + images.length ? { ...row, status: 'Uploaded to R2' } : row));
      onUploaded(assets);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Image upload failed.');
    } finally { setBusy(false); }
  };

  const select = (event: ChangeEvent<HTMLInputElement>) => { void addFiles(Array.from(event.target.files || [])); event.target.value = ''; };
  const drop = (event: DragEvent<HTMLDivElement>) => { event.preventDefault(); void addFiles(Array.from(event.dataTransfer.files)); };

  return <section className="image-uploader">
    <div className="image-dropzone" role="button" tabIndex={0} onClick={() => input.current?.click()} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') input.current?.click(); }} onDragOver={event => event.preventDefault()} onDrop={drop}>
      {busy ? <LoaderCircle className="image-uploader-spin" size={25}/> : <ImagePlus size={25}/>}<strong>Drop project images here or browse</strong><span>JPEG, PNG, WebP, or AVIF · compressed to WebP under 150 KB</span><input ref={input} type="file" accept={accepted.join(',')} multiple hidden onChange={select}/>
    </div>
    {!!rows.length && <div className="image-compression-list">{rows.map((row, index) => <div className="image-compression-row" key={`${row.name}-${index}`}>{row.previewUrl && <img src={row.previewUrl} alt=""/>}<span>{row.name}</span><small>{formatBytes(row.originalSize)}{row.compressedSize ? ` → ${formatBytes(row.compressedSize)} • WebP` : ''}</small><small>{row.status}</small></div>)}</div>}
    {error && <p className="error">{error}</p>}
  </section>;
}
