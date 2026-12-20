import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from '../lib/api';

type SiteSettings = { quoteModalDelaySeconds?: number; [key: string]: unknown };
type SiteContextValue = {
  isQuoteModalOpen: boolean;
  preselectedService: string;
  openQuoteModal: (service?: string) => void;
  closeQuoteModal: () => void;
  settings: SiteSettings | null;
  settingsReady: boolean;
};
const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [isQuoteModalOpen, setOpen] = useState(false);
  const [preselectedService, setPreselectedService] = useState('');
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [settingsReady, setSettingsReady] = useState(false);

  useEffect(() => {
    let active = true;
    api<SiteSettings>('/settings')
      .then((value) => { if (active) setSettings(value); })
      .catch(() => { if (active) setSettings(null); })
      .finally(() => { if (active) setSettingsReady(true); });
    return () => { active = false; };
  }, []);

  const openQuoteModal = useCallback((service = '') => {
    setPreselectedService(service);
    setOpen(true);
  }, []);
  const closeQuoteModal = useCallback(() => setOpen(false), []);
  const value = useMemo(() => ({ isQuoteModalOpen, preselectedService, openQuoteModal, closeQuoteModal, settings, settingsReady }), [isQuoteModalOpen, preselectedService, openQuoteModal, closeQuoteModal, settings, settingsReady]);
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const value = useContext(SiteContext);
  if (!value) throw new Error('useSite must be used within SiteProvider.');
  return value;
}
