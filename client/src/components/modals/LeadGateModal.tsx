import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useSite } from '../../context/SiteContext';
import { QuoteModalFrame } from './QuoteModalFrame';

export function LeadGateModal() {
  const { pathname } = useLocation();
  const { settings, settingsReady } = useSite();
  const [open, setOpen] = useState(false);
  const timerRef = useRef<number | null>(null);
  const triggeredRef = useRef(false);
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');
  const configuredDelay = Number(settings?.quoteModalDelaySeconds ?? 12);
  const delaySeconds = Math.min(15, Math.max(10, Number.isFinite(configuredDelay) ? configuredDelay : 12));

  useEffect(() => {
    if (isAdminRoute || !settingsReady || triggeredRef.current) return;
    if (localStorage.getItem('sv_quote_submitted') === 'true') {
      const submittedAt = Date.parse(localStorage.getItem('sv_quote_submitted_at') || '');
      const cooldownMs = 60 * 60 * 1000;
      if (Number.isFinite(submittedAt) && Date.now() - submittedAt < cooldownMs) return;
    }
    const start = () => {
      if (triggeredRef.current || timerRef.current !== null) return;
      timerRef.current = window.setTimeout(() => {
        triggeredRef.current = true;
        setOpen(true);
        timerRef.current = null;
      }, delaySeconds * 1000);
    };
    if (window.scrollY > 40) start();
    else window.addEventListener('scroll', start, { passive: true, once: true });
    return () => {
      window.removeEventListener('scroll', start);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = null;
    };
  }, [delaySeconds, isAdminRoute, settingsReady]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const preventEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') event.preventDefault();
    };
    window.addEventListener('keydown', preventEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', preventEscape);
    };
  }, [open]);

  const success = () => {
    localStorage.setItem('sv_quote_submitted', 'true');
    localStorage.setItem('sv_quote_submitted_at', new Date().toISOString());
    setOpen(false);
  };
  if (isAdminRoute) return null;
  return <QuoteModalFrame open={open} source="lead_gate_modal" onSuccess={success} locked/>;
}
