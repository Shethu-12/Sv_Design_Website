import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowUpRight, Facebook, Instagram, MapPin, Menu, MessageCircle, Phone, X, Youtube } from 'lucide-react';
import { api } from '../lib/api';
import { BrandLogo } from './common/BrandLogo';
import { useSite } from '../context/SiteContext';

const navLinks = [['Home', '/'], ['Projects', '/projects'], ['Services', '/services'], ['Contact', '/contact']];
const defaultAddress = '1-183 Vedanthapuram Agraharam, Near Nagaratnamma Colony, Opp. Legendary Infra Elite Homes, Tirupati - 517508';
const defaultPrimary = '+91 97042 64758';
const defaultSecondary = '+91 70933 35065';
const digits = (value: string) => value.replace(/\D/g, '');
function displayPhone(value: string) {
  const national = digits(value).replace(/^91/, '');
  return national.length === 10 ? `+91 ${national.slice(0, 5)} ${national.slice(5)}` : value;
}

export function Header() {
  const [open, setOpen] = useState(false);
  const { openQuoteModal } = useSite();
  return <header className="site-header"><BrandLogo variant="navbar" to="/"/><nav className="desktop-nav">{navLinks.map(([name, path]) => <NavLink key={path} to={path} end={path === '/'}>{name}</NavLink>)}</nav><button className="button button-gold header-cta" onClick={() => openQuoteModal()}>Get a Quote <ArrowUpRight size={15}/></button><button className="mobile-toggle" onClick={() => setOpen((value) => !value)} aria-label="Toggle menu">{open ? <X/> : <Menu/>}</button>{open && <nav className="mobile-nav">{navLinks.map(([name, path]) => <Link onClick={() => setOpen(false)} key={path} to={path}>{name}</Link>)}<button className="button button-gold" onClick={() => { setOpen(false); openQuoteModal(); }}>Get a Quote</button></nav>}</header>;
}

export function Footer() {
  const { settings: rawSettings } = useSite();
  const settings = rawSettings as { phone?: string; secondaryPhone?: string; address?: string } | null;
  const primary = settings?.phone && settings.phone !== '+91 98765 43210' ? settings.phone : defaultPrimary;
  const secondary = settings?.secondaryPhone || defaultSecondary;
  const address = settings?.address && settings.address !== 'India' ? settings.address : defaultAddress;
  return <footer className="footer"><div><BrandLogo variant="footer" to="/"/><p>Thoughtful spaces. Beautiful details. Lasting impressions.</p><div className="footer-contact"><div className="footer-contact-row"><Phone size={15} aria-hidden="true"/><div className="footer-phone-links"><a href={`tel:+${digits(primary)}`}>{displayPhone(primary)}</a><span>/</span><a href={`tel:+${digits(secondary)}`}>{displayPhone(secondary)}</a></div></div><address className="footer-contact-row"><MapPin size={15} aria-hidden="true"/><span>{address}</span></address></div></div><div className="footer-links"><Link to="/projects">Projects</Link><Link to="/services">Services</Link><Link to="/contact">Contact</Link><Link to="/admin">Admin</Link></div><div className="socials"><a href="#" aria-label="Instagram"><Instagram/></a><a href="#" aria-label="Facebook"><Facebook/></a><a href="#" aria-label="YouTube"><Youtube/></a></div><small className="copyright">© {new Date().getFullYear()} SV Design. All rights reserved.</small></footer>;
}

export function WhatsApp() {
  const message = 'Hi SV Design, I would like to enquire about your services.';
  return <a className="whatsapp" href={`https://wa.me/919704264758?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><MessageCircle size={23} strokeWidth={2.1}/></a>;
}

export function Shell({ children }: { children: ReactNode }) { return <><Header/>{children}<Footer/><WhatsApp/></>; }
export function useSettings() {
  const [settings, setSettings] = useState<any>(null);
  useEffect(() => { api('/settings').then(setSettings).catch(() => {}); }, []);
  return settings;
}
