'use client';

import React from 'react';
import {
  Camera,
  Database,
  FileText,
  Network,
  ShoppingBag,
  Stethoscope,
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
    dbConnected,
  } = useAppState();

  const copy = UI_COPY[lang];
  const isEs = lang === 'es';

  const tabs: { id: ActiveTab; label: string; shortLabel: string; icon: React.ReactNode }[] = [
    {
      id: 'store',
      label: copy.tabs.store,
      shortLabel: copy.shortTabs.store,
      icon: <Store className="h-4 w-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'ims',
      label: copy.tabs.ims,
      shortLabel: copy.shortTabs.ims,
      icon: <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'mapSim',
      label: copy.tabs.mapSim,
      shortLabel: copy.shortTabs.mapSim,
      icon: <Network className="h-4 w-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'health',
      label: copy.tabs.health,
      shortLabel: copy.shortTabs.health,
      icon: <Stethoscope className="h-4 w-4 shrink-0" aria-hidden="true" />,
    },
  ];

  return (
    <header className="no-print sticky top-0 z-40 w-full border-b border-[var(--a-rule)] bg-[var(--a-bg)]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:px-6">
        <button
          type="button"
          onClick={() => setActiveTab('store')}
          className="flex min-w-0 cursor-pointer items-center gap-2.5 text-left"
        >
          <span
            aria-hidden="true"
            className="font-mark inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--a-pink)] text-lg font-extrabold text-white"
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

        <div className="flex shrink-0 items-center gap-2">
          {/* Subtle Live Supabase DB status pill on sm+ */}
          {dbConnected ? (
            <span
              title="Supabase Postgres + Storage connected"
              className="hidden items-center gap-1.5 rounded-full bg-[var(--a-sage-soft)] px-3 py-1 text-xs font-semibold text-[var(--a-sage)] md:inline-flex"
            >
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isEs ? 'BD en vivo' : 'Live DB'}</span>
            </span>
          ) : null}

          {/* Explicit 2-button EN | ES switcher */}
          <div
            role="group"
            aria-label={isEs ? 'Idioma' : 'Language'}
            className="inline-flex h-11 items-center rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] p-0.5"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`h-10 min-w-[38px] cursor-pointer rounded-full px-2.5 text-xs font-bold transition-colors ${
                lang === 'en'
                  ? 'bg-[var(--a-accent-fill)] text-white'
                  : 'text-[var(--a-muted)] hover:text-[var(--a-ink)]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('es')}
              aria-pressed={lang === 'es'}
              className={`h-10 min-w-[38px] cursor-pointer rounded-full px-2.5 text-xs font-bold transition-colors ${
                lang === 'es'
                  ? 'bg-[var(--a-accent-fill)] text-white'
                  : 'text-[var(--a-muted)] hover:text-[var(--a-ink)]'
              }`}
            >
              ES
            </button>
          </div>

          {/* PDF trigger kept in header on sm+, tucked into storefront bar on 390px mobile for spacious top bar */}
          <button
            type="button"
            onClick={() => setPdfCatalogOpen(true)}
            className="hidden h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-3.5 text-xs font-semibold text-[var(--a-ink)] transition-colors hover:border-[var(--a-accent)] sm:inline-flex"
          >
            <FileText className="h-4 w-4 shrink-0 text-[var(--a-pink)]" aria-hidden="true" />
            <span className="whitespace-nowrap">{copy.pdfCatalogBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => setCheckoutOpen(true)}
            className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--a-accent-fill)] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--a-accent-fill-hover)] whitespace-nowrap"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{copy.cartBtn}</span>
            <span className="font-num inline-flex min-w-[20px] items-center justify-center rounded-full bg-white/20 px-1.5 text-xs font-bold text-white">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Single-row 4-column stakeholder persona ribbon */}
      <nav
        aria-label={isEs ? 'Cambiar vista de usuario' : 'Switch stakeholder view'}
        className="border-t border-[var(--a-rule)] bg-[var(--a-surface)]/85"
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
                className={`relative flex h-11 cursor-pointer items-center justify-center gap-1.5 px-1 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
                  selected
                    ? 'text-[var(--a-accent-text)]'
                    : 'text-[var(--a-muted)] hover:text-[var(--a-ink)]'
                }`}
              >
                <span className={selected ? 'text-[var(--a-pink)]' : ''}>{tab.icon}</span>
                <span className="truncate sm:hidden">{tab.shortLabel}</span>
                <span className="hidden sm:inline whitespace-nowrap">{tab.label}</span>
                {selected ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-1 bottom-0 border-b-[3px] border-[var(--a-pink)]"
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
