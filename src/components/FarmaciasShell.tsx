'use client';

import React from 'react';
import { useAppState } from '@/context/AppStateContext';
import { CheckoutDialog } from './CheckoutDialog';
import { DiagnosticsTriagePanel } from './DiagnosticsTriagePanel';
import { GpsMonteCarloView } from './GpsMonteCarloView';
import { HeroSection } from './HeroSection';
import { MobileShelfImsView } from './MobileShelfImsView';
import { PublicHealthHubView } from './PublicHealthHubView';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { SpecialOrderDialog } from './SpecialOrderDialog';
import { StorefrontCatalog } from './StorefrontCatalog';
import { WhatsAppPdfDialog } from './WhatsAppPdfDialog';
import { WhatsAppSimDialog } from './WhatsAppSimDialog';

export function FarmaciasShell() {
  const { lang, activeTab, toastMessage } = useAppState();
  const isEs = lang === 'es';

  return (
    <div className="flex min-h-screen w-full max-w-[100vw] flex-col overflow-x-clip bg-[var(--a-bg)] text-[var(--a-ink)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[var(--a-accent-fill)] focus:px-5 focus:py-3 focus:text-white"
      >
        {isEs ? 'Saltar al contenido' : 'Skip to content'}
      </a>

      <SiteHeader />

      <main id="main" className="flex-1">
        {activeTab === 'store' ? (
          <>
            <HeroSection />
            <DiagnosticsTriagePanel />
            <StorefrontCatalog />
          </>
        ) : null}

        {activeTab === 'ims' ? <MobileShelfImsView /> : null}
        {activeTab === 'mapSim' ? <GpsMonteCarloView /> : null}
        {activeTab === 'health' ? <PublicHealthHubView /> : null}
      </main>

      <SiteFooter />

      <CheckoutDialog />
      <WhatsAppPdfDialog />
      <SpecialOrderDialog />
      <WhatsAppSimDialog />

      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-4 left-1/2 z-50 w-[min(92vw,420px)] -translate-x-1/2 rounded-full border border-[var(--a-yellow-border)] bg-[#1A2029] px-5 py-3 text-center text-xs font-semibold text-white shadow-lg"
        >
          {toastMessage}
        </div>
      ) : null}
    </div>
  );
}
