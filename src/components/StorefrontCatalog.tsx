'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bike,
  Clock,
  Crosshair,
  Droplets,
  FileText,
  Leaf,
  MapPin,
  Moon,
  PackageSearch,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Thermometer,
} from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import {
  computeEstimatedDelivery,
  DELIVERY_DESTINATIONS,
  getDestName,
  getPharmacyShortName,
  PHARMACY_NETWORK,
  projectWesternSv,
  routeOrderToNearestHub,
  unprojectWesternSv,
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

const LANDMARK_CHIPS = [
  {
    es: 'Parada de bus / km de carretera',
    en: 'Highway km marker / bus stop',
    fillEs: 'Orilla de carretera, junto a la parada de bus (sin número de casa)',
    fillEn: 'Roadside by the highway bus stop / km marker (no street address)',
  },
  {
    es: 'Portón de lámina + árbol',
    en: 'Tin gate + mango/ceiba tree',
    fillEs: 'Portón de lámina verde junto al árbol grande, camino al cantón',
    fillEn: 'Green tin gate next to the big tree on the cantón road',
  },
  {
    es: 'Parque central / iglesia',
    en: 'Town plaza / church steps',
    fillEs: 'Entregar frente a la iglesia / banca del parque central',
    fillEn: 'Meet by the church steps / town square bench',
  },
];

export function StorefrontCatalog() {
  const {
    lang,
    inventory,
    addToCart,
    cartCount,
    cartSubtotalUsd,
    setCheckoutOpen,
    selectedDestId,
    setSelectedDestId,
    customGpsPin,
    setCustomGpsPin,
    deliveryNote,
    setDeliveryNote,
    openSpecialOrder,
    setPdfCatalogOpen,
    showToast,
  } = useAppState();
  const copy = UI_COPY[lang];
  const isEs = lang === 'es';

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [unitSelection, setUnitSelection] = useState<Record<string, UnitOption>>({});
  const [pinDrawerOpen, setPinDrawerOpen] = useState(false);

  const activeDestination =
    DELIVERY_DESTINATIONS.find((d) => d.id === selectedDestId) || DELIVERY_DESTINATIONS[0];
  const targetCoords = customGpsPin ? customGpsPin.coords : activeDestination.coords;

  const liveQuote = useMemo(
    () => routeOrderToNearestHub(targetCoords, undefined, 'nearest-network-node'),
    [targetCoords]
  );

  const liveEta = useMemo(
    () => computeEstimatedDelivery(liveQuote.distanceKm),
    [liveQuote.distanceKm]
  );

  const handleUsePhoneGps = () => {
    if (!navigator.geolocation) {
      setPinDrawerOpen(true);
      showToast(
        isEs
          ? 'Toca el mapa abajo para dejar tu pin GPS.'
          : 'Tap the mini-map below to drop your GPS pin.'
      );
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: Math.round(pos.coords.latitude * 10000) / 10000,
          lng: Math.round(pos.coords.longitude * 10000) / 10000,
        };
        setCustomGpsPin({
          label: isEs
            ? `Mi GPS (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`
            : `My GPS (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`,
          coords,
        });
        setPinDrawerOpen(true);
        showToast(isEs ? 'Pin GPS guardado.' : 'GPS pin saved.');
      },
      () => {
        setPinDrawerOpen(true);
        showToast(
          isEs
            ? 'Toca cualquier punto del mapa para fijar tu pin sin dirección.'
            : 'Tap anywhere on the map below to drop a pin without an address.'
        );
      }
    );
  };

  const handleMiniMapPin = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 340;
    const y = ((e.clientY - rect.top) / rect.height) * 180;
    const coords = unprojectWesternSv(x, y, 340, 180);
    setCustomGpsPin({
      label: isEs
        ? `Pin en mapa (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`
        : `Dropped Pin (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`,
      coords,
    });
  };

  const pinSvgPt = projectWesternSv(targetCoords, 340, 180);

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

        {/* Rural-first Deliver-to card: town OR GPS pin, live ETA, and addressless roadside notes */}
        <div className="mt-5 rounded-2xl border border-[var(--a-rule)] bg-[var(--a-well)] p-3.5 shadow-[var(--shadow-soft)] sm:p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--a-leaf-soft)] text-[var(--a-leaf)]">
                <Bike className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <label htmlFor="dest-select" className="block text-xs font-medium text-[var(--a-muted)]">
                  {isEs ? 'Entregar cerca de (o con pin GPS)' : 'Deliver near (or by GPS pin)'}
                </label>
                {customGpsPin ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--a-accent-text)]">
                      <MapPin className="h-4 w-4 text-[var(--a-clay)]" aria-hidden="true" />
                      {customGpsPin.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCustomGpsPin(null)}
                      className="cursor-pointer text-xs font-semibold text-[var(--a-muted)] underline underline-offset-2 hover:text-[var(--a-ink)]"
                      style={{ minBlockSize: 28 }}
                    >
                      {isEs ? 'Cambiar a pueblo' : 'Switch to town'}
                    </button>
                  </div>
                ) : (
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
                )}
              </div>
            </div>

            {/* Live ETA + Fee + 1-tap GPS / Pin Drawer controls */}
            <div className="flex flex-wrap items-center gap-2 border-t border-[var(--a-rule)] pt-3 lg:border-0 lg:pt-0">
              <span
                data-testid="catalog-eta-badge"
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--a-yellow-soft)] px-3.5 text-xs font-bold text-[var(--a-yellow-ink)]"
              >
                <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {isEs ? 'Llegada est.:' : 'Est. arrival:'}{' '}
                  {isEs ? liveEta.shortEs : liveEta.shortEn}
                </span>
              </span>

              <span
                className={`font-num inline-flex h-10 shrink-0 items-center rounded-full px-3.5 text-xs font-bold ${
                  liveQuote.withinStandardRadius
                    ? 'bg-[var(--a-leaf-soft)] text-[var(--a-leaf-text)]'
                    : 'bg-[var(--a-clay-soft)] text-[var(--a-clay-text)]'
                }`}
              >
                ${liveQuote.feeUsd.toFixed(2)} · {liveQuote.distanceKm.toFixed(1)} km
              </span>

              <button
                type="button"
                data-testid="catalog-use-gps-btn"
                onClick={handleUsePhoneGps}
                className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--a-rule)] bg-[var(--a-bg)] px-3.5 text-xs font-semibold text-[var(--a-ink)] transition-colors hover:border-[var(--a-accent)] hover:text-[var(--a-accent-text)]"
              >
                <Crosshair className="h-3.5 w-3.5 text-[var(--a-accent)]" aria-hidden="true" />
                <span>{isEs ? 'Usar mi GPS' : 'Use phone GPS'}</span>
              </button>

              <button
                type="button"
                data-testid="catalog-pin-toggle-btn"
                aria-expanded={pinDrawerOpen}
                onClick={() => setPinDrawerOpen((open) => !open)}
                className={`inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors ${
                  pinDrawerOpen || deliveryNote.trim() || customGpsPin
                    ? 'bg-[var(--a-accent-fill)] text-white hover:bg-[var(--a-accent-fill-hover)]'
                    : 'border border-[var(--a-clay)]/35 bg-[var(--a-clay-soft)] text-[var(--a-clay-text)] hover:bg-[var(--a-clay)] hover:text-white'
                }`}
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isEs
                    ? deliveryNote.trim()
                      ? 'Editar pin y seña'
                      : 'Fijar pin / Seña sin dirección'
                    : deliveryNote.trim()
                      ? 'Edit pin & landmark'
                      : 'Drop pin / Roadside note'}
                </span>
              </button>
            </div>
          </div>

          <p className="mt-2.5 text-xs text-[var(--a-muted)]">
            {isEs ? liveEta.fullEs : liveEta.fullEn}
            {deliveryNote.trim() ? (
              <span className="ml-2 font-medium text-[var(--a-ink)]">
                · {isEs ? 'Seña:' : 'Landmark:'} “{deliveryNote.trim()}”
              </span>
            ) : null}
          </p>

          {/* Expandable No-Address Pin & Roadside Landmark Drawer */}
          {pinDrawerOpen ? (
            <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[var(--a-rule)] pt-4 lg:grid-cols-12">
              <div className="space-y-2.5 lg:col-span-7">
                <label
                  htmlFor="catalog-landmark-input"
                  className="block text-sm font-semibold text-[var(--a-ink)]"
                >
                  {isEs
                    ? '¿Sin dirección formal? Escribe una seña para el motorista'
                    : 'No street address? Tell the moto driver what to look for'}
                </label>
                <p className="text-xs text-[var(--a-muted)]">
                  {isEs
                    ? 'Muchas casas y puestos a la orilla de carretera aquí no tienen dirección. Indica un km, parada de bus, tienda, palo de mango o color de portón:'
                    : 'Most rural homes and roadside spots here don’t have formal addresses. Share a highway km marker, bus stop, tienda, tree, or gate color:'}
                </p>
                <textarea
                  id="catalog-landmark-input"
                  data-testid="catalog-landmark-input"
                  rows={2}
                  value={deliveryNote}
                  onChange={(e) => setDeliveryNote(e.target.value)}
                  placeholder={
                    isEs
                      ? 'Ej: Km 84 carretera a Juayúa, casa de lámina verde junto al palo de mango'
                      : 'e.g. Km 84 highway to Juayúa, green tin gate next to the big mango tree'
                  }
                  className="w-full rounded-xl border border-[var(--a-rule-strong)] bg-[var(--a-bg)] p-3 text-sm text-[var(--a-ink)] placeholder:text-[var(--a-muted)] focus:border-[var(--a-accent)] focus:bg-white focus:outline-none"
                />
                <div className="flex flex-wrap gap-1.5">
                  {LANDMARK_CHIPS.map((chip) => (
                    <button
                      key={chip.en}
                      type="button"
                      onClick={() => setDeliveryNote(isEs ? chip.fillEs : chip.fillEn)}
                      className="min-h-[44px] cursor-pointer rounded-full border border-[var(--a-rule)] bg-[var(--a-surface)] px-3 text-xs font-medium text-[var(--a-ink)] hover:border-[var(--a-accent)]"
                    >
                      {isEs ? chip.es : chip.en}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="flex items-center justify-between pb-1.5">
                  <span className="text-xs font-semibold text-[var(--a-ink)]">
                    {isEs ? 'Toca el mapa para fijar tu pin exacto' : 'Tap the map to drop your exact pin'}
                  </span>
                  <span className="font-num text-xs text-[var(--a-muted)]">
                    {targetCoords.lat.toFixed(3)}°N, {Math.abs(targetCoords.lng).toFixed(3)}°W
                  </span>
                </div>
                <div className="overflow-hidden rounded-xl border border-[var(--a-rule)] bg-[#FCFAF6]">
                  <svg
                    viewBox="0 0 340 180"
                    onClick={handleMiniMapPin}
                    role="img"
                    aria-label={
                      isEs
                        ? 'Toca para colocar tu pin de entrega en Occidente de El Salvador'
                        : 'Tap to drop your delivery pin in Western El Salvador'
                    }
                    className="h-40 w-full cursor-crosshair select-none"
                  >
                    <rect width="340" height="180" fill="#F6F1E8" />
                    <path d="M 0 140 Q 150 166, 340 148 L 340 180 L 0 180 Z" fill="#CDEBE4" />
                    <path
                      d="M 72 162 L 156 118 L 172 78 L 128 69 L 55 62 L 58 45 L 194 20 L 296 18"
                      fill="none"
                      stroke="#D9962A"
                      strokeOpacity="0.6"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                    />
                    <text x="16" y="168" fontSize="10.5" fill="#0D6B64" fontWeight="600">
                      {isEs ? 'Costa · Acajutla' : 'Coast · Acajutla'}
                    </text>
                    <text x="238" y="28" fontSize="10.5" fill="#2A2420" fontWeight="600">
                      Santa Ana
                    </text>
                    <text x="150" y="86" fontSize="10.5" fill="#0F766E" fontWeight="700">
                      Salcoatitán
                    </text>
                    <text x="34" y="60" fontSize="10.5" fill="#2A2420" fontWeight="600">
                      Ataco / Juayúa
                    </text>
                    <circle cx={pinSvgPt.x} cy={pinSvgPt.y} r="11" fill="#B8492B" fillOpacity="0.24" />
                    <circle cx={pinSvgPt.x} cy={pinSvgPt.y} r="5.5" fill="#B8492B" stroke="#FFFFFF" strokeWidth="2" />
                  </svg>
                </div>
              </div>
            </div>
          ) : null}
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
        {/* Floating Cart + Live ETA Bar once items are added */}
        {cartCount > 0 ? (
          <div
            data-testid="sticky-cart-bar"
            className="no-print sticky bottom-3 z-30 mt-8 flex flex-col gap-2.5 rounded-2xl border border-[var(--a-accent)]/30 bg-[#2B211C] p-3.5 text-white shadow-xl sm:flex-row sm:items-center sm:justify-between sm:px-5"
          >
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                <ShoppingBag className="h-4 w-4 text-[#F2B33D]" aria-hidden="true" />
                <span className="font-num">
                  {cartCount} {isEs ? (cartCount === 1 ? 'artículo' : 'artículos') : cartCount === 1 ? 'item' : 'items'} · $
                  {cartSubtotalUsd.toFixed(2)} + ${liveQuote.feeUsd.toFixed(2)} {isEs ? 'moto' : 'moto'}
                </span>
              </p>
              <p className="mt-0.5 text-xs text-[#FCFAF6]/80">
                {isEs ? 'Llegada est.:' : 'Est. arrival:'} {isEs ? liveEta.shortEs : liveEta.shortEn}
                {customGpsPin || deliveryNote.trim()
                  ? isEs
                    ? ' · Pin / seña listos'
                    : ' · Pin / landmark saved'
                  : isEs
                    ? ' · Puedes agregar tu pin GPS al confirmar'
                    : ' · Drop a GPS pin or roadside note at checkout'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#F2B33D] px-5 text-sm font-bold text-[#2A2420] transition-colors hover:bg-[#F7C55C]"
            >
              <span>{isEs ? 'Revisar pedido y pin' : 'Review order & pin'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
