import {ReactNode,useState} from 'react';
import {Link,NavLink} from 'react-router-dom';
import {Menu,X,ArrowUpRight,Instagram,Facebook, Youtube} from 'lucide-react';
import {api} from '../lib/api';
import {useEffect} from 'react';
import {BrandLogo} from './common/BrandLogo';
import {useSite} from '../context/SiteContext';

export function Header(){
 const [open,setOpen]=useState(false);
 const {openQuoteModal}=useSite();
 const links=[['Home','/'],['Projects','/projects'],['Services','/services'],['Contact','/contact']];
 return <header className="site-header"><BrandLogo variant="navbar" to="/"/><nav className="desktop-nav">{links.map(([n,p])=><NavLink key={p} to={p} end={p==='/'}>{n}</NavLink>)}</nav><button className="button button-gold header-cta" onClick={()=>openQuoteModal()}>Get a Quote <ArrowUpRight size={15}/></button><button className="mobile-toggle" onClick={()=>setOpen(!open)} aria-label="Toggle menu">{open?<X/>:<Menu/>}</button>{open&&<nav className="mobile-nav">{links.map(([n,p])=><Link onClick={()=>setOpen(false)} key={p} to={p}>{n}</Link>)}<button className="button button-gold" onClick={()=>{setOpen(false);openQuoteModal()}}>Get a Quote</button></nav>}</header>
}
export function Footer(){return <footer className="footer"><div><BrandLogo variant="footer" to="/"/><p>Thoughtful spaces. Beautiful details. Lasting impressions.</p></div><div className="footer-links"><Link to="/projects">Projects</Link><Link to="/services">Services</Link><Link to="/contact">Contact</Link><Link to="/admin">Admin</Link></div><div className="socials"><a href="#" aria-label="Instagram"><Instagram/></a><a href="#" aria-label="Facebook"><Facebook/></a><a href="#" aria-label="YouTube"><Youtube/></a></div><small className="copyright">© {new Date().getFullYear()} SV Design. All rights reserved.</small></footer>}
export function WhatsApp(){const number=import.meta.env.VITE_WHATSAPP_NUMBER||'919876543210';return <a className="whatsapp" href={`https://wa.me/${number}?text=${encodeURIComponent('Hello SV Design, I would like to enquire about your services.')}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp">WA</a>}
export function Shell({children}:{children:ReactNode}){return <><Header/>{children}<Footer/><WhatsApp/></>}
export function useSettings(){const [settings,setSettings]=useState<any>(null);useEffect(()=>{api('/settings').then(setSettings).catch(()=>{});},[]);return settings}
