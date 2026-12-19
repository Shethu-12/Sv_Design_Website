const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const getToken = () => localStorage.getItem('sv_token') || '';
export async function api<T=any>(path:string, options:RequestInit = {}):Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData)) headers.set('Content-Type','application/json');
  if (getToken()) headers.set('Authorization',`Bearer ${getToken()}`);
  const response = await fetch(`${API}${path}`,{...options,headers});
  const data = await response.json().catch(()=>({}));
  if (!response.ok) throw new Error(data.message || 'Something went wrong.');
  return data as T;
}
export const imageUrl = (url?:string) => !url ? '' : url.startsWith('http') ? url : `${API.replace('/api','')}${url}`;
