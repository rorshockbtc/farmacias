'use client';

import React from 'react';
import {
  Activity,
  Camera,
  FileText,
  Globe,
  MapPin,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { useAppState, type ActiveTab } from '@/context/AppStateContext';
import { UI_COPY } from '@/lib/i18n';

export function SiteHeader() {
  const {
    lang,
    setLang,
    activeTab,
    setActiveTab,
    cartCount,
    setCheckoutOpen,
    setPdfCatalogOpen,
  } = useAppState();

  const copy = UI_COPY[lang];

  const tabs: { id: ActiveTab; label: string; shortLabel: string; icon: React.ReactNode }[] = [
    {
      id: 'store',
      label: copy.tabs.store,
      shortLabel: lang === 'es' ? 'Tienda' : 'Store',
      icon: <Store className="h-4 w-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'ims',
      label: copy.tabs.ims,
      shortLabel: lang === 'es' ? 'Fotos' : 'Scan',
      icon: <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'mapSim',
      label: copy.tabs.mapSim,
      shortLabel: lang === 'es' ? 'Mapa' : 'Map',
      icon: <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'health',
      label: copy.tabs.health,
      shortLabel: lang === 'es' ? 'Salud' : 'Health',
      icon: <Activity className="h-4 w-4 shrink-0" aria-hidden="true" />,
    },
  ];

  return (
    <header className="no-print sticky top-0 z-40 w-full border-b border-[var(--a-rule)] bg-[var(--a-bg)]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:px-6">
        <button
          type="button"
          onClick={() => setActiveTab('store')}
          className="flex min-w-0 cursor-pointer items-center gap-2 text-left"
        >
          <span
            aria-hidden="true"
            className="font-mark inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--a-accent-fill)] text-lg font-extrabold text-[var(--a-accent-fg)]"
          >
            ❀
          </span>
          <span className="min-w-0 leading-tight">
            <span className="font-display block text-base font-semibold tracking-tight text-[var(--a-ink)] sm:hidden whitespace-nowrap">
              Las Flores
            </span>
            <span className="font-display hidden truncate text-lg font-semibold tracking-tight text-[var(--a-ink)] sm:block">
              Farmacias Las Flores
            </span>
            <span className="hidden truncate text-xs text-[var(--a-muted)] sm:block">
              {copy.brandSub}
            </span>
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setLang(lang === 'es' ? 'en' : 'es')}
            aria-label={lang === 'es' ? 'Switch to English' : 'Cambiar a Español'}
            className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--a-rule)] bg-[var(--a-surface)] px-3 text-xs font-semibold text-[var(--a-ink)] transition-colors hover:bg-[var(--a-well)]"
          >
            <Globe className="h-4 w-4 text-[var(--a-accent)]" aria-hidden="true" />
            <span>{lang === 'es' ? 'ES' : 'EN'}</span>
          </button>

          <button
            type="button"
            onClick={() => setPdfCatalogOpen(true)}
            className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--a-rule)] bg-[var(--a-surface)] px-3 text-xs font-semibold text-[var(--a-ink)] transition-colors hover:bg-[var(--a-well)]"
          >
            <FileText className="h-4 w-4 text-[var(--wc-terracotta)]" aria-hidden="true" />
            <span className="hidden sm:inline whitespace-nowrap">{copy.pdfCatalogBtn}</span>
            <span className="sm:hidden">PDF</span>
          </button>

          <button
            type="button"
            onClick={() => setCheckoutOpen(true)}
            className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--a-accent-fill)] px-3.5 text-xs font-semibold text-[var(--a-accent-fg)] transition-colors hover:bg-[var(--a-accent-fill-hover)] whitespace-nowrap"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{copy.cartBtn}</span>
            <span className="font-code inline-flex min-w-[20px] items-center justify-center rounded-full bg-white/20 px-1.5 text-xs font-semibold">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Single-row 4-column underline tab bar fitting cleanly on 390px mobile */}
      <nav
        aria-label={lang === 'es' ? 'Vistas de la plataforma' : 'Platform sections'}
        className="border-t border-[var(--a-rule)] bg-[var(--a-surface)]/80"
      >
        <div
          role="tablist"
          className="mx-auto grid max-w-6xl grid-cols-4 sm:flex sm:items-center sm:gap-2 sm:px-6"
        >
          {tabs.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex h-11 cursor-pointer items-center justify-center gap-1.5 px-1.5 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
                  selected
                    ? 'text-[var(--a-accent-text)]'
                    : 'text-[var(--a-muted)] hover:text-[var(--a-ink)]'
                }`}
              >
                {tab.icon}
                <span className="truncate sm:hidden">{tab.shortLabel}</span>
                <span className="hidden sm:inline whitespace-nowrap">{tab.label}</span>
                {selected ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-1 bottom-0 border-b-[3px] border-[var(--a-accent)]"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
