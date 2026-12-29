'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Bike,
  Crosshair,
  ExternalLink,
  MapPin,
  MessageCircle,
  PackageSearch,
  Play,
  Square,
  TrendingUp,
} from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import {
  DELIVERY_DESTINATIONS,
  getDestName,
  getPharmacyName,
  PHARMACY_NETWORK,
  projectWesternSv,
  routeOrderToNearestHub,
  unprojectWesternSv,
  type Coordinates,
} from '@/lib/geo-delivery';
import {
  runMonteCarloSimulation,
  simulateLiveGpsOrders,
} from '@/lib/monte-carlo';

export function GpsMonteCarloView() {
  const {
    lang,
    customGpsPin,
    setCustomGpsPin,
    specialOrders,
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

  // Live Day Playback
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

  // Monte Carlo Sliders for Diego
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
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--a-blue-soft)] px-3.5 py-1 text-xs font-semibold text-[#004A9F]">
            {isEs
              ? 'Vista Diego · Orquestador Regional de Occidente'
              : 'Diego’s Orchestrator View · Western El Salvador Network'}
          </span>
          <h1 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[var(--a-ink)] sm:text-4xl">
            {isEs
              ? 'Orquestando farmacias desde Acajutla y Sonsonate hasta Ataco, Ahuachapán y Santa Ana'
              : 'Orchestrating partner pharmacies from Acajutla & Sonsonate across Ataco, Ahuachapán & Santa Ana'}
          </h1>
          <p className="mt-2 max-w-[68ch] text-base text-[var(--a-muted)]">
            {isEs
              ? 'Diego ayuda a cada farmacia del corredor occidental a recibir pedidos locales, compartir inventario y resolver encargos especiales de $40–$50 sin que ninguna tienda pequeña arriesgue capital muerto.'
              : 'Diego helps every connected pharmacy across Western El Salvador capture orders, share regional stock visibility, and fulfill $40–$50 specialty Special Orders on demand without small stores carrying dead inventory.'}
          </p>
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
                      ? 'bg-[#0057B8] text-white'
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
                      ? 'bg-[#111827] text-white'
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
                  className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full bg-[#FA299E] px-4 text-xs font-semibold text-white hover:bg-[#D41C82]"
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
                  <Crosshair className="h-4 w-4 text-[#0057B8]" aria-hidden="true" />
                  <span>{isEs ? 'Mi GPS' : 'My GPS'}</span>
                </button>
              </div>
            </div>

            {/* Western & Coastal El Salvador Interactive Coordinate Map */}
            <div className="overflow-hidden rounded-2xl border border-[var(--a-rule)] bg-[#F7F4EC]">
              <svg
                viewBox="0 0 640 420"
                role="img"
                aria-label={
                  isEs
                    ? 'Mapa GPS interactivo de Occidente de El Salvador: Acajutla, Sonsonate, Salcoatitán, Apaneca, Ataco, Ahuachapán y Santa Ana'
                    : 'Interactive GPS map of Western El Salvador: Acajutla, Sonsonate, Salcoatitán, Apaneca, Ataco, Ahuachapán, and Santa Ana'
                }
                onClick={handleMapClick}
                className="h-auto w-full cursor-crosshair select-none"
              >
                <defs>
                  <linearGradient id="westLand" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FEF9C3" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#E0EEFF" stopOpacity="0.45" />
                  </linearGradient>
                </defs>
                <rect width="640" height="420" fill="#FAF6EE" />
                <rect width="640" height="420" fill="url(#westLand)" />

                {/* Pacific Ocean Western Coastline near Acajutla */}
                <path
                  d="M 0 330 Q 170 375, 340 390 L 640 410 L 640 420 L 0 420 Z"
                  fill="#BFDBFE"
                />
                <text x="26" y="404" fill="#004A9F" fontSize="12" fontWeight="700">
                  {isEs ? 'Océano Pacífico · Costa Occidental (Acajutla)' : 'Pacific Coast · Acajutla Coastal Strip'}
                </text>

                {/* Key Western Corridor Roads: Sonsonate -> Ruta de las Flores -> Ahuachapán -> Santa Ana */}
                <path
                  d="M 135 375 L 295 275 L 325 182 L 245 162 L 104 148 L 108 104 L 366 47 L 558 41"
                  fill="none"
                  stroke="#F59E0B"
                  strokeOpacity="0.65"
                  strokeWidth="3.5"
                  strokeDasharray="6 5"
                />

                {/* 5 km Radius Rings */}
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
                      fill={isMain ? 'rgba(0, 87, 184, 0.12)' : 'rgba(250, 204, 21, 0.10)'}
                      stroke={isMain ? '#0057B8' : '#D97706'}
                      strokeOpacity={isMain ? '0.65' : '0.35'}
                      strokeWidth={isMain ? '2' : '1.2'}
                      strokeDasharray="4 4"
                    />
                  );
                })}

                {/* Active Routed Delivery Line */}
                <line
                  x1={originSvg.x}
                  y1={originSvg.y}
                  x2={destSvg.x}
                  y2={destSvg.y}
                  stroke="#FA299E"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />

                {/* Pharmacy & Specialty Distributor Nodes */}
                {PHARMACY_NETWORK.map((node) => {
                  const pt = projectWesternSv(node.coords, 640, 420);
                  const isMain = node.id === 'salcoatitan-main';
                  const isWholesale = node.role === 'specialty-distributor';
                  return (
                    <g key={node.id}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isMain ? 9 : isWholesale ? 8 : 6}
                        fill={isMain ? '#FA299E' : isWholesale ? '#FACC15' : '#0057B8'}
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />
                      <text
                        x={pt.x}
                        y={pt.y - 12}
                        textAnchor="middle"
                        fill="#111827"
                        fontSize="11.5"
                        fontWeight={isMain || isWholesale ? '700' : '600'}
                      >
                        {node.town}
                      </text>
                    </g>
                  );
                })}

                {/* Customer Destination Pin */}
                <g>
                  <circle cx={destSvg.x} cy={destSvg.y} r="12" fill="#FA299E" fillOpacity="0.24" />
                  <circle cx={destSvg.x} cy={destSvg.y} r="6" fill="#FA299E" stroke="#FFFFFF" strokeWidth="2" />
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
                  className="inline-flex items-center gap-1 font-semibold text-[#004A9F] underline"
                >
                  <span>Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Right column: Active Simulated Route + Quick Corridor Destinations */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <div className="rounded-2xl border border-[var(--a-rule)] bg-[var(--a-well)] p-5">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--a-rule)] pb-3">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#004A9F]">
                  <Bike className="h-4 w-4 text-[#FA299E]" aria-hidden="true" />
                  {playingDay
                    ? `${isEs ? 'Pedido en vivo' : 'Live Order'} · ${activeOrder.timeLabel}`
                    : isEs
                      ? 'Cotización GPS Activa'
                      : 'Active GPS Route Quote'}
                </span>
                <span
                  className={`font-num rounded-full px-3 py-0.5 text-xs font-bold ${
                    quote.withinStandardRadius
                      ? 'bg-[#0057B8] text-white'
                      : 'bg-[#FACC15] text-[#111827]'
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
                      ? activeOrder.patientZone
                      : isEs
                        ? selectedPin.labelEs
                        : selectedPin.labelEn}
                  </dd>
                  <dd className="font-num text-xs text-[var(--a-muted)]">
                    GPS: {displayCoords.lat.toFixed(4)}, {displayCoords.lng.toFixed(4)}
                  </dd>
                </div>

                {playingDay ? (
                  <div className="rounded-xl bg-[var(--a-pink-soft)]/70 p-3">
                    <dt className="text-xs font-semibold text-[var(--a-pink-text)]">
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
                  <dd className="font-semibold text-[#004A9F]">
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

            {/* Quick Western Corridor Pins */}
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
                    className="inline-flex h-11 cursor-pointer items-center gap-1 rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-3 text-xs font-medium text-[var(--a-ink)] hover:border-[#0057B8] hover:text-[#004A9F]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#FA299E]" aria-hidden="true" />
                    <span>{getDestName(dest, lang).split(' (')[0]}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Live Special Orders Queue Managed by Diego */}
        <div className="mt-10 border-t border-[var(--a-rule)] pt-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--a-pink-soft)] px-3 py-1 text-xs font-semibold text-[var(--a-pink-text)]">
                <PackageSearch className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isEs
                    ? `Cola en vivo de Encargos Especiales (${specialOrders.length})`
                    : `Live Special Orders Orchestration Queue (${specialOrders.length})`}
                </span>
              </span>
              <h2 className="font-display mt-2 text-2xl font-semibold text-[var(--a-ink)]">
                {isEs
                  ? 'Encargos de $40–$50 resueltos sin cargar inventario en pueblos'
                  : 'Solving $40–$50 specialty requests without burdening village shelves'}
              </h2>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {specialOrders.slice(0, 6).map((req) => (
              <article
                key={req.id}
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
                  <p className="mt-1 text-xs font-semibold text-[#004A9F]">
                    {isEs ? req.locationEs : req.locationEn}
                  </p>
                  <p className="mt-1.5 text-xs text-[var(--a-muted)]">
                    {isEs ? req.symptomsEs : req.symptomsEn}
                  </p>
                  <p className="mt-2 rounded-lg bg-[var(--a-surface)] px-2.5 py-1.5 text-xs text-[var(--a-ink)]">
                    {isEs ? `Relevo: ${req.sourcedFromEs} · ${req.etaLabelEs}` : `Relay: ${req.sourcedFromEn} · ${req.etaLabelEn}`}
                  </p>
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
                  className="mt-3 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#0057B8] px-4 text-xs font-semibold text-white hover:bg-[#003F87]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{isEs ? 'Confirmar vía WhatsApp Demo' : 'Coordinate in WhatsApp Demo'}</span>
                </button>
              </article>
            ))}
          </div>
        </div>

        {/* PART B: 1,000-Trial Monte Carlo Business Simulator for Diego */}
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
            {/* Controls */}
            <div className="space-y-5 rounded-2xl border border-[var(--a-rule)] bg-[var(--a-surface)] p-5 lg:col-span-5">
              <div>
                <div className="flex justify-between text-sm font-semibold">
                  <label htmlFor="mc-partners">
                    {isEs ? 'Farmacias / clínicas conectadas ($10/mes)' : 'Connected partner pharmacies ($10/mo)'}
                  </label>
                  <span className="font-num font-bold text-[#0057B8]">{partnerCount}</span>
                </div>
                <input
                  id="mc-partners"
                  type="range"
                  min={1}
                  max={25}
                  value={partnerCount}
                  onChange={(e) => setPartnerCount(Number(e.target.value))}
                  className="mt-2 h-11 w-full accent-[#0057B8]"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm font-semibold">
                  <label htmlFor="mc-orders">
                    {isEs ? 'Pedidos diarios promedio en Occidente' : 'Average daily regional orders'}
                  </label>
                  <span className="font-num font-bold text-[#0057B8]">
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
                  className="mt-2 h-11 w-full accent-[#0057B8]"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm font-semibold">
                  <label htmlFor="mc-radius">
                    {isEs ? '% dentro de 5 km ($1) vs >5 km ($2)' : '% within 5 km ($1) vs >5 km ($2)'}
                  </label>
                  <span className="font-num font-bold text-[#0057B8]">{within5kmPct}% ≤5km</span>
                </div>
                <input
                  id="mc-radius"
                  type="range"
                  min={30}
                  max={95}
                  value={within5kmPct}
                  onChange={(e) => setWithin5kmPct(Number(e.target.value))}
                  className="mt-2 h-11 w-full accent-[#0057B8]"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm font-semibold">
                  <label htmlFor="mc-direct">
                    {isEs ? '% despachado desde Diego vs farmacias aliadas' : '% fulfilled by Diego vs partner stores'}
                  </label>
                  <span className="font-num font-bold text-[#0057B8]">{diegoDirectPct}%</span>
                </div>
                <input
                  id="mc-direct"
                  type="range"
                  min={15}
                  max={90}
                  value={diegoDirectPct}
                  onChange={(e) => setDiegoDirectPct(Number(e.target.value))}
                  className="mt-2 h-11 w-full accent-[#0057B8]"
                />
              </div>
            </div>

            {/* P10 / P50 / P90 & Distribution Chart */}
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
                  <dt className="text-xs font-semibold text-[#004A9F]">
                    {isEs ? 'Esperado / Mes (P50)' : 'Expected / Mo (P50)'}
                  </dt>
                  <dd className="font-num mt-1 text-2xl font-bold text-[#0057B8] sm:text-3xl">
                    ${mcResult.p50MonthlyEarningsUsd.toLocaleString()}
                  </dd>
                </div>
                <div className="border-l border-[var(--a-rule)] pl-3">
                  <dt className="text-xs font-semibold text-[#B81468]">
                    {isEs ? 'Temporada Alta (P90)' : 'Peak Season (P90)'}
                  </dt>
                  <dd className="font-num mt-1 text-xl font-bold text-[#FA299E] sm:text-2xl">
                    ${mcResult.p90MonthlyEarningsUsd.toLocaleString()}
                  </dd>
                </div>
              </dl>

              {/* Probability Distribution Bar Chart */}
              <div className="rounded-2xl border border-[var(--a-rule)] bg-[var(--a-well)] p-4">
                <p className="text-xs font-semibold text-[var(--a-muted)]">
                  {isEs
                    ? 'Distribución mensual simulada de ingresos para Diego (1,000 corridas)'
                    : 'Simulated monthly net earnings distribution for Diego (1,000 runs)'}
                </p>
                <div
                  className="mt-4 flex h-40 items-end gap-1.5"
                  role="img"
                  aria-label="Monte Carlo earnings distribution histogram"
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
                                ? 'bg-[#FA299E]'
                                : 'bg-[#0057B8]/40 hover:bg-[#0057B8]'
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

              {/* Revenue Breakdown & Community Impact */}
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="border-l-4 border-[#0057B8] pl-3">
                  <dt className="text-xs text-[var(--a-muted)]">
                    {isEs ? 'SaaS ($10/farm.)' : 'SaaS ($10/store)'}
                  </dt>
                  <dd className="font-num font-bold text-[var(--a-ink)]">
                    ${mcResult.expectedSaasRevenueUsd}/{isEs ? 'mes' : 'mo'}
                  </dd>
                </div>
                <div className="border-l-4 border-[#FA299E] pl-3">
                  <dt className="text-xs text-[var(--a-muted)]">
                    {isEs ? 'Enrutamiento ($1)' : 'Routing ($1/ord)'}
                  </dt>
                  <dd className="font-num font-bold text-[var(--a-ink)]">
                    ${mcResult.expectedRouterFeeUsd}/{isEs ? 'mes' : 'mo'}
                  </dd>
                </div>
                <div className="border-l-4 border-[#FACC15] pl-3">
                  <dt className="text-xs text-[var(--a-muted)]">
                    {isEs ? 'Capital no inmovilizado' : 'Inventory cap saved'}
                  </dt>
                  <dd className="font-num font-bold text-[var(--a-ink)]">
                    ${mcResult.inventoryCapitalAvoidedUsd.toLocaleString()}
                  </dd>
                </div>
                <div className="border-l-4 border-[#0284C7] pl-3">
                  <dt className="text-xs text-[var(--a-muted)]">
                    {isEs ? 'Horas de bus ahorradas' : 'Bus hours saved/mo'}
                  </dt>
                  <dd className="font-num font-bold text-[#0057B8]">
                    {mcResult.patientBusHoursSavedMonthly.toLocaleString()} h
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Transparent Base-10 Pricing Tiers */}
          <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[var(--a-rule)] pt-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                price: '$1',
                border: 'border-[#0057B8]',
                unit: isEs ? '/ envío ≤5 km' : '/ local order',
                title: isEs ? 'Envío & Enrutamiento' : 'Courier & Routing',
                desc: isEs
                  ? 'Tarifa base matemática simple ($2 más allá de 5 km). Dos salidas diarias.'
                  : 'Clean base-10 math ($2 past 5 km). Two reliable moto dispatch waves daily.',
              },
              {
                price: '$10',
                border: 'border-[#FACC15]',
                unit: isEs ? '/ mes por tienda' : '/ mo per pharmacy',
                title: isEs ? 'Farmacia / Clínica Foto-IMS' : 'Partner Photo-IMS',
                desc: isEs
                  ? 'Solo toman fotos con su celular para gestionar stock y recibir pedidos enrutados.'
                  : 'Smartphone-only photo inventory management + automatic regional order routing.',
              },
              {
                price: '$100',
                border: 'border-[#FA299E]',
                unit: isEs ? '/ mes (o 10% utilidad)' : '/ mo (or 10% share)',
                title: isEs ? 'Hub Distribuidor' : 'Regional Hub Pro',
                desc: isEs
                  ? 'Suministro mayorista de suplementos difíciles y relevo de encargos especiales.'
                  : 'Priority wholesale supply of scarce supplements & specialty relay routing.',
              },
              {
                price: '$1,000',
                border: 'border-[#0284C7]',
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
