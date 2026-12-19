import {createContext,useContext,useState,ReactNode} from 'react';
import {api} from '../lib/api';
type AuthValue={token:string;login:(email:string,password:string)=>Promise<void>;logout:()=>void};
const Context=createContext<AuthValue|null>(null);
export function AuthProvider({children}:{children:ReactNode}) {
 const [token,setToken]=useState(localStorage.getItem('sv_token')||'');
 const login=async(email:string,password:string)=>{const r=await api<{token:string}>('/auth/login',{method:'POST',body:JSON.stringify({email,password})});localStorage.setItem('sv_token',r.token);setToken(r.token)};
 const logout=()=>{localStorage.removeItem('sv_token');setToken('')};
 return <Context.Provider value={{token,login,logout}}>{children}</Context.Provider>
}
export const useAuth=()=>{const c=useContext(Context);if(!c)throw new Error('AuthProvider missing');return c};
