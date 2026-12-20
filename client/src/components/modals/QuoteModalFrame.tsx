import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { QuoteForm, type QuoteSource } from './QuoteForm';

type QuoteModalFrameProps = { open: boolean; source: QuoteSource; defaultService?: string; onSuccess: () => void; onDismiss?: () => void; locked?: boolean };
export function QuoteModalFrame({ open, source, defaultService, onSuccess, onDismiss, locked = false }: QuoteModalFrameProps) {
  return <AnimatePresence>
    {open && <motion.div className="quote-modal-overlay" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (!locked && event.target === event.currentTarget) onDismiss?.(); }}>
      <motion.section className="quote-modal-card" role="dialog" aria-modal="true" aria-labelledby="quote-modal-title" initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97, y: 8 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
        {!locked && <button className="quote-modal-close" onClick={onDismiss} aria-label="Close quote form"><X size={20}/></button>}
        <header className="quote-modal-header"><BrandLogo variant="modal"/><p>Thoughtful spaces. Beautiful details.</p></header>
        <div className="quote-modal-accent"/>
        <div className="quote-modal-content"><p className="eyebrow dark">LET'S TALK ABOUT YOUR SPACE</p><h2 id="quote-modal-title">Get a Free Design<br/><em>Consultation</em></h2><p className="quote-modal-intro">Share a few details and our design team will be in touch shortly.</p><QuoteForm source={source} defaultService={defaultService} onSuccess={onSuccess}/></div>
      </motion.section>
    </motion.div>}
  </AnimatePresence>;
}
