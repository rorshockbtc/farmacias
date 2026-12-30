'use client';

import React from 'react';
import { Camera, FileText, Network, ShoppingBag, Stethoscope, Store } from 'lucide-react';
import { useAppState, type ActiveTab } from '@/context/AppStateContext';
import { UI_COPY } from '@/lib/i18n';
import { FlowerMark } from './BloomField';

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
    <header className="no-print sticky top-0 z-40 w-full border-b border-[var(--a-rule)] bg-[var(--a-well)]/92 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:px-6">
        <button
          type="button"
          onClick={() => setActiveTab('store')}
          className="flex min-w-0 cursor-pointer items-center gap-2.5 text-left"
        >
          <FlowerMark size={36} />
          <span className="min-w-0 leading-tight">
            <span className="font-display block whitespace-nowrap text-[17px] font-semibold text-[var(--a-ink)] sm:hidden">
              Las Flores
            </span>
            <span className="font-display hidden truncate text-lg font-semibold text-[var(--a-ink)] sm:block">
              Farmacias Las Flores
            </span>
            <span className="hidden truncate text-xs text-[var(--a-muted)] sm:block">
              {copy.brandSub}
            </span>
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-2">
          {dbConnected ? (
            <span
              data-testid="live-db-badge"
              title={isEs ? 'Inventario conectado en vivo' : 'Live inventory connected'}
              className="hidden items-center gap-1.5 rounded-full bg-[var(--a-leaf-soft)] px-3 py-1 text-xs font-semibold text-[var(--a-leaf-text)] md:inline-flex"
            >
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--a-leaf)]" />
              <span>{isEs ? 'En línea' : 'Live stock'}</span>
            </span>
          ) : null}

          <div
            role="group"
            aria-label={isEs ? 'Idioma' : 'Language'}
            className="inline-flex h-11 items-center rounded-full border border-[var(--a-rule)] bg-[var(--a-bg)] p-0.5"
          >
            {(['en', 'es'] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                aria-pressed={lang === code}
                className={`h-10 min-w-[40px] cursor-pointer rounded-full px-2.5 text-xs font-bold transition-colors ${
                  lang === code
                    ? 'bg-[var(--a-ink)] text-white'
                    : 'text-[var(--a-muted)] hover:text-[var(--a-ink)]'
                }`}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPdfCatalogOpen(true)}
            className="hidden h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-3.5 text-xs font-semibold text-[var(--a-ink)] transition-colors hover:border-[var(--a-accent)] sm:inline-flex"
          >
            <FileText className="h-4 w-4 shrink-0 text-[var(--a-accent)]" aria-hidden="true" />
            <span className="whitespace-nowrap">{copy.pdfCatalogBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => setCheckoutOpen(true)}
            aria-label={isEs ? `Pedido, ${cartCount} artículos` : `Order, ${cartCount} items`}
            className="inline-flex h-11 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--a-accent-fill)] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--a-accent-fill-hover)]"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{copy.cartBtn}</span>
            <span
              className={`font-num inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 text-xs font-bold ${
                cartCount > 0 ? 'bg-[var(--a-yellow)] text-[var(--a-ink)]' : 'bg-white/20 text-white'
              }`}
            >
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Demo view switcher — reads as a deliberate "view as" control, not primary navigation */}
      <nav
        aria-label={isEs ? 'Ver la demo como' : 'View demo as'}
        className="border-t border-[var(--a-rule)] bg-[var(--a-bg)]"
      >
        <div className="mx-auto flex max-w-6xl items-center sm:gap-3 sm:px-6">
          <span className="hidden shrink-0 text-xs font-medium text-[var(--a-muted)] sm:inline">
            {isEs ? 'Ver demo como' : 'View demo as'}
          </span>
          <div role="tablist" className="grid w-full grid-cols-4 sm:flex sm:w-auto sm:items-center sm:gap-1">
            {tabs.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex h-11 cursor-pointer items-center justify-center gap-1.5 px-1 text-xs font-semibold transition-colors sm:px-3.5 sm:text-sm ${
                    selected
                      ? 'text-[var(--a-ink)]'
                      : 'text-[var(--a-muted)] hover:text-[var(--a-ink)]'
                  }`}
                >
                  <span className={selected ? 'text-[var(--a-accent)]' : ''}>{tab.icon}</span>
                  <span className="truncate sm:hidden">{tab.shortLabel}</span>
                  <span className="hidden whitespace-nowrap sm:inline">{tab.label}</span>
                  {selected ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-2 bottom-0 h-[3px] rounded-t-full bg-[var(--a-accent)]"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </header>
  );
}
