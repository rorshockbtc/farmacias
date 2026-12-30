'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Bike,
  CheckCircle2,
  Crosshair,
  ExternalLink,
  MapPin,
  MessageCircle,
  PackageSearch,
  Play,
  ShoppingBag,
  Square,
  TrendingUp,
} from 'lucide-react';
import {
  useAppState,
  type OrderStatus,
  type PlacedOrder,
  type SpecialOrderStatus,
} from '@/context/AppStateContext';
import {
  DELIVERY_DESTINATIONS,
  getDestName,
  getPharmacyName,
  getPharmacyShortName,
  PHARMACY_NETWORK,
  projectWesternSv,
  routeOrderToNearestHub,
  unprojectWesternSv,
  type Coordinates,
} from '@/lib/geo-delivery';
import { getShortUnitLabels } from '@/lib/med-localization';
import {
  runMonteCarloSimulation,
  simulateLiveGpsOrders,
} from '@/lib/monte-carlo';
import type { MedicineProduct } from '@/lib/seed-inventory';

const ORDER_FLOW: { id: OrderStatus; labelEs: string; labelEn: string }[] = [
  { id: 'pending', labelEs: 'Pendiente', labelEn: 'Pending' },
  { id: 'routed', labelEs: 'Enrutado', labelEn: 'Routed' },
  { id: 'out_for_delivery', labelEs: 'En moto', labelEn: 'Courier' },
  { id: 'delivered', labelEs: 'Entregado', labelEn: 'Delivered' },
];

const SPECIAL_FLOW: { id: SpecialOrderStatus; labelEs: string; labelEn: string }[] = [
  { id: 'quoted', labelEs: 'Cotizado', labelEn: 'Quoted' },
  { id: 'sourcing', labelEs: 'Buscando', labelEn: 'Sourcing' },
  { id: 'dispatched', labelEs: 'Enviado', labelEn: 'Dispatched' },
  { id: 'delivered', labelEs: 'Entregado', labelEn: 'Delivered' },
];

function formatOrderForLang(
  ord: PlacedOrder,
  lang: 'en' | 'es',
  inventory: MedicineProduct[]
): { destination: string; pharmacy: string; summary: string } {
  const dest = ord.destId
    ? DELIVERY_DESTINATIONS.find((d) => d.id === ord.destId)
    : DELIVERY_DESTINATIONS.find(
        (d) => d.name === ord.destinationName || d.nameEn === ord.destinationName
      );
  const destination = dest ? getDestName(dest, lang) : ord.destinationName;

  const ph = ord.routedPharmacyId
    ? PHARMACY_NETWORK.find((p) => p.id === ord.routedPharmacyId)
    : undefined;
  const pharmacy = ph ? getPharmacyShortName(ph, lang) : ord.routedPharmacyName;

  if (ord.lines && ord.lines.length > 0) {
    const parts = ord.lines
      .map((line) => {
        const prod = inventory.find((p) => p.id === line.productId);
        if (!prod) return null;
        const unitLabels = getShortUnitLabels(prod, lang);
        const unitText =
          line.unit === 'unit'
            ? unitLabels.unit
            : line.unit === 'blister'
              ? unitLabels.blister
              : unitLabels.box;
        return `${line.quantity}× ${lang === 'es' ? prod.nameEs : prod.nameEn} (${unitText})`;
      })
      .filter(Boolean);
    if (parts.length > 0) {
      return { destination, pharmacy, summary: parts.join(' · ') };
    }
  }

  return { destination, pharmacy, summary: ord.itemSummary };
}

export function GpsMonteCarloView() {
  const {
    lang,
    inventory,
    customGpsPin,
    setCustomGpsPin,
    recentOrders,
    advanceOrderStatus,
    specialOrders,
    advanceSpecialOrderStatus,
    openWhatsAppSim,
    showToast,
  } = useAppState();
  const isEs = lang === 'es';

  const [routingMode, setRoutingMode] = useState<'salcoatitan-flagship' | 'nearest-network-node'>(
    'nearest-network-node'
  );
  const [selectedPin, setSelectedPin] = useState<{ labelEs: string; labelEn: string; coords: Coordinates }>(
    customGpsPin
      ? { labelEs: customGpsPin.label, labelEn: customGpsPin.label, coords: customGpsPin.coords }
      : {
          labelEs: DELIVERY_DESTINATIONS[2].name,
          labelEn: DELIVERY_DESTINATIONS[2].nameEn,
          coords: DELIVERY_DESTINATIONS[2].coords,
        }
  );

  const liveOrders = useMemo(() => simulateLiveGpsOrders(6), []);
  const [playingDay, setPlayingDay] = useState(false);
  const [activeOrderIdx, setActiveOrderIdx] = useState(0);

  useEffect(() => {
    if (!playingDay) return;
    const timer = window.setInterval(() => {
      setActiveOrderIdx((prev) => (prev + 1) % liveOrders.length);
    }, 2500);
    return () => window.clearInterval(timer);
  }, [playingDay, liveOrders.length]);

  const [partnerCount, setPartnerCount] = useState(10);
  const [dailyOrders, setDailyOrders] = useState(26);
  const [within5kmPct, setWithin5kmPct] = useState(72);
  const [diegoDirectPct, setDiegoDirectPct] = useState(40);

  const mcResult = useMemo(
    () =>
      runMonteCarloSimulation({
        partnerPharmaciesCount: partnerCount,
        meanDailyOrders: dailyOrders,
        avgBasketUsd: 8.5,
        within5kmShare: within5kmPct / 100,
        diegoDirectShare: diegoDirectPct / 100,
        trials: 1000,
      }),
    [partnerCount, dailyOrders, within5kmPct, diegoDirectPct]
  );

  const activeOrder = liveOrders[activeOrderIdx];
  const displayCoords = playingDay ? activeOrder.patientCoords : selectedPin.coords;
  const quote = useMemo(
    () => routeOrderToNearestHub(displayCoords, undefined, routingMode),
    [displayCoords, routingMode]
  );

  const handleUseBrowserGps = () => {
    if (!navigator.geolocation) {
      showToast(isEs ? 'GPS no disponible en este navegador.' : 'GPS unavailable in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: Math.round(pos.coords.latitude * 10000) / 10000,
          lng: Math.round(pos.coords.longitude * 10000) / 10000,
        };
        setSelectedPin({
          labelEs: 'Mi ubicación GPS actual',
          labelEn: 'My current GPS pin',
          coords,
        });
        setCustomGpsPin({ label: `${coords.lat}, ${coords.lng}`, coords });
        setPlayingDay(false);
        showToast(`GPS: ${coords.lat}, ${coords.lng}`);
      },
      () => {
        showToast(
          isEs
            ? 'Permiso GPS denegado — toca cualquier punto en el mapa.'
            : 'GPS declined — tap anywhere on the map instead.'
        );
      }
    );
  };

  const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 640;
    const y = ((e.clientY - rect.top) / rect.height) * 420;
    const coords = unprojectWesternSv(x, y, 640, 420);
    setPlayingDay(false);
    setSelectedPin({
      labelEs: `Pin GPS (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`,
      labelEn: `Dropped GPS Pin (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`,
      coords,
    });
    setCustomGpsPin({ label: `${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}`, coords });
  };

  const originSvg = projectWesternSv(quote.originPharmacy.coords, 640, 420);
  const destSvg = projectWesternSv(displayCoords, 640, 420);
  const radius5kmPx = 46;
  const maxHistCount = Math.max(1, ...mcResult.histogram.map((b) => b.count));

  return (
    <section className="py-8 sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="border-b border-[var(--a-rule)] pb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--a-blue-soft)] px-3.5 py-1 text-xs font-semibold text-[var(--a-accent-text)]">
            {isEs
              ? 'Vista Diego · Orquestador Regional de Occidente'
              : 'Diego’s Orchestrator View · Western El Salvador Network'}
          </span>
          <h1 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[var(--a-ink)] sm:text-4xl">
            {isEs
              ? 'Red occidental: de Acajutla y Sonsonate hasta Ataco, Ahuachapán y Santa Ana'
              : 'Western network: Acajutla & Sonsonate across Ataco, Ahuachapán & Santa Ana'}
          </h1>
          <p className="mt-2 max-w-[68ch] text-base text-[var(--a-muted)]">
            {isEs
              ? 'Coordina pedidos de clientes, resuelve encargos especiales de $40–$50 sin inventario muerto y simula los ingresos de la red.'
              : 'Manage live customer orders, coordinate $40–$50 specialty requests without dead stock, and model regional network economics.'}
          </p>
        </div>

        {/* Live Storefront Orders Queue */}
        <div className="mt-8 border-b border-[var(--a-rule)] pb-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display flex items-center gap-2 text-xl font-semibold text-[var(--a-ink)] sm:text-2xl">
              <ShoppingBag className="h-5 w-5 text-[var(--a-accent)]" aria-hidden="true" />
              <span>
                {isEs
                  ? `Pedidos de Clientes (${recentOrders.length})`
                  : `Customer Orders (${recentOrders.length})`}
              </span>
            </h2>
          </div>

          {recentOrders.length === 0 ? (
            <p className="mt-3 rounded-xl border border-dashed border-[var(--a-rule)] bg-[var(--a-surface)] p-4 text-sm text-[var(--a-muted)]">
              {isEs
                ? 'Aún no hay pedidos en la cola. Agrega un medicamento en Vista Cliente y confirma un pedido para verlo aparecer aquí en tiempo real.'
                : 'No customer orders in the queue yet. Place an order in Customer View to watch it sync live here.'}
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {recentOrders.slice(0, 6).map((ord) => {
                const localized = formatOrderForLang(ord, lang, inventory);
                return (
                <article
                  key={ord.id}
                  data-testid={`order-card-${ord.id}`}
                  className="rounded-2xl border border-[var(--a-rule)] bg-[var(--a-well)] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-num rounded-full bg-[var(--a-blue-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--a-accent-text)]">
                      {ord.id} · ${ord.totalUsd.toFixed(2)}
                    </span>
                    <span className="text-xs text-[var(--a-muted)]">{ord.createdAt}</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-[var(--a-ink)]">
                    {localized.destination}{' '}
                    <span className="font-num font-normal text-[var(--a-muted)]">
                      ({ord.distanceKm} km → ${ord.deliveryFeeUsd.toFixed(2)})
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--a-accent-text)]">
                    {isEs ? 'Enrutado a:' : 'Routed to:'} {localized.pharmacy}
                  </p>
                  <p className="mt-1 text-xs text-[var(--a-muted)]">{localized.summary}</p>
                  {ord.landmarkNote ? (
                    <p className="mt-1.5 rounded-lg bg-[var(--a-surface)] px-2.5 py-1.5 text-xs text-[var(--a-ink)]">
                      <span className="font-semibold text-[var(--a-clay-text)]">
                        {isEs ? 'Seña / Pin:' : 'Landmark / Pin:'}
                      </span>{' '}
                      {ord.landmarkNote}
                      {ord.gpsCoords
                        ? ` (${ord.gpsCoords.lat.toFixed(3)}°N, ${Math.abs(ord.gpsCoords.lng).toFixed(3)}°W)`
                        : ''}
                    </p>
                  ) : null}

                  {/* Live Status Stepper */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {ORDER_FLOW.map((step) => {
                      const active = ord.status === step.id;
                      return (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() => advanceOrderStatus(ord.id, step.id)}
                          className={`h-11 cursor-pointer rounded-full px-3 text-xs font-semibold transition-colors ${
                            active
                              ? 'bg-[var(--a-accent-fill)] text-white'
                              : 'border border-[var(--a-rule)] bg-[var(--a-surface)] text-[var(--a-muted)] hover:text-[var(--a-ink)]'
                          }`}
                        >
                          {active ? <CheckCircle2 className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" /> : null}
                          {isEs ? step.labelEs : step.labelEn}
                        </button>
                      );
                    })}
                  </div>
                </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Special Orders Queue Managed by Diego */}
        <div className="mt-8 border-b border-[var(--a-rule)] pb-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--a-leaf-soft)] px-3 py-1 text-xs font-semibold text-[var(--a-leaf-text)]">
            <PackageSearch className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isEs
                ? `Encargos Especiales (${specialOrders.length})`
                : `Special Orders (${specialOrders.length})`}
            </span>
          </span>
          <h2 className="font-display mt-2 text-2xl font-semibold text-[var(--a-ink)]">
            {isEs
              ? 'Encargos de $40–$50 resueltos sin cargar inventario en pueblos'
              : 'Solving $40–$50 specialty requests without burdening village shelves'}
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {specialOrders.slice(0, 6).map((req) => (
              <article
                key={req.id}
                data-testid={`special-order-card-${req.id}`}
                className="flex flex-col justify-between rounded-2xl border border-[var(--a-rule)] bg-[var(--a-well)] p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-num rounded-full bg-[var(--a-yellow-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--a-yellow-ink)]">
                      {req.id} · ~${req.estimatedPriceUsd}
                    </span>
                    <span className="text-xs text-[var(--a-muted)]">
                      {isEs ? req.createdAtEs : req.createdAtEn}
                    </span>
                  </div>
                  <h3 className="font-display mt-2.5 text-base font-semibold text-[var(--a-ink)]">
                    {isEs ? req.medicineEs : req.medicineEn}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[var(--a-accent-text)]">
                    {isEs ? req.locationEs : req.locationEn}
                  </p>
                  <p className="mt-1.5 text-xs text-[var(--a-muted)]">
                    {isEs ? req.symptomsEs : req.symptomsEn}
                  </p>
                  <p className="mt-2 rounded-lg bg-[var(--a-surface)] px-2.5 py-1.5 text-xs text-[var(--a-ink)]">
                    {isEs
                      ? `Relevo: ${req.sourcedFromEs} · ${req.etaLabelEs}`
                      : `Relay: ${req.sourcedFromEn} · ${req.etaLabelEn}`}
                  </p>

                  {/* Interactive Supabase Status Pills */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {SPECIAL_FLOW.map((st) => {
                      const active = req.status === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          data-testid={`so-status-${req.id}-${st.id}`}
                          onClick={() => advanceSpecialOrderStatus(req.id, st.id)}
                          className={`h-11 cursor-pointer rounded-full px-2.5 text-xs font-semibold transition-colors ${
                            active
                              ? 'bg-[var(--a-leaf)] text-white'
                              : 'border border-[var(--a-rule)] bg-[var(--a-surface)] text-[var(--a-muted)] hover:text-[var(--a-ink)]'
                          }`}
                        >
                          {isEs ? st.labelEs : st.labelEn}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    openWhatsAppSim({
                      titleEs: `Coordinación ${req.id} · Diego Orquestador`,
                      titleEn: `Orchestration ${req.id} · Diego Router`,
                      customerMessageEs: `Hola, dejé un pin en ${req.locationEs} buscando ${req.medicineEs}. ¿Pueden entregarlo?`,
                      customerMessageEn: `Hi, I dropped a pin in ${req.locationEn} looking for ${req.medicineEn}. Can you deliver it?`,
                      botReplyEs: `Consulta ${req.id} enlazada con ${req.sourcedFromEs}. Precio estimado ~$${req.estimatedPriceUsd}.`,
                      botReplyEn: `Inquiry ${req.id} matched with ${req.sourcedFromEn}. Estimated price ~$${req.estimatedPriceUsd}.`,
                      diegoNoteEs: `Soy Diego: ya confirmé disponibilidad en ${req.sourcedFromEs}. Llega ${req.etaLabelEs} directo a tu pin sin que tengas que viajar.`,
                      diegoNoteEn: `Diego here: confirmed availability at ${req.sourcedFromEn}. Arrives ${req.etaLabelEn} directly to your pin — no bus ride needed.`,
                    })
                  }
                  className="mt-3 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[var(--a-accent-fill)] px-4 text-xs font-semibold text-white hover:bg-[var(--a-accent-fill-hover)]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{isEs ? 'Confirmar vía WhatsApp Demo' : 'Coordinate in WhatsApp Demo'}</span>
                </button>
              </article>
            ))}
          </div>
        </div>

        {/* Western El Salvador Interactive GPS Map */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
              <div className="inline-flex rounded-full border border-[var(--a-rule)] bg-[var(--a-surface)] p-1">
                <button
                  type="button"
                  onClick={() => setRoutingMode('nearest-network-node')}
                  className={`h-11 cursor-pointer rounded-full px-3.5 text-xs font-semibold transition-colors ${
                    routingMode === 'nearest-network-node'
                      ? 'bg-[var(--a-accent-fill)] text-white'
                      : 'text-[var(--a-muted)]'
                  }`}
                >
                  {isEs ? 'Red Occidental Completa' : 'Full Western Network'}
                </button>
                <button
                  type="button"
                  onClick={() => setRoutingMode('salcoatitan-flagship')}
                  className={`h-11 cursor-pointer rounded-full px-3.5 text-xs font-semibold transition-colors ${
                    routingMode === 'salcoatitan-flagship'
                      ? 'bg-[#2A2420] text-white'
                      : 'text-[var(--a-muted)]'
                  }`}
                >
                  {isEs ? 'Solo Salcoatitán' : 'Salcoatitán Only'}
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setPlayingDay((p) => !p)}
                  className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--a-leaf)] px-4 text-xs font-semibold text-white hover:bg-[var(--a-leaf-hover)]"
                >
                  {playingDay ? (
                    <Square className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {playingDay
                      ? isEs
                        ? 'Detener Simulación'
                        : 'Stop Playback'
                      : isEs
                        ? 'Simular Pedidos en Vivo'
                        : 'Play Live Orders'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleUseBrowserGps}
                  className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-3.5 text-xs font-semibold text-[var(--a-ink)]"
                >
                  <Crosshair className="h-4 w-4 text-[var(--a-accent)]" aria-hidden="true" />
                  <span>{isEs ? 'Mi GPS' : 'My GPS'}</span>
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[var(--a-rule)] bg-[#FCFAF6]">
              <svg
                viewBox="0 0 640 420"
                role="img"
                aria-label={
                  isEs
                    ? 'Mapa GPS interactivo de Occidente de El Salvador'
                    : 'Interactive GPS map of Western El Salvador'
                }
                onClick={handleMapClick}
                className="h-auto w-full cursor-crosshair select-none"
              >
                <defs>
                  <linearGradient id="westLandMuted" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FDF1D6" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#E3F2EF" stopOpacity="0.55" />
                  </linearGradient>
                </defs>
                <rect width="640" height="420" fill="#FCFAF6" />
                <rect width="640" height="420" fill="url(#westLandMuted)" />

                <path
                  d="M 0 330 Q 170 375, 340 390 L 640 410 L 640 420 L 0 420 Z"
                  fill="#CDEBE4"
                />
                <text x="26" y="404" fill="#0D6B64" fontSize="12" fontWeight="600">
                  {isEs ? 'Océano Pacífico · Costa Occidental (Acajutla)' : 'Pacific Coast · Acajutla Coastal Strip'}
                </text>

                <path
                  d="M 135 375 L 295 275 L 325 182 L 245 162 L 104 148 L 108 104 L 366 47 L 558 41"
                  fill="none"
                  stroke="#D9962A"
                  strokeOpacity="0.65"
                  strokeWidth="3"
                  strokeDasharray="6 5"
                />

                {(routingMode === 'salcoatitan-flagship'
                  ? [PHARMACY_NETWORK[0]]
                  : PHARMACY_NETWORK
                ).map((node) => {
                  const pt = projectWesternSv(node.coords, 640, 420);
                  const isMain = node.id === 'salcoatitan-main';
                  return (
                    <circle
                      key={`ring-${node.id}`}
                      cx={pt.x}
                      cy={pt.y}
                      r={radius5kmPx}
                      fill={isMain ? 'rgba(31, 78, 120, 0.10)' : 'rgba(200, 155, 66, 0.08)'}
                      stroke={isMain ? '#0F766E' : '#D9962A'}
                      strokeOpacity={isMain ? '0.55' : '0.35'}
                      strokeWidth={isMain ? '1.8' : '1.1'}
                      strokeDasharray="4 4"
                    />
                  );
                })}

                <line
                  x1={originSvg.x}
                  y1={originSvg.y}
                  x2={destSvg.x}
                  y2={destSvg.y}
                  stroke="#3F7A2E"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                {PHARMACY_NETWORK.map((node) => {
                  const pt = projectWesternSv(node.coords, 640, 420);
                  const isMain = node.id === 'salcoatitan-main';
                  const isWholesale = node.role === 'specialty-distributor';
                  return (
                    <g key={node.id}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isMain ? 9 : isWholesale ? 7.5 : 5.5}
                        fill={isMain ? '#3F7A2E' : isWholesale ? '#D9962A' : '#0F766E'}
                        stroke="#FCFBF8"
                        strokeWidth="2"
                      />
                      <text
                        x={pt.x}
                        y={pt.y - 12}
                        textAnchor="middle"
                        fill="#2A2420"
                        fontSize="11.5"
                        fontWeight={isMain || isWholesale ? '700' : '600'}
                      >
                        {node.town}
                      </text>
                    </g>
                  );
                })}

                <g>
                  <circle cx={destSvg.x} cy={destSvg.y} r="12" fill="#3F7A2E" fillOpacity="0.22" />
                  <circle cx={destSvg.x} cy={destSvg.y} r="5.5" fill="#3F7A2E" stroke="#FFFFFF" strokeWidth="2" />
                </g>
              </svg>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--a-rule)] bg-[var(--a-surface)] px-4 py-2.5 text-xs text-[var(--a-muted)]">
                <span>
                  {isEs
                    ? 'Toca cualquier zona de Occidente para simular un pedido GPS'
                    : 'Tap anywhere across Western El Salvador to drop a simulated GPS pin'}
                </span>
                <a
                  href={quote.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[var(--a-accent-text)] underline"
                >
                  <span>Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <div className="rounded-2xl border border-[var(--a-rule)] bg-[var(--a-well)] p-5">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--a-rule)] pb-3">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--a-accent-text)]">
                  <Bike className="h-4 w-4 text-[var(--a-leaf)]" aria-hidden="true" />
                  {playingDay
                    ? `${isEs ? 'Pedido en vivo' : 'Live Order'} · ${activeOrder.timeLabel}`
                    : isEs
                      ? 'Cotización GPS Activa'
                      : 'Active GPS Route Quote'}
                </span>
                <span
                  className={`font-num rounded-full px-3 py-0.5 text-xs font-bold ${
                    quote.withinStandardRadius
                      ? 'bg-[var(--a-accent-fill)] text-white'
                      : 'bg-[var(--a-yellow-soft)] text-[var(--a-yellow-ink)]'
                  }`}
                >
                  {quote.distanceKm.toFixed(1)} km · ${quote.feeUsd.toFixed(2)}
                </span>
              </div>

              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-[var(--a-muted)]">
                    {isEs ? 'Destino del paciente' : 'Patient destination'}
                  </dt>
                  <dd className="font-semibold text-[var(--a-ink)]">
                    {playingDay
                      ? isEs
                        ? activeOrder.patientZoneEs
                        : activeOrder.patientZoneEn
                      : isEs
                        ? selectedPin.labelEs
                        : selectedPin.labelEn}
                  </dd>
                  <dd className="font-num text-xs text-[var(--a-muted)]">
                    GPS: {displayCoords.lat.toFixed(4)}, {displayCoords.lng.toFixed(4)}
                  </dd>
                </div>

                {playingDay ? (
                  <div className="rounded-xl bg-[var(--a-leaf-soft)]/70 p-3">
                    <dt className="text-xs font-semibold text-[var(--a-leaf-text)]">
                      {activeOrder.isSpecialOrder
                        ? isEs
                          ? 'Encargo Especial (Cero capital inmovilizado)'
                          : 'Special Order Relay (Zero small-store carry risk)'
                        : isEs
                          ? 'Pedido enrutado automáticamente'
                          : 'Auto-routed regional order'}
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[var(--a-ink)]">
                      {isEs ? activeOrder.itemNameEs : activeOrder.itemNameEn}
                    </dd>
                  </div>
                ) : null}

                <div>
                  <dt className="text-xs text-[var(--a-muted)]">
                    {isEs ? 'Farmacia o distribuidor asignado' : 'Assigned fulfillment hub'}
                  </dt>
                  <dd className="font-semibold text-[var(--a-accent-text)]">
                    {getPharmacyName(quote.originPharmacy, lang)}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-[var(--a-muted)]">
                    {isEs ? 'Ventana de despacho' : 'Dispatch window'}
                  </dt>
                  <dd className="text-[var(--a-ink)]">
                    {isEs ? quote.estimatedDispatchWindowEs : quote.estimatedDispatchWindowEn}
                  </dd>
                </div>
              </dl>
            </div>

            <div>
              <p className="text-xs font-semibold text-[var(--a-muted)]">
                {isEs ? 'Saltar a cualquier ciudad o costa de Occidente' : 'Jump to any Western El Salvador hub or town'}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {DELIVERY_DESTINATIONS.map((dest) => (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => {
                      setPlayingDay(false);
                      setSelectedPin({ labelEs: dest.name, labelEn: dest.nameEn, coords: dest.coords });
                      setCustomGpsPin({ label: getDestName(dest, lang), coords: dest.coords });
                    }}
                    className="inline-flex h-11 cursor-pointer items-center gap-1 rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-3 text-xs font-medium text-[var(--a-ink)] hover:border-[var(--a-accent)] hover:text-[var(--a-accent-text)]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[var(--a-leaf)]" aria-hidden="true" />
                    <span>{getDestName(dest, lang).split(' (')[0]}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 1,000-Trial Monte Carlo Business Simulator */}
        <div className="mt-12 border-t border-[var(--a-rule)] pt-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--a-yellow-soft)] px-3.5 py-1 text-xs font-semibold text-[var(--a-yellow-ink)]">
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isEs
                ? 'Simulación Monte Carlo (1,000 meses simulados)'
                : 'Monte Carlo Business Simulation (1,000 simulated months)'}
            </span>
          </span>
          <h2 className="font-display mt-2 text-2xl font-semibold text-[var(--a-ink)] sm:text-3xl">
            {isEs
              ? 'Economía del Orquestador para Diego ($1 / $10 / $100 / $1,000)'
              : 'Diego’s Orchestrator Economics ($1 / $10 / $100 / $1,000)'}
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-5 rounded-2xl border border-[var(--a-rule)] bg-[var(--a-surface)] p-5 lg:col-span-5">
              <div>
                <div className="flex justify-between text-sm font-semibold">
                  <label htmlFor="mc-partners">
                    {isEs ? 'Farmacias / clínicas conectadas ($10/mes)' : 'Connected partner pharmacies ($10/mo)'}
                  </label>
                  <span className="font-num font-bold text-[var(--a-accent-text)]">{partnerCount}</span>
                </div>
                <input
                  id="mc-partners"
                  type="range"
                  min={1}
                  max={25}
                  value={partnerCount}
                  onChange={(e) => setPartnerCount(Number(e.target.value))}
                  className="mt-2 h-11 w-full accent-[var(--a-accent)]"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm font-semibold">
                  <label htmlFor="mc-orders">
                    {isEs ? 'Pedidos diarios promedio en Occidente' : 'Average daily regional orders'}
                  </label>
                  <span className="font-num font-bold text-[var(--a-accent-text)]">
                    {dailyOrders}/{isEs ? 'día' : 'day'}
                  </span>
                </div>
                <input
                  id="mc-orders"
                  type="range"
                  min={5}
                  max={80}
                  value={dailyOrders}
                  onChange={(e) => setDailyOrders(Number(e.target.value))}
                  className="mt-2 h-11 w-full accent-[var(--a-accent)]"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm font-semibold">
                  <label htmlFor="mc-radius">
                    {isEs ? '% dentro de 5 km ($1) vs >5 km ($2)' : '% within 5 km ($1) vs >5 km ($2)'}
                  </label>
                  <span className="font-num font-bold text-[var(--a-accent-text)]">{within5kmPct}% ≤5km</span>
                </div>
                <input
                  id="mc-radius"
                  type="range"
                  min={30}
                  max={95}
                  value={within5kmPct}
                  onChange={(e) => setWithin5kmPct(Number(e.target.value))}
                  className="mt-2 h-11 w-full accent-[var(--a-accent)]"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm font-semibold">
                  <label htmlFor="mc-direct">
                    {isEs ? '% despachado desde Diego vs farmacias aliadas' : '% fulfilled by Diego vs partner stores'}
                  </label>
                  <span className="font-num font-bold text-[var(--a-accent-text)]">{diegoDirectPct}%</span>
                </div>
                <input
                  id="mc-direct"
                  type="range"
                  min={15}
                  max={90}
                  value={diegoDirectPct}
                  onChange={(e) => setDiegoDirectPct(Number(e.target.value))}
                  className="mt-2 h-11 w-full accent-[var(--a-accent)]"
                />
              </div>
            </div>

            <div className="space-y-5 lg:col-span-7">
              <dl className="grid grid-cols-3 gap-3 border-y border-[var(--a-rule)] py-4">
                <div>
                  <dt className="text-xs text-[var(--a-muted)]">
                    {isEs ? 'Conservador (P10)' : 'Conservative (P10)'}
                  </dt>
                  <dd className="font-num mt-1 text-xl font-bold text-[var(--a-ink)] sm:text-2xl">
                    ${mcResult.p10MonthlyEarningsUsd.toLocaleString()}
                  </dd>
                </div>
                <div className="border-l border-[var(--a-rule)] pl-3">
                  <dt className="text-xs font-semibold text-[var(--a-accent-text)]">
                    {isEs ? 'Esperado / Mes (P50)' : 'Expected / Mo (P50)'}
                  </dt>
                  <dd className="font-num mt-1 text-2xl font-bold text-[var(--a-accent-text)] sm:text-3xl">
                    ${mcResult.p50MonthlyEarningsUsd.toLocaleString()}
                  </dd>
                </div>
                <div className="border-l border-[var(--a-rule)] pl-3">
                  <dt className="text-xs font-semibold text-[var(--a-leaf-text)]">
                    {isEs ? 'Temporada Alta (P90)' : 'Peak Season (P90)'}
                  </dt>
                  <dd className="font-num mt-1 text-xl font-bold text-[var(--a-leaf-text)] sm:text-2xl">
                    ${mcResult.p90MonthlyEarningsUsd.toLocaleString()}
                  </dd>
                </div>
              </dl>

              <div className="rounded-2xl border border-[var(--a-rule)] bg-[var(--a-well)] p-4">
                <p className="text-xs font-semibold text-[var(--a-muted)]">
                  {isEs
                    ? 'Distribución mensual simulada de ingresos para Diego (1,000 corridas)'
                    : 'Simulated monthly net earnings distribution for Diego (1,000 runs)'}
                </p>
                <div
                  className="mt-4 flex h-40 items-end gap-1.5"
                  role="img"
                  aria-label={
                    isEs
                      ? 'Histograma de ingresos mensuales simulados'
                      : 'Simulated monthly earnings histogram'
                  }
                >
                  {mcResult.histogram.map((bucket) => {
                    const heightPct = Math.max(10, Math.round((bucket.count / maxHistCount) * 100));
                    const isMedianBand =
                      mcResult.p50MonthlyEarningsUsd >= bucket.minUsd &&
                      mcResult.p50MonthlyEarningsUsd <= bucket.maxUsd;
                    return (
                      <div
                        key={bucket.rangeLabel}
                        className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                      >
                        <div className="flex h-32 w-full items-end">
                          <div
                            style={{ height: `${heightPct}%` }}
                            className={`w-full rounded-t-md transition-all ${
                              isMedianBand
                                ? 'bg-[var(--a-leaf)]'
                                : 'bg-[var(--a-accent)]/35 hover:bg-[var(--a-accent)]'
                            }`}
                            title={`${bucket.rangeLabel}: ${bucket.pct}%`}
                          />
                        </div>
                        <span className="font-num hidden text-xs text-[var(--a-muted)] sm:block">
                          {bucket.rangeLabel.replace('$', '')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="border-l-4 border-[var(--a-accent)] pl-3">
                  <dt className="text-xs text-[var(--a-muted)]">
                    {isEs ? 'Suscripciones ($10)' : 'Subscriptions ($10)'}
                  </dt>
                  <dd className="font-num font-bold text-[var(--a-ink)]">
                    ${mcResult.expectedSaasRevenueUsd}/{isEs ? 'mes' : 'mo'}
                  </dd>
                </div>
                <div className="border-l-4 border-[var(--a-leaf)] pl-3">
                  <dt className="text-xs text-[var(--a-muted)]">
                    {isEs ? 'Enrutamiento ($1)' : 'Routing ($1/ord)'}
                  </dt>
                  <dd className="font-num font-bold text-[var(--a-ink)]">
                    ${mcResult.expectedRouterFeeUsd}/{isEs ? 'mes' : 'mo'}
                  </dd>
                </div>
                <div className="border-l-4 border-[var(--a-yellow-border)] pl-3">
                  <dt className="text-xs text-[var(--a-muted)]">
                    {isEs ? 'Capital no inmovilizado' : 'Inventory cap saved'}
                  </dt>
                  <dd className="font-num font-bold text-[var(--a-ink)]">
                    ${mcResult.inventoryCapitalAvoidedUsd.toLocaleString()}
                  </dd>
                </div>
                <div className="border-l-4 border-[var(--a-sky)] pl-3">
                  <dt className="text-xs text-[var(--a-muted)]">
                    {isEs ? 'Horas de bus ahorradas' : 'Bus hours saved/mo'}
                  </dt>
                  <dd className="font-num font-bold text-[var(--a-accent-text)]">
                    {mcResult.patientBusHoursSavedMonthly.toLocaleString()} h
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[var(--a-rule)] pt-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                price: '$1',
                border: 'border-[var(--a-accent)]',
                unit: isEs ? '/ envío ≤5 km' : '/ local order',
                title: isEs ? 'Envío & Enrutamiento' : 'Courier & Routing',
                desc: isEs
                  ? 'Tarifa base matemática simple ($2 más allá de 5 km). Dos salidas diarias.'
                  : 'Clean base-10 math ($2 past 5 km). Two reliable moto dispatch waves daily.',
              },
              {
                price: '$10',
                border: 'border-[var(--a-yellow-border)]',
                unit: isEs ? '/ mes por tienda' : '/ mo per pharmacy',
                title: isEs ? 'Farmacia / Clínica Foto-IMS' : 'Partner Photo-IMS',
                desc: isEs
                  ? 'Solo toman fotos con su celular para gestionar stock y recibir pedidos enrutados.'
                  : 'Smartphone-only photo inventory management + automatic regional order routing.',
              },
              {
                price: '$100',
                border: 'border-[var(--a-leaf)]',
                unit: isEs ? '/ mes (o 10% utilidad)' : '/ mo (or 10% share)',
                title: isEs ? 'Hub Distribuidor' : 'Regional Hub Pro',
                desc: isEs
                  ? 'Suministro mayorista de suplementos difíciles y relevo de encargos especiales.'
                  : 'Priority wholesale supply of scarce supplements & specialty relay routing.',
              },
              {
                price: '$1,000',
                border: 'border-[var(--a-sky)]',
                unit: isEs ? '/ año (beca o estado)' : '/ yr (grant / state)',
                title: isEs ? 'Red Municipal / Salud Pública' : 'Public Health & Grant Tier',
                desc: isEs
                  ? 'Mapa de calor y alertas epidemiológicas para clínicas, escuelas y Ministerio de Salud.'
                  : 'Heat maps & outbreak intelligence for clinics, schools, churches & health ministries.',
              },
            ].map((tier) => (
              <div key={tier.price} className={`border-t-4 ${tier.border} pt-3`}>
                <p className="font-num text-2xl font-bold text-[var(--a-ink)]">
                  {tier.price}{' '}
                  <span className="text-xs font-normal text-[var(--a-muted)]">{tier.unit}</span>
                </p>
                <h3 className="font-display mt-1 text-base font-semibold text-[var(--a-ink)]">
                  {tier.title}
                </h3>
                <p className="mt-1 text-sm text-[var(--a-muted)]">{tier.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
