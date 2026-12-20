const API = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
export const getToken = () => localStorage.getItem('sv_token') || '';
export async function api<T=any>(path:string, options:RequestInit = {}):Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData)) headers.set('Content-Type','application/json');
  if (getToken()) headers.set('Authorization',`Bearer ${getToken()}`);
  let response: Response;
  try {
    response = await fetch(`${API}${path}`,{...options,headers});
  } catch {
    throw new Error('The API is unavailable. Check that the backend and database are running, then try again.');
  }
  const data = await response.json().catch(()=>({}));
  if (!response.ok) throw new Error(data.message || 'Something went wrong.');
  const isProjectCollection = path.split('?')[0] === '/projects' &&
    (!options.method || options.method.toUpperCase() === 'GET');
  if (isProjectCollection && !Array.isArray(data)) {
    return (Array.isArray(data.items) ? data.items : Array.isArray(data.projects) ? data.projects : []) as T;
  }
  return data as T;
}
export const imageUrl = (url?:string) => !url ? '' : url.startsWith('http') ? url : `${API.replace(/\/api\/?$/, '')}${url}`;
export const enquiriesApi = {
  submitEnquiry: (values: { name: string; phone: string; email: string; service: string; location: string; message: string; source: string }) =>
    api('/enquiries', { method: 'POST', body: JSON.stringify(values) }),
};

export type MediaAsset = { _id: string; url: string; key: string; folder: string; originalSize: number; compressedSize: number; isHero: boolean; heroOrder: number };
export const mediaApi = {
  uploadImages: (files: File[], folder: string) => {
    const body = new FormData();
    body.append('folder', folder);
    files.forEach(file => body.append('images', file));
    return api<MediaAsset[]>('/media/upload', { method: 'POST', body });
  },
  list: (folder?: string) => api<MediaAsset[]>(`/media${folder ? `?folder=${encodeURIComponent(folder)}` : ''}`),
  delete: (id: string) => api(`/media/${id}`, { method: 'DELETE' }),
  toggleHero: (id: string, isHero: boolean) => api<MediaAsset>(`/media/${id}/hero`, { method: 'PATCH', body: JSON.stringify({ isHero }) }),
};
