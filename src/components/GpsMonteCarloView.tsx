'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Bike,
  Crosshair,
  ExternalLink,
  MapPin,
  Play,
  Square,
  TrendingUp,
} from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import {
  DELIVERY_DESTINATIONS,
  PHARMACY_NETWORK,
  routeOrderToNearestHub,
  type Coordinates,
} from '@/lib/geo-delivery';
import {
  runMonteCarloSimulation,
  simulateLiveGpsOrders,
} from '@/lib/monte-carlo';

// Bounding box spanning Concepción de Ataco -> Salcoatitán -> Nahuizalco / Santa Catarina
const MAP_BOUNDS = {
  minLat: 13.765,
  maxLat: 13.885,
  minLng: -89.865,
  maxLng: -89.68,
};

function projectToSvg(coords: Coordinates): { x: number; y: number } {
  const x =
    ((coords.lng - MAP_BOUNDS.minLng) / (MAP_BOUNDS.maxLng - MAP_BOUNDS.minLng)) * 600;
  const y =
    ((MAP_BOUNDS.maxLat - coords.lat) / (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat)) * 380;
  return {
    x: Math.max(24, Math.min(576, Math.round(x))),
    y: Math.max(24, Math.min(356, Math.round(y))),
  };
}

function unprojectFromSvg(x: number, y: number): Coordinates {
  const lng =
    MAP_BOUNDS.minLng + (x / 600) * (MAP_BOUNDS.maxLng - MAP_BOUNDS.minLng);
  const lat =
    MAP_BOUNDS.maxLat - (y / 380) * (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat);
  return {
    lat: Math.round(lat * 10000) / 10000,
    lng: Math.round(lng * 10000) / 10000,
  };
}

export function GpsMonteCarloView() {
  const { lang, customGpsPin, setCustomGpsPin, showToast } = useAppState();
  const isEs = lang === 'es';

  const [routingMode, setRoutingMode] = useState<'salcoatitan-flagship' | 'nearest-network-node'>(
    'nearest-network-node'
  );
  const [selectedPin, setSelectedPin] = useState<{ label: string; coords: Coordinates }>(
    customGpsPin || {
      label: DELIVERY_DESTINATIONS[3].name,
      coords: DELIVERY_DESTINATIONS[3].coords,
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
    }, 2400);
    return () => window.clearInterval(timer);
  }, [playingDay, liveOrders.length]);

  // Monte Carlo Sliders for Diego
  const [partnerCount, setPartnerCount] = useState(8);
  const [dailyOrders, setDailyOrders] = useState(24);
  const [within5kmPct, setWithin5kmPct] = useState(72);
  const [diegoDirectPct, setDiegoDirectPct] = useState(45);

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
        const pin = { label: isEs ? 'Mi ubicación GPS actual' : 'My current GPS pin', coords };
        setSelectedPin(pin);
        setCustomGpsPin(pin);
        setPlayingDay(false);
        showToast(`GPS: ${coords.lat}, ${coords.lng}`);
      },
      () => {
        showToast(
          isEs
            ? 'Permiso GPS denegado — toca cualquier punto en el mapa.'
            : 'GPS permission declined — tap anywhere on the map instead.'
        );
      }
    );
  };

  const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 600;
    const y = ((e.clientY - rect.top) / rect.height) * 380;
    const coords = unprojectFromSvg(x, y);
    const pin = {
      label: isEs
        ? `Pin GPS personalizado (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`
        : `Custom GPS Pin (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`,
      coords,
    };
    setPlayingDay(false);
    setSelectedPin(pin);
    setCustomGpsPin(pin);
  };

  const originSvg = projectToSvg(quote.originPharmacy.coords);
  const destSvg = projectToSvg(displayCoords);
  // 5 km radius approximation on this map projection (~0.045 deg ≈ 145px)
  const radius5kmPx = 138;
  const maxHistCount = Math.max(1, ...mcResult.histogram.map((b) => b.count));

  return (
    <section className="py-8 sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="border-b border-[var(--a-rule)] pb-6">
          <p className="font-code text-xs font-semibold uppercase tracking-wider text-[var(--a-accent-text)]">
            {isEs
              ? '01 / Enrutador GPS (Radio 5 km) y Simulador Monte Carlo para Diego'
              : '01 / GPS Order Router (5 km Radius) & Monte Carlo Simulator for Diego'}
          </p>
          <h1 className="font-display mt-1.5 text-2xl font-semibold tracking-tight text-[var(--a-ink)] sm:text-4xl">
            {isEs
              ? 'Cómo funciona el negocio regional sin cargar todo el inventario'
              : 'How Diego’s regional router works without carrying 100% of inventory cost'}
          </h1>
          <p className="mt-2 max-w-[68ch] text-base text-[var(--a-muted)]">
            {isEs
              ? 'Toca cualquier pueblo o zona intermedia en el mapa GPS de Ruta de las Flores para simular envíos ($1 hasta 5 km / $2 más allá de 5 km), o ajusta los controles Monte Carlo (1,000 escenarios) para proyectar los ingresos mensuales de Diego como enrutador.'
              : 'Tap any town or intermediate rural zone on the Ruta de las Flores GPS map to simulate deliveries ($1 within 5 km / $2 past 5 km), or adjust the 1,000-trial Monte Carlo sliders to model Diego’s monthly router economics.'}
          </p>
        </div>

        {/* GPS Map + Order Playback */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
              <div className="inline-flex rounded-full border border-[var(--a-rule)] bg-[var(--a-surface)] p-1">
                <button
                  type="button"
                  onClick={() => setRoutingMode('nearest-network-node')}
                  className={`h-11 cursor-pointer rounded-full px-3.5 text-xs font-semibold transition-colors ${
                    routingMode === 'nearest-network-node'
                      ? 'bg-[var(--a-accent-fill)] text-[var(--a-accent-fg)]'
                      : 'text-[var(--a-muted)]'
                  }`}
                >
                  {isEs ? 'Red Multi-Farmacia' : 'Multi-Store Router'}
                </button>
                <button
                  type="button"
                  onClick={() => setRoutingMode('salcoatitan-flagship')}
                  className={`h-11 cursor-pointer rounded-full px-3.5 text-xs font-semibold transition-colors ${
                    routingMode === 'salcoatitan-flagship'
                      ? 'bg-[var(--a-ink)] text-[var(--a-well)]'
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
                  className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--wc-terracotta)] px-4 text-xs font-semibold text-white"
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

            {/* Interactive SVG Geographic Coordinate Map */}
            <div className="overflow-hidden rounded-2xl border border-[var(--a-rule)] bg-[#EFE9DC]">
              <svg
                viewBox="0 0 600 380"
                role="img"
                aria-label={
                  isEs
                    ? 'Mapa GPS interactivo de Salcoatitán, Santa Catarina Masahuat, Juayúa, Nahuizalco, Apaneca y Ataco'
                    : 'Interactive GPS map of Salcoatitán, Santa Catarina Masahuat, Juayúa, Nahuizalco, Apaneca, and Ataco'
                }
                onClick={handleMapClick}
                className="h-auto w-full cursor-crosshair select-none"
              >
                {/* Topographic contour washes */}
                <defs>
                  <radialGradient id="volcanoWash" cx="55%" cy="40%" r="60%">
                    <stop offset="0%" stopColor="#1B5E3A" stopOpacity="0.14" />
                    <stop offset="100%" stopColor="#E8E2D5" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <rect width="600" height="380" fill="#F3EFE6" />
                <rect width="600" height="380" fill="url(#volcanoWash)" />

                {/* Subtle lat/lng grid lines */}
                {[100, 200, 300, 400, 500].map((gx) => (
                  <line
                    key={`gx-${gx}`}
                    x1={gx}
                    y1={0}
                    x2={gx}
                    y2={380}
                    stroke="rgba(17,24,39,0.06)"
                    strokeWidth="1"
                  />
                ))}
                {[95, 190, 285].map((gy) => (
                  <line
                    key={`gy-${gy}`}
                    x1={0}
                    y1={gy}
                    x2={600}
                    y2={gy}
                    stroke="rgba(17,24,39,0.06)"
                    strokeWidth="1"
                  />
                ))}

                {/* Ruta de las Flores Highway CA-8 Curve */}
                <path
                  d="M 55 55 Q 190 95, 390 130 T 535 168 Q 490 250, 435 335"
                  fill="none"
                  stroke="#B45309"
                  strokeOpacity="0.35"
                  strokeWidth="4"
                  strokeDasharray="6 5"
                />

                {/* 5 km Radius Rings around active hubs */}
                {PHARMACY_NETWORK.slice(0, routingMode === 'salcoatitan-flagship' ? 1 : 4).map(
                  (node) => {
                    const pt = projectToSvg(node.coords);
                    const isFlagship = node.id === 'salcoatitan-main';
                    return (
                      <circle
                        key={`ring-${node.id}`}
                        cx={pt.x}
                        cy={pt.y}
                        r={radius5kmPx}
                        fill={isFlagship ? 'rgba(27, 94, 58, 0.09)' : 'rgba(3, 105, 161, 0.05)'}
                        stroke={isFlagship ? '#1B5E3A' : '#0369A1'}
                        strokeOpacity={isFlagship ? '0.55' : '0.3'}
                        strokeWidth={isFlagship ? '2' : '1.2'}
                        strokeDasharray="5 4"
                      />
                    );
                  }
                )}

                {/* Active Routed Delivery Line */}
                <line
                  x1={originSvg.x}
                  y1={originSvg.y}
                  x2={destSvg.x}
                  y2={destSvg.y}
                  stroke={quote.withinStandardRadius ? '#1B5E3A' : '#C2410C'}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />

                {/* Pharmacy Network Pins */}
                {PHARMACY_NETWORK.map((node) => {
                  const pt = projectToSvg(node.coords);
                  const isMain = node.id === 'salcoatitan-main';
                  return (
                    <g key={node.id}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isMain ? 10 : 7}
                        fill={isMain ? '#1B5E3A' : '#0369A1'}
                        stroke="#FAF8F5"
                        strokeWidth="2.5"
                      />
                      <text
                        x={pt.x}
                        y={pt.y - 14}
                        textAnchor="middle"
                        fill="#111827"
                        fontSize="12"
                        fontWeight={isMain ? '700' : '600'}
                      >
                        {node.town}
                      </text>
                    </g>
                  );
                })}

                {/* Patient Destination Pin */}
                <g>
                  <circle
                    cx={destSvg.x}
                    cy={destSvg.y}
                    r="11"
                    fill={quote.withinStandardRadius ? '#15803D' : '#C2410C'}
                    fillOpacity="0.22"
                  />
                  <circle
                    cx={destSvg.x}
                    cy={destSvg.y}
                    r="6"
                    fill={quote.withinStandardRadius ? '#15803D' : '#C2410C'}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                </g>
              </svg>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--a-rule)] bg-[var(--a-surface)] px-4 py-2.5 text-xs text-[var(--a-muted)]">
                <span>
                  {isEs
                    ? 'Toca cualquier punto del mapa para simular un cliente GPS'
                    : 'Tap anywhere on the map to drop a simulated GPS customer pin'}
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

          {/* Right column: Active Simulated Route Telemetry & Quick Destinations */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <div className="rounded-2xl border border-[var(--a-rule)] bg-[var(--a-well)] p-5">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--a-rule)] pb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--a-accent-text)]">
                  <Bike className="h-4 w-4" aria-hidden="true" />
                  {playingDay
                    ? `${isEs ? 'Pedido en vivo' : 'Live Order'} · ${activeOrder.timeLabel}`
                    : isEs
                      ? 'Cotización GPS Activa'
                      : 'Active GPS Route Quote'}
                </span>
                <span
                  className={`font-code rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    quote.withinStandardRadius
                      ? 'bg-[var(--wc-sage-soft)] text-[var(--a-accent-text)]'
                      : 'bg-[var(--wc-ochre-soft)] text-[var(--wc-terracotta)]'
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
                    {playingDay ? activeOrder.patientZone : selectedPin.label}
                  </dd>
                  <dd className="font-code text-xs text-[var(--a-muted)]">
                    GPS: {displayCoords.lat.toFixed(4)}, {displayCoords.lng.toFixed(4)}
                  </dd>
                </div>

                {playingDay ? (
                  <div className="rounded-xl bg-[var(--a-surface)] p-3">
                    <dt className="text-xs text-[var(--a-muted)]">
                      {isEs ? 'Pedido enrutado automáticamente' : 'Auto-routed order'}
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[var(--a-ink)]">
                      {isEs ? activeOrder.itemNameEs : activeOrder.itemNameEn}
                    </dd>
                  </div>
                ) : null}

                <div>
                  <dt className="text-xs text-[var(--a-muted)]">
                    {isEs ? 'Farmacia despachadora asignada' : 'Assigned fulfillment pharmacy'}
                  </dt>
                  <dd className="font-semibold text-[var(--a-accent-text)]">
                    {quote.originPharmacy.name}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-[var(--a-muted)]">
                    {isEs ? 'Tarifa aplicada (Regla 5 km)' : 'Applied delivery rule (5 km limit)'}
                  </dt>
                  <dd className="text-[var(--a-ink)]">
                    {isEs ? quote.estimatedDispatchWindowEs : quote.estimatedDispatchWindowEn}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Quick Town / Intermediate Canton Pins */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--a-muted)]">
                {isEs ? 'Probar pueblos y cantones intermedios' : 'Test towns & intermediate cantones'}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {DELIVERY_DESTINATIONS.map((dest) => (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => {
                      setPlayingDay(false);
                      setSelectedPin({ label: dest.name, coords: dest.coords });
                      setCustomGpsPin({ label: dest.name, coords: dest.coords });
                    }}
                    className="inline-flex h-11 cursor-pointer items-center gap-1 rounded-full border border-[var(--a-rule)] bg-[var(--a-surface)] px-3 text-xs font-medium text-[var(--a-ink)] hover:border-[var(--a-accent)] hover:bg-[var(--a-well)]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[var(--a-accent)]" aria-hidden="true" />
                    <span>{dest.name.split(' (')[0]}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* PART B: 1,000-Trial Monte Carlo Business Simulator for Diego */}
        <div className="mt-12 border-t border-[var(--a-rule)] pt-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-code text-xs font-semibold uppercase tracking-wider text-[var(--a-sky)]">
                {isEs
                  ? '02 / Simulación Monte Carlo (1,000 Meses Simulados)'
                  : '02 / Monte Carlo Business Simulation (1,000 Simulated Months)'}
              </p>
              <h2 className="font-display mt-1 flex items-center gap-2 text-2xl font-semibold text-[var(--a-ink)] sm:text-3xl">
                <TrendingUp className="h-6 w-6 text-[var(--a-accent)]" aria-hidden="true" />
                <span>
                  {isEs ? 'Economía del Router para Diego ($1 / $10 / $100 / $1,000)' : 'Diego’s Router Economics ($1 / $10 / $100 / $1,000)'}
                </span>
              </h2>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Controls */}
            <div className="space-y-5 rounded-2xl border border-[var(--a-rule)] bg-[var(--a-surface)] p-5 lg:col-span-5">
              <div>
                <div className="flex justify-between text-sm font-semibold">
                  <label htmlFor="mc-partners">
                    {isEs ? 'Farmacias / clínicas conectadas ($10/mes)' : 'Connected partner pharmacies ($10/mo)'}
                  </label>
                  <span className="font-code text-[var(--a-accent-text)]">{partnerCount}</span>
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
                    {isEs ? 'Pedidos diarios promedio en la región' : 'Average daily regional orders'}
                  </label>
                  <span className="font-code text-[var(--a-accent-text)]">{dailyOrders}/día</span>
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
                  <span className="font-code text-[var(--a-accent-text)]">{within5kmPct}% ≤5km</span>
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
                    {isEs ? '% despachado desde estante de Diego vs aliados' : '% fulfilled by Diego vs partner stores'}
                  </label>
                  <span className="font-code text-[var(--a-accent-text)]">{diegoDirectPct}%</span>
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

            {/* P10 / P50 / P90 & Distribution Chart */}
            <div className="space-y-5 lg:col-span-7">
              <dl className="grid grid-cols-3 gap-3 border-y border-[var(--a-rule)] py-4">
                <div>
                  <dt className="text-xs text-[var(--a-muted)]">
                    {isEs ? 'Conservador (P10)' : 'Conservative (P10)'}
                  </dt>
                  <dd className="font-code mt-1 text-xl font-semibold text-[var(--a-ink)] sm:text-2xl">
                    ${mcResult.p10MonthlyEarningsUsd.toLocaleString()}
                  </dd>
                </div>
                <div className="border-l border-[var(--a-rule)] pl-3">
                  <dt className="text-xs font-semibold text-[var(--a-accent-text)]">
                    {isEs ? 'Esperado / Mes (P50)' : 'Expected / Mo (P50)'}
                  </dt>
                  <dd className="font-code mt-1 text-2xl font-bold text-[var(--a-accent-text)] sm:text-3xl">
                    ${mcResult.p50MonthlyEarningsUsd.toLocaleString()}
                  </dd>
                </div>
                <div className="border-l border-[var(--a-rule)] pl-3">
                  <dt className="text-xs text-[var(--a-muted)]">
                    {isEs ? 'Temporada Alta (P90)' : 'Peak Season (P90)'}
                  </dt>
                  <dd className="font-code mt-1 text-xl font-semibold text-[var(--wc-terracotta)] sm:text-2xl">
                    ${mcResult.p90MonthlyEarningsUsd.toLocaleString()}
                  </dd>
                </div>
              </dl>

              {/* Probability Distribution Bar Chart */}
              <div className="rounded-2xl border border-[var(--a-rule)] bg-[var(--a-well)] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--a-muted)]">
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
                              isMedianBand ? 'bg-[var(--a-accent-fill)]' : 'bg-[var(--a-ink)]/25'
                            }`}
                            title={`${bucket.rangeLabel}: ${bucket.pct}%`}
                          />
                        </div>
                        <span className="font-code hidden text-xs text-[var(--a-muted)] sm:block">
                          {bucket.rangeLabel.replace('$', '')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Revenue Breakdown & Community Impact */}
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="border-l-2 border-[var(--a-accent)] pl-3">
                  <dt className="text-xs text-[var(--a-muted)]">SaaS ($10/farm.)</dt>
                  <dd className="font-code font-semibold text-[var(--a-ink)]">
                    ${mcResult.expectedSaasRevenueUsd}/mes
                  </dd>
                </div>
                <div className="border-l-2 border-[var(--a-sky)] pl-3">
                  <dt className="text-xs text-[var(--a-muted)]">
                    {isEs ? 'Enrutamiento ($1)' : 'Routing ($1/ord)'}
                  </dt>
                  <dd className="font-code font-semibold text-[var(--a-ink)]">
                    ${mcResult.expectedRouterFeeUsd}/mes
                  </dd>
                </div>
                <div className="border-l-2 border-[var(--wc-terracotta)] pl-3">
                  <dt className="text-xs text-[var(--a-muted)]">
                    {isEs ? 'Capital no inmovilizado' : 'Inventory cap saved'}
                  </dt>
                  <dd className="font-code font-semibold text-[var(--a-ink)]">
                    ${mcResult.inventoryCapitalAvoidedUsd.toLocaleString()}
                  </dd>
                </div>
                <div className="border-l-2 border-[var(--a-ink)] pl-3">
                  <dt className="text-xs text-[var(--a-muted)]">
                    {isEs ? 'Horas de bus ahorradas' : 'Bus hours saved/mo'}
                  </dt>
                  <dd className="font-code font-semibold text-[var(--a-accent-text)]">
                    {mcResult.patientBusHoursSavedMonthly.toLocaleString()} h
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Transparent Base-10 Pricing Architecture ($1 / $10 / $100 / $1,000) */}
          <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[var(--a-rule)] pt-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                price: '$1',
                unit: isEs ? '/ envío ≤5 km' : '/ local order',
                title: isEs ? 'Envío & Enrutamiento' : 'Courier & Routing',
                desc: isEs
                  ? 'Tarifa base matemática simple ($2 más allá de 5 km). Optimista: 2 salidas diarias.'
                  : 'Clean base-10 math ($2 past 5 km). Two reliable moto dispatch waves daily.',
              },
              {
                price: '$10',
                unit: isEs ? '/ mes por tienda' : '/ mo per pharmacy',
                title: isEs ? 'Farmacia / Clínica Foto-IMS' : 'Partner Photo-IMS',
                desc: isEs
                  ? 'Solo toman fotos con su celular para gestionar stock y recibir pedidos enrutados.'
                  : 'Smartphone-only photo inventory management + automatic regional order routing.',
              },
              {
                price: '$100',
                unit: isEs ? '/ mes (o 10% utilidad)' : '/ mo (or 10% share)',
                title: isEs ? 'Hub Distribuidor' : 'Regional Hub Pro',
                desc: isEs
                  ? 'Suministro mayorista de suplementos difíciles (Vit D, Magnesio, Melatonina, Atarax).'
                  : 'Priority wholesale supply of scarce supplements & multi-branch analytics.',
              },
              {
                price: '$1,000',
                unit: isEs ? '/ año (beca o estado)' : '/ yr (grant / state)',
                title: isEs ? 'Red Municipal / Salud Pública' : 'Public Health & Grant Tier',
                desc: isEs
                  ? 'Alertas epidemiológicas locales para clínicas, escuelas, iglesias y Ministerio de Salud.'
                  : 'Localized outbreak intelligence for clinics, schools, churches & health ministries.',
              },
            ].map((tier) => (
              <div key={tier.price} className="border-t-2 border-[var(--a-accent)] pt-3">
                <p className="font-code text-2xl font-bold text-[var(--a-ink)]">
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
