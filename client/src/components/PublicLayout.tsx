import type { ReactNode } from 'react';
import { Header, Footer, WhatsApp } from './Layout';
import { SiteProvider } from '../context/SiteContext';
import { LeadGateModal } from './modals/LeadGateModal';
import { ManualQuoteModal } from './modals/ManualQuoteModal';

export function PublicLayout({ children }: { children: ReactNode }) {
  return <SiteProvider><Header/>{children}<Footer/><WhatsApp/><LeadGateModal/><ManualQuoteModal/></SiteProvider>;
}
