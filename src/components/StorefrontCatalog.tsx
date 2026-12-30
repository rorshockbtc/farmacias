'use client';

import React, { useMemo, useState } from 'react';
import {
  Bike,
  Droplets,
  FileText,
  Leaf,
  Moon,
  PackageSearch,
  Plus,
  Search,
  ShieldCheck,
  Thermometer,
} from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import {
  DELIVERY_DESTINATIONS,
  getDestName,
  getPharmacyShortName,
  PHARMACY_NETWORK,
  routeOrderToNearestHub,
} from '@/lib/geo-delivery';
import { UI_COPY } from '@/lib/i18n';
import { getShortUnitLabels, localizeActiveIngredient } from '@/lib/med-localization';
import {
  getTotalBoxes,
  getUnitPrice,
  type MedicineProduct,
  type UnitOption,
} from '@/lib/seed-inventory';

const CATEGORY_ORDER = [
  'all',
  'scarce-supplements',
  'anxiety-sleep',
  'gastro-rehydration',
  'cold-fever',
  'discreet-care',
] as const;

// Honest category tiles instead of re-used shelf photos (until real product photography exists).
const CATEGORY_TILE: Record<string, { icon: React.ReactNode; tile: string }> = {
  'scarce-supplements': {
    icon: <Leaf className="h-5 w-5" aria-hidden="true" />,
    tile: 'bg-[var(--a-leaf-soft)] text-[var(--a-leaf)]',
  },
  'anxiety-sleep': {
    icon: <Moon className="h-5 w-5" aria-hidden="true" />,
    tile: 'bg-[var(--a-lilac-soft)] text-[var(--a-lilac)]',
  },
  'gastro-rehydration': {
    icon: <Droplets className="h-5 w-5" aria-hidden="true" />,
    tile: 'bg-[var(--a-blue-soft)] text-[var(--a-accent)]',
  },
  'cold-fever': {
    icon: <Thermometer className="h-5 w-5" aria-hidden="true" />,
    tile: 'bg-[var(--a-yellow-soft)] text-[var(--a-yellow-ink)]',
  },
  'discreet-care': {
    icon: <ShieldCheck className="h-5 w-5" aria-hidden="true" />,
    tile: 'bg-[var(--a-clay-soft)] text-[var(--a-clay)]',
  },
};

export function StorefrontCatalog() {
  const {
    lang,
    inventory,
    addToCart,
    selectedDestId,
    setSelectedDestId,
    customGpsPin,
    openSpecialOrder,
    setPdfCatalogOpen,
  } = useAppState();
  const copy = UI_COPY[lang];
  const isEs = lang === 'es';

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [unitSelection, setUnitSelection] = useState<Record<string, UnitOption>>({});

  const activeDestination =
    DELIVERY_DESTINATIONS.find((d) => d.id === selectedDestId) || DELIVERY_DESTINATIONS[0];
  const targetCoords = customGpsPin ? customGpsPin.coords : activeDestination.coords;

  const liveQuote = useMemo(
    () => routeOrderToNearestHub(targetCoords, undefined, 'nearest-network-node'),
    [targetCoords]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inventory.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.nameEs.toLowerCase().includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.activeIngredient.toLowerCase().includes(q) ||
        localizeActiveIngredient(p.activeIngredient, 'en').toLowerCase().includes(q) ||
        p.symptoms.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [inventory, category, search]);

  const getSelectedUnit = (id: string): UnitOption => unitSelection[id] || 'blister';

  return (
    <section id="catalogo" className="py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Heading + search */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-[1.75rem] font-semibold leading-tight text-[var(--a-ink)] sm:text-4xl">
              {copy.catalogTitle}
            </h2>
            <p className="mt-2 max-w-[52ch] text-base text-[var(--a-muted)]">{copy.catalogSubtitle}</p>
          </div>

          <div className="flex w-full items-center gap-2 md:w-auto">
            <div className="relative flex-1 md:w-80">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--a-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={copy.searchPlaceholder}
                aria-label={copy.searchPlaceholder}
                className="h-12 w-full rounded-2xl border border-[var(--a-rule-strong)] bg-[var(--a-well)] pl-11 pr-4 text-base text-[var(--a-ink)] placeholder:text-[var(--a-muted)] focus:border-[var(--a-accent)] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setPdfCatalogOpen(true)}
              aria-label={copy.pdfCatalogBtn}
              className="inline-flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-2xl border border-[var(--a-rule)] bg-[var(--a-well)] text-[var(--a-accent)] hover:border-[var(--a-accent)] sm:hidden"
            >
              <FileText className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Deliver-to bar */}
        <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-[var(--a-rule)] bg-[var(--a-well)] p-3 sm:flex-row sm:items-center sm:justify-between sm:p-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--a-leaf-soft)] text-[var(--a-leaf)]">
              <Bike className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <label htmlFor="dest-select" className="block text-xs font-medium text-[var(--a-muted)]">
                {isEs ? 'Entregar en' : 'Deliver to'}
              </label>
              <select
                id="dest-select"
                value={selectedDestId}
                onChange={(e) => setSelectedDestId(e.target.value)}
                className="-ml-1 max-w-full cursor-pointer truncate rounded-lg bg-transparent px-1 text-base font-semibold text-[var(--a-ink)] focus:outline-none"
                style={{ minBlockSize: 32 }}
              >
                {DELIVERY_DESTINATIONS.map((dest) => (
                  <option key={dest.id} value={dest.id}>
                    {getDestName(dest, lang)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[var(--a-rule)] pt-3 sm:border-0 sm:pt-0">
            <p className="text-sm text-[var(--a-muted)]">{copy.deliveryRuleBanner}</p>
            <span
              className={`font-num inline-flex h-9 shrink-0 items-center rounded-full px-3.5 text-sm font-bold ${
                liveQuote.withinStandardRadius
                  ? 'bg-[var(--a-leaf-soft)] text-[var(--a-leaf-text)]'
                  : 'bg-[var(--a-yellow-soft)] text-[var(--a-yellow-ink)]'
              }`}
            >
              ${liveQuote.feeUsd.toFixed(2)} · {liveQuote.distanceKm.toFixed(1)} km
            </span>
          </div>
        </div>

        {/* Category chips — one swipeable row on phones, with scroll-driven edge fades */}
        <div className="chip-scroller -mx-4 mt-5 px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {CATEGORY_ORDER.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(cat)}
                className={`h-11 cursor-pointer whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[var(--a-ink)] text-white'
                    : 'border border-[var(--a-rule)] bg-[var(--a-well)] text-[var(--a-ink)] hover:border-[var(--a-rule-strong)]'
                }`}
              >
                {copy.categories[cat]}
              </button>
            );
          })}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-dashed border-[var(--a-rule-strong)] bg-[var(--a-well)] p-6 text-center sm:p-8">
            <p className="font-display text-xl font-semibold text-[var(--a-ink)]">
              {isEs
                ? `No encontramos “${search}” en estantes cercanos`
                : `“${search}” isn’t on nearby shelves right now`}
            </p>
            <p className="mx-auto mt-1.5 max-w-[46ch] text-sm text-[var(--a-muted)]">
              {isEs
                ? 'Podemos pedirlo a un distribuidor en Santa Ana o Sonsonate y decirte cuándo llega.'
                : 'We can order it from a distributor in Santa Ana or Sonsonate and tell you when it can arrive.'}
            </p>
            <button
              type="button"
              onClick={() => openSpecialOrder(search.trim())}
              className="mt-5 inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-[var(--a-accent-fill)] px-6 text-sm font-semibold text-white hover:bg-[var(--a-accent-fill-hover)]"
            >
              <PackageSearch className="h-4 w-4" aria-hidden="true" />
              <span>{isEs ? 'Pedir que lo consigan' : 'Ask us to source it'}</span>
            </button>
          </div>
        ) : (
          <div className="mt-5 divide-y divide-[var(--a-rule)] border-y border-[var(--a-rule)]">
            {filteredProducts.map((product) => (
              <ProductLedgerRow
                key={product.id}
                product={product}
                lang={lang}
                selectedUnit={getSelectedUnit(product.id)}
                onSelectUnit={(unit) => setUnitSelection((prev) => ({ ...prev, [product.id]: unit }))}
                onAdd={(unit) => addToCart(product.id, unit)}
              />
            ))}
          </div>
        )}

        {/* Quiet "don't see it?" closer */}
        {filteredProducts.length > 0 ? (
          <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-[var(--a-yellow-soft)] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex items-start gap-3">
              <PackageSearch className="mt-0.5 h-5 w-5 shrink-0 text-[var(--a-yellow-ink)]" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[var(--a-ink)]">
                  {isEs ? '¿No ves lo que necesitas?' : 'Don’t see what you need?'}
                </p>
                <p className="text-sm text-[var(--a-ink)]/75">
                  {isEs
                    ? 'Especialidades, inhaladores o antidepresivos: lo pedimos por ti.'
                    : 'Specialty meds, inhalers, antidepressants — we’ll order it for you.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => openSpecialOrder(search.trim())}
              className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--a-ink)] px-5 text-sm font-semibold text-white hover:bg-black"
            >
              <span>{isEs ? 'Hacer encargo' : 'Request it'}</span>
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function ProductLedgerRow({
  product,
  lang,
  selectedUnit,
  onSelectUnit,
  onAdd,
}: {
  product: MedicineProduct;
  lang: 'es' | 'en';
  selectedUnit: UnitOption;
  onSelectUnit: (u: UnitOption) => void;
  onAdd: (u: UnitOption) => void;
}) {
  const copy = UI_COPY[lang];
  const isEs = lang === 'es';
  const price = getUnitPrice(product, selectedUnit);
  const totalBoxes = getTotalBoxes(product);
  const tile = CATEGORY_TILE[product.category] || CATEGORY_TILE['cold-fever'];
  const name = isEs ? product.nameEs : product.nameEn;

  const storeNames = product.stockByPharmacy
    .map((s) => {
      const found = PHARMACY_NETWORK.find((ph) => ph.id === s.pharmacyId);
      return found ? getPharmacyShortName(found, lang) : s.pharmacyId;
    })
    .filter(Boolean);
  const storeLine =
    storeNames.length > 2
      ? `${storeNames.slice(0, 2).join(', ')} +${storeNames.length - 2}`
      : storeNames.join(', ');

  const shortUnits = getShortUnitLabels(product, lang);
  const unitButtons: { id: UnitOption; label: string; title: string; price: number }[] = [
    {
      id: 'unit',
      label: shortUnits.unit,
      title: isEs ? product.unitLabelEs : product.unitLabelEn,
      price: product.priceUnit,
    },
    {
      id: 'blister',
      label: shortUnits.blister,
      title: isEs ? product.blisterLabelEs : product.blisterLabelEn,
      price: product.priceBlister,
    },
    {
      id: 'box',
      label: shortUnits.box,
      title: isEs ? product.boxLabelEs : product.boxLabelEn,
      price: product.priceBox,
    },
  ];

  return (
    <article className="flex flex-col gap-4 py-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
      <div className="flex min-w-0 flex-1 items-start gap-3.5">
        <span className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${tile.tile}`}>
          {tile.icon}
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="text-[17px] font-semibold leading-snug text-[var(--a-ink)]">{name}</h3>
          <p className="mt-0.5 line-clamp-2 text-sm text-[var(--a-muted)]">
            {isEs ? product.descriptionEs : product.descriptionEn}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
            {totalBoxes > 0 ? (
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-medium text-[var(--a-leaf-text)]">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--a-leaf)]" />
                {isEs ? 'Disponible' : 'In stock'}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--a-yellow-ink)]">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--a-yellow)]" />
                {isEs ? 'Bajo pedido' : 'On request'}
              </span>
            )}
            {storeLine && totalBoxes > 0 ? (
              <span className="text-[var(--a-muted)]">{storeLine}</span>
            ) : null}
            {product.scarceLocally ? (
              <span className="rounded-full bg-[var(--a-yellow-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--a-yellow-ink)]">
                {copy.scarceBadge}
              </span>
            ) : null}
            {product.discreetDelivery ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--a-blue-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--a-accent-text)]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.discreetBadge}
              </span>
            ) : null}
            {product.sourceMethod !== 'seed' ? (
              <span className="rounded-full bg-[var(--a-blue-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--a-accent-text)]">
                {isEs ? 'Nuevo' : 'New'}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-[1fr_auto] items-stretch gap-2 lg:w-[400px] lg:shrink-0">
        <div
          role="group"
          aria-label={isEs ? `Presentación de ${name}` : `Size for ${name}`}
          className="grid grid-cols-3 gap-1 rounded-2xl bg-[var(--a-surface)] p-1"
        >
          {unitButtons.map((btn) => {
            const active = selectedUnit === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                title={btn.title}
                aria-pressed={active}
                onClick={() => onSelectUnit(btn.id)}
                className={`flex min-h-[44px] cursor-pointer flex-col items-center justify-center rounded-xl px-1 text-center transition-colors ${
                  active
                    ? 'bg-[var(--a-well)] text-[var(--a-ink)] shadow-[0_1px_3px_rgba(42,36,32,0.12)]'
                    : 'text-[var(--a-muted)] hover:text-[var(--a-ink)]'
                }`}
              >
                <span className="text-xs font-medium leading-tight">{btn.label}</span>
                <span className="font-num text-[13px] font-bold leading-tight">${btn.price.toFixed(2)}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onAdd(selectedUnit)}
          aria-label={`${copy.addToOrder}: ${name}, $${price.toFixed(2)}`}
          className="inline-flex min-h-[52px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-[var(--a-accent-fill)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--a-accent-fill-hover)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{copy.addToOrder}</span>
        </button>
      </div>
    </article>
  );
}
