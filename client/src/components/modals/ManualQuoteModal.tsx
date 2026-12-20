import { useEffect } from 'react';
import { useSite } from '../../context/SiteContext';
import { QuoteModalFrame } from './QuoteModalFrame';

export function ManualQuoteModal() {
  const { isQuoteModalOpen, preselectedService, closeQuoteModal } = useSite();
  useEffect(() => {
    if (!isQuoteModalOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') closeQuoteModal(); };
    window.addEventListener('keydown', onKeyDown);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKeyDown); };
  }, [isQuoteModalOpen, closeQuoteModal]);
  return <QuoteModalFrame open={isQuoteModalOpen} source={preselectedService ? 'service_page' : 'navbar_modal'} defaultService={preselectedService} onSuccess={closeQuoteModal} onDismiss={closeQuoteModal}/>;
}
