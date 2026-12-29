'use client';

import React, { useMemo, useState } from 'react';
import {
  Bike,
  Check,
  MapPin,
  PackageSearch,
  Pill,
  Plus,
  Search,
  ShieldCheck,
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
    openSpecialOrder,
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
        p.symptoms.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [inventory, category, search]);

  const getSelectedUnit = (id: string): UnitOption => unitSelection[id] || 'blister';

  return (
    <section className="py-8 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Live Western El Salvador Delivery Strip */}
        <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-[#0057B8]/20 bg-[var(--a-blue-soft)]/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#004A9F]">
              <Bike className="h-4 w-4 shrink-0 text-[#FA299E]" aria-hidden="true" />
              <span>
                {isEs
                  ? 'Calculador de envío occidental (Radio local 5 km)'
                  : 'Western corridor delivery quote (5 km local radius)'}
              </span>
            </p>
            <p className="mt-1 text-xs text-[var(--a-ink)]/80">
              {copy.deliveryRuleBanner}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <label htmlFor="dest-select" className="sr-only">
              {isEs ? 'Tu pueblo o zona' : 'Your town or area'}
            </label>
            <select
              id="dest-select"
              value={selectedDestId}
              onChange={(e) => setSelectedDestId(e.target.value)}
              className="h-11 rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-4 text-sm font-medium text-[var(--a-ink)]"
            >
              {DELIVERY_DESTINATIONS.map((dest) => (
                <option key={dest.id} value={dest.id}>
                  {getDestName(dest, lang)}
                </option>
              ))}
            </select>

            <div
              className={`font-num inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-4 text-xs font-bold ${
                liveQuote.withinStandardRadius
                  ? 'bg-[#0057B8] text-white'
                  : 'bg-[#FACC15] text-[#111827]'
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
            <span className="inline-flex rounded-full bg-[var(--a-pink-soft)] px-3 py-1 text-xs font-semibold text-[var(--a-pink-text)]">
              {isEs
                ? `${inventory.length} medicamentos activos en Occidente`
                : `${inventory.length} active SKUs across Western corridor`}
            </span>
            <h2 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[var(--a-ink)] sm:text-3xl">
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
                    ? 'bg-[#0057B8] text-white'
                    : 'border border-[var(--a-rule)] bg-[var(--a-well)] text-[var(--a-ink)] hover:border-[#0057B8]'
                }`}
              >
                {copy.categories[cat]}
              </button>
            );
          })}
        </div>

        {/* Special Order / Out-of-Stock Callout Banner (Solves $40-$50 small-pharmacy carry problem) */}
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border-2 border-[#FA299E]/30 bg-[var(--a-pink-soft)]/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="min-w-0">
            <p className="font-display text-base font-semibold text-[var(--a-ink)]">
              {isEs
                ? '¿Buscas un medicamento caro o de especialidad ($40–$50) que no ves aquí?'
                : 'Looking for an out-of-stock or $40–$50 specialty medicine (like an antidepressant or inhaler)?'}
            </p>
            <p className="mt-0.5 text-sm text-[var(--a-muted)]">
              {isEs
                ? 'Deja tu pin GPS y síntomas: Diego verifica con distribuidores en Santa Ana o Sonsonate y te responde cuánto tarda y si podemos entregártelo.'
                : 'Share your GPS pin and indications — Diego checks Santa Ana & Sonsonate specialty hubs and quotes delivery without small village pharmacies risking dead inventory.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => openSpecialOrder(search.trim())}
            className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#FA299E] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#D41C82]"
          >
            <PackageSearch className="h-4 w-4" aria-hidden="true" />
            <span>{isEs ? 'Hacer Encargo Especial' : 'Request Special Order'}</span>
          </button>
        </div>

        {/* Zero search results -> instant Special Order bridge */}
        {filteredProducts.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-[#FA299E] bg-[var(--a-well)] p-6 text-center">
            <p className="font-display text-lg font-semibold text-[var(--a-ink)]">
              {isEs
                ? `“${search}” no está en los estantes locales hoy`
                : `“${search}” is not currently on local shelves`}
            </p>
            <p className="mt-1 text-sm text-[var(--a-muted)]">
              {isEs
                ? 'Muchas farmacias pequeñas no pueden inmovilizar $40–$50 por caja. Pregúntanos en 15 segundos con tu pin GPS.'
                : 'Small local pharmacies can’t tie up $40–$50 per box on low-volume meds. Drop your GPS pin and we’ll source it on demand.'}
            </p>
            <button
              type="button"
              onClick={() => openSpecialOrder(search.trim())}
              className="mt-4 inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-[#FA299E] px-6 text-sm font-semibold text-white hover:bg-[#D41C82]"
            >
              <PackageSearch className="h-4 w-4" aria-hidden="true" />
              <span>
                {isEs ? `Pedir encargo especial de “${search}”` : `Request Special Order for “${search}”`}
              </span>
            </button>
          </div>
        ) : (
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
        )}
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

  const unitButtons: { id: UnitOption; label: string; price: number }[] = [
    {
      id: 'unit',
      label: isEs ? product.unitLabelEs : product.unitLabelEn,
      price: product.priceUnit,
    },
    {
      id: 'blister',
      label: isEs ? product.blisterLabelEs : product.blisterLabelEn,
      price: product.priceBlister,
    },
    {
      id: 'box',
      label: isEs ? product.boxLabelEs : product.boxLabelEn,
      price: product.priceBox,
    },
  ];

  return (
    <article className="flex flex-col gap-4 py-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex min-w-0 flex-1 items-start gap-3.5">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[var(--a-rule)] bg-[var(--a-surface)] sm:h-20 sm:w-20">
          <img
            src={product.imageUrl}
            alt={isEs ? product.nameEs : product.nameEn}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-lg font-semibold leading-snug text-[var(--a-ink)]">
              {isEs ? product.nameEs : product.nameEn}
            </h3>
            {product.scarceLocally ? (
              <span className="rounded-full bg-[var(--a-yellow-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--a-yellow-ink)] ring-1 ring-[var(--a-yellow-border)]/40">
                {copy.scarceBadge}
              </span>
            ) : null}
            {product.discreetDelivery ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--a-pink-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--a-pink-text)]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.discreetBadge}
              </span>
            ) : null}
            {product.sourceMethod !== 'seed' ? (
              <span className="rounded-full bg-[var(--a-blue-soft)] px-2.5 py-0.5 text-xs font-semibold text-[#004A9F]">
                {product.sourceMethod === 'shelf-photo-ai'
                  ? isEs
                    ? 'Nuevo · Foto-IMS'
                    : 'New · Photo-IMS'
                  : isEs
                    ? 'Nuevo · Excel'
                    : 'New · Sheet'}
              </span>
            ) : null}
          </div>

          <p className="mt-1 text-sm text-[var(--a-muted)]">
            {isEs ? product.descriptionEs : product.descriptionEn}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--a-muted)]">
            <span className="font-num inline-flex items-center gap-1 font-semibold text-[#004A9F]">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {totalBoxes} {isEs ? 'cajas en red' : 'boxes across network'}
            </span>
            <span className="inline-flex items-center gap-1">
              <Pill className="h-3.5 w-3.5 text-[#FA299E]" aria-hidden="true" />
              {product.stockByPharmacy
                .map((s) => {
                  const found = PHARMACY_NETWORK.find((ph) => ph.id === s.pharmacyId);
                  return found ? getPharmacyShortName(found, lang) : s.pharmacyId;
                })
                .join(' · ')}
            </span>
          </div>
        </div>
      </div>

      {/* Fractional Unit Selector (Pastilla / Blister / Caja) + Add CTA */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center lg:shrink-0">
        <div
          role="group"
          aria-label={isEs ? 'Presentación' : 'Unit size'}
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
                    ? 'bg-[var(--a-well)] text-[var(--a-ink)] shadow-xs ring-2 ring-[#0057B8]'
                    : 'text-[var(--a-muted)] hover:text-[var(--a-ink)]'
                }`}
              >
                <span className="text-xs font-medium leading-tight">{btn.label}</span>
                <span className="font-num text-xs font-bold text-[#004A9F]">
                  ${btn.price.toFixed(2)}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onAdd(selectedUnit)}
          className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#0057B8] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#003F87]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span className="font-num">
            {copy.addToOrder} · ${price.toFixed(2)}
          </span>
        </button>
      </div>
    </article>
  );
}
