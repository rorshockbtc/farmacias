'use client';

import React from 'react';
import { useAppState } from '@/context/AppStateContext';
import { CheckoutDialog } from './CheckoutDialog';
import { DiagnosticsTriagePanel } from './DiagnosticsTriagePanel';
import { GpsMonteCarloView } from './GpsMonteCarloView';
import { HeroSection } from './HeroSection';
import { MobileShelfImsView } from './MobileShelfImsView';
import { PublicHealthHubView } from './PublicHealthHubView';
import { SiteHeader } from './SiteHeader';
import { StorefrontCatalog } from './StorefrontCatalog';
import { WhatsAppPdfDialog } from './WhatsAppPdfDialog';

export function FarmaciasShell() {
  const { lang, activeTab, toastMessage } = useAppState();
  const isEs = lang === 'es';

  return (
    <div className="flex min-h-screen w-full max-w-[100vw] flex-col overflow-x-clip bg-[var(--a-bg)] text-[var(--a-ink)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[var(--a-ink)] focus:px-5 focus:py-3 focus:text-[var(--a-well)]"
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

      <footer className="no-print border-t border-[var(--a-rule)] bg-[var(--a-surface)] py-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="font-display text-lg font-semibold text-[var(--a-ink)]">
              <span className="font-mark mr-1.5 text-[var(--a-accent)]">❀</span>
              Farmacias Las Flores — Salcoatitán, El Salvador
            </p>
            <p className="mt-1 text-xs text-[var(--a-muted)]">
              {isEs
                ? 'Prueba de concepto regional · Red de Farmacias, Clínicas y Salud Pública en Ruta de las Flores · Pago en USD y Bitcoin.'
                : 'Regional Proof of Concept · Ruta de las Flores Pharmacy, Clinic & Public Health Router · USD & Bitcoin.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--a-muted)]">
            <span>
              {isEs ? 'Diseñado sobre Accént 3.0' : 'Built with Accént 3.0'}
            </span>
            <span className="font-mark font-bold text-[#FE299E]">: - ]</span>
          </div>
        </div>
      </footer>

      <CheckoutDialog />
      <WhatsAppPdfDialog />

      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-4 left-1/2 z-50 w-[min(92vw,420px)] -translate-x-1/2 rounded-full border border-[var(--a-rule)] bg-[var(--a-ink)] px-5 py-3 text-center text-xs font-semibold text-[var(--a-well)] shadow-lg"
        >
          {toastMessage}
        </div>
      ) : null}
    </div>
  );
}
