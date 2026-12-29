'use client';

import React, { useMemo, useState } from 'react';
import {
  Bike,
  Check,
  MapPin,
  Pill,
  Plus,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import {
  DELIVERY_DESTINATIONS,
  PHARMACY_NETWORK,
  routeOrderToNearestHub,
} from '@/lib/geo-delivery';
import { UI_COPY } from '@/lib/i18n';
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

export function StorefrontCatalog() {
  const {
    lang,
    inventory,
    addToCart,
    selectedDestId,
    setSelectedDestId,
    customGpsPin,
  } = useAppState();
  const copy = UI_COPY[lang];

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [unitSelection, setUnitSelection] = useState<Record<string, UnitOption>>({});

  const activeDestination =
    DELIVERY_DESTINATIONS.find((d) => d.id === selectedDestId) || DELIVERY_DESTINATIONS[0];
  const targetCoords = customGpsPin ? customGpsPin.coords : activeDestination.coords;

  const liveQuote = useMemo(
    () => routeOrderToNearestHub(targetCoords, undefined, 'salcoatitan-flagship'),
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
        p.symptoms.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [inventory, category, search]);

  const getSelectedUnit = (id: string): UnitOption => unitSelection[id] || 'blister';

  return (
    <section className="py-8 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Live 5 km Salcoatitán Delivery Strip */}
        <div className="mb-8 flex flex-col gap-4 border-y border-[var(--a-rule)] bg-[var(--a-surface)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-semibold text-[var(--a-ink)]">
              <Bike className="h-4 w-4 shrink-0 text-[var(--a-accent)]" aria-hidden="true" />
              <span>
                {lang === 'es'
                  ? 'Calculador de envío desde Salcoatitán (Radio 5 km)'
                  : 'Delivery calculator from Salcoatitán (5 km radius rule)'}
              </span>
            </p>
            <p className="mt-1 text-xs text-[var(--a-muted)]">
              {copy.deliveryRuleBanner}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <label htmlFor="dest-select" className="sr-only">
              {lang === 'es' ? 'Tu pueblo o cantón' : 'Your town or canton'}
            </label>
            <select
              id="dest-select"
              value={selectedDestId}
              onChange={(e) => setSelectedDestId(e.target.value)}
              className="h-11 rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-4 text-sm font-medium text-[var(--a-ink)]"
            >
              {DELIVERY_DESTINATIONS.map((dest) => (
                <option key={dest.id} value={dest.id}>
                  {dest.name}
                </option>
              ))}
            </select>

            <div
              className={`font-code inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold ${
                liveQuote.withinStandardRadius
                  ? 'bg-[var(--wc-sage-soft)] text-[var(--a-accent-text)]'
                  : 'bg-[var(--wc-ochre-soft)] text-[var(--wc-terracotta)]'
              }`}
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>
                {liveQuote.distanceKm.toFixed(1)} km → ${liveQuote.feeUsd.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Heading + Search */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-code text-xs font-semibold uppercase tracking-wider text-[var(--a-accent-text)]">
              {lang === 'es'
                ? `03 / ${inventory.length} Productos Activos en la Red`
                : `03 / ${inventory.length} Active Network SKUs`}
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold tracking-tight text-[var(--a-ink)] sm:text-3xl">
              {copy.catalogTitle}
            </h2>
            <p className="mt-1.5 max-w-[60ch] text-base text-[var(--a-muted)]">
              {copy.catalogSubtitle}
            </p>
          </div>

          <div className="relative w-full md:w-80">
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
              className="h-11 w-full rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] pl-11 pr-4 text-sm text-[var(--a-ink)] placeholder:text-[var(--a-muted)]"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-5 flex flex-wrap gap-2">
          {CATEGORY_ORDER.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`h-11 cursor-pointer rounded-full px-4 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[var(--a-ink)] text-[var(--a-well)]'
                    : 'border border-[var(--a-rule)] bg-[var(--a-surface)] text-[var(--a-ink)] hover:bg-[var(--a-well)]'
                }`}
              >
                {copy.categories[cat]}
              </button>
            );
          })}
        </div>

        {/* Hairline Product Ledger (Zero Nested Card Soup) */}
        <div className="mt-6 divide-y divide-[var(--a-rule)] border-y border-[var(--a-rule)]">
          {filteredProducts.map((product) => (
            <ProductLedgerRow
              key={product.id}
              product={product}
              lang={lang}
              selectedUnit={getSelectedUnit(product.id)}
              onSelectUnit={(unit) =>
                setUnitSelection((prev) => ({ ...prev, [product.id]: unit }))
              }
              onAdd={(unit) => addToCart(product.id, unit)}
            />
          ))}
        </div>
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
  const price = getUnitPrice(product, selectedUnit);
  const totalBoxes = getTotalBoxes(product);

  const unitButtons: { id: UnitOption; label: string; price: number }[] = [
    {
      id: 'unit',
      label: lang === 'es' ? product.unitLabelEs : product.unitLabelEn,
      price: product.priceUnit,
    },
    {
      id: 'blister',
      label: lang === 'es' ? product.blisterLabelEs : product.blisterLabelEn,
      price: product.priceBlister,
    },
    {
      id: 'box',
      label: lang === 'es' ? product.boxLabelEs : product.boxLabelEn,
      price: product.priceBox,
    },
  ];

  return (
    <article className="flex flex-col gap-4 py-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex min-w-0 flex-1 items-start gap-3.5">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[var(--a-rule)] bg-[var(--a-surface)] sm:h-20 sm:w-20">
          <img
            src={product.imageUrl}
            alt={lang === 'es' ? product.nameEs : product.nameEn}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-lg font-semibold leading-snug text-[var(--a-ink)]">
              {lang === 'es' ? product.nameEs : product.nameEn}
            </h3>
            {product.scarceLocally ? (
              <span className="rounded-full bg-[var(--wc-ochre-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--wc-terracotta)]">
                {copy.scarceBadge}
              </span>
            ) : null}
            {product.discreetDelivery ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--a-sky-surface)] px-2.5 py-0.5 text-xs font-semibold text-[var(--a-sky-ink)]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.discreetBadge}
              </span>
            ) : null}
            {product.sourceMethod !== 'seed' ? (
              <span className="rounded-full bg-[var(--wc-sage-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--a-accent-text)]">
                {product.sourceMethod === 'shelf-photo-ai'
                  ? lang === 'es'
                    ? 'Nuevo · Foto-IMS'
                    : 'New · Photo-IMS'
                  : lang === 'es'
                    ? 'Nuevo · Excel'
                    : 'New · Sheet'}
              </span>
            ) : null}
          </div>

          <p className="mt-1 text-sm text-[var(--a-muted)]">
            {lang === 'es' ? product.descriptionEs : product.descriptionEn}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--a-muted)]">
            <span className="inline-flex items-center gap-1 text-[var(--a-accent-text)] font-medium">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {totalBoxes} {lang === 'es' ? 'cajas en red' : 'boxes across network'}
            </span>
            <span className="inline-flex items-center gap-1">
              <Pill className="h-3.5 w-3.5" aria-hidden="true" />
              {product.stockByPharmacy
                .map(
                  (s) =>
                    PHARMACY_NETWORK.find((ph) => ph.id === s.pharmacyId)?.shortName ||
                    s.pharmacyId
                )
                .join(' · ')}
            </span>
          </div>
        </div>
      </div>

      {/* Fractional Unit Selector (Pastilla / Blister / Caja) + Add CTA */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center lg:shrink-0">
        <div
          role="group"
          aria-label={lang === 'es' ? 'Presentación' : 'Unit size'}
          className="grid grid-cols-3 gap-1.5 rounded-xl border border-[var(--a-rule)] bg-[var(--a-surface)] p-1"
        >
          {unitButtons.map((btn) => {
            const active = selectedUnit === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => onSelectUnit(btn.id)}
                className={`flex min-h-[44px] cursor-pointer flex-col items-center justify-center rounded-lg px-2.5 py-1 text-center transition-colors ${
                  active
                    ? 'bg-[var(--a-well)] text-[var(--a-ink)] shadow-xs ring-1 ring-[var(--a-accent)]'
                    : 'text-[var(--a-muted)] hover:text-[var(--a-ink)]'
                }`}
              >
                <span className="text-xs font-medium leading-tight">{btn.label}</span>
                <span className="font-code text-xs font-semibold text-[var(--a-accent-text)]">
                  ${btn.price.toFixed(2)}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onAdd(selectedUnit)}
          className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[var(--a-accent-fill)] px-5 text-sm font-semibold text-[var(--a-accent-fg)] transition-colors hover:bg-[var(--a-accent-fill-hover)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>
            {copy.addToOrder} · <span className="font-code">${price.toFixed(2)}</span>
          </span>
        </button>
      </div>
    </article>
  );
}
