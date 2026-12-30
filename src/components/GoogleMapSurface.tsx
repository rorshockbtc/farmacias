'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Globe, MapPin } from 'lucide-react';
import {
  projectWesternSv,
  unprojectWesternSv,
  type Coordinates,
} from '@/lib/geo-delivery';
import {
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsEmbedUrl,
  buildGoogleMapsPinUrl,
  formatGpsCoords,
  getConfiguredGoogleMapsKey,
  getConfiguredGoogleMapsMapId,
  loadGoogleMapsJsSdk,
  type GoogleMapsNamespace,
} from '@/lib/google-maps';

export interface MapNetworkMarker {
  id: string;
  label: string;
  coords: Coordinates;
  kind?: 'flagship' | 'partner' | 'wholesale';
}

interface GoogleMapSurfaceProps {
  selectedCoords: Coordinates;
  originCoords?: Coordinates;
  onSelectCoords?: (coords: Coordinates) => void;
  markers?: MapNetworkMarker[];
  showRadiusRings?: boolean;
  lang: 'en' | 'es';
  heightClass?: string;
  defaultView?: 'picker' | 'google';
  directionsUrl?: string;
  footerHint?: string;
  testIdPrefix?: string;
}

/**
 * Unified, zero-tech-debt map surface shared across Storefront Catalog, Checkout,
 * Special Orders, and Diego's Network view.
 *
 * - When `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is configured, automatically upgrades
 *   to an interactive Google Maps JS API v3 map with click-to-pin, draggable marker,
 *   pharmacy network pins, and route polyline.
 * - Without an API key, offers an instant 1-tap switcher between an offline-fast
 *   Tap-to-Pin corridor picker and a real interactive Google Maps embed (`output=embed`),
 *   paired with an official `api=1` "Open in Google Maps" deep link.
 */
export function GoogleMapSurface({
  selectedCoords,
  originCoords,
  onSelectCoords,
  markers = [],
  showRadiusRings = false,
  lang,
  heightClass = 'h-44',
  defaultView = 'picker',
  directionsUrl,
  footerHint,
  testIdPrefix = 'gmap',
}: GoogleMapSurfaceProps) {
  const isEs = lang === 'es';
  const apiKey = getConfiguredGoogleMapsKey();
  const [viewMode, setViewMode] = useState<'picker' | 'google'>(defaultView);
  const [sdkReady, setSdkReady] = useState(false);

  const sdkContainerRef = useRef<HTMLDivElement | null>(null);
  const sdkMapRef = useRef<InstanceType<GoogleMapsNamespace['Map']> | null>(null);
  const sdkPinRef = useRef<InstanceType<GoogleMapsNamespace['Marker']> | null>(null);
  const sdkLineRef = useRef<InstanceType<GoogleMapsNamespace['Polyline']> | null>(null);
  const onSelectRef = useRef(onSelectCoords);
  onSelectRef.current = onSelectCoords;

  // Automatically boot Google Maps JS SDK v3 when NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is present
  useEffect(() => {
    if (!apiKey || !sdkContainerRef.current) return;
    let cancelled = false;
    const cleanups: (() => void)[] = [];

    loadGoogleMapsJsSdk(apiKey).then((gmaps) => {
      if (cancelled || !gmaps || !sdkContainerRef.current) return;

      const mapId = getConfiguredGoogleMapsMapId();
      const map = new gmaps.Map(sdkContainerRef.current, {
        center: selectedCoords,
        zoom: markers.length > 0 ? 10 : 13,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        ...(mapId ? { mapId } : {}),
      });
      sdkMapRef.current = map;

      // Destination pin (draggable when onSelectCoords is supplied)
      const destPin = new gmaps.Marker({
        map,
        position: selectedCoords,
        draggable: Boolean(onSelectRef.current),
        title: isEs ? 'Punto de entrega' : 'Delivery pin',
      });
      sdkPinRef.current = destPin;

      if (onSelectRef.current) {
        const clickListener = map.addListener('click', (ev) => {
          if (!ev.latLng) return;
          onSelectRef.current?.({
            lat: Math.round(ev.latLng.lat() * 10000) / 10000,
            lng: Math.round(ev.latLng.lng() * 10000) / 10000,
          });
        });
        const dragListener = destPin.addListener('dragend', (ev) => {
          if (!ev.latLng) return;
          onSelectRef.current?.({
            lat: Math.round(ev.latLng.lat() * 10000) / 10000,
            lng: Math.round(ev.latLng.lng() * 10000) / 10000,
          });
        });
        cleanups.push(() => clickListener.remove(), () => dragListener.remove());
      }

      // Network pharmacy markers
      const netMarkers = markers.map(
        (m) =>
          new gmaps.Marker({
            map,
            position: m.coords,
            title: m.label,
            icon: gmaps.SymbolPath
              ? {
                  path: gmaps.SymbolPath.CIRCLE,
                  scale: m.kind === 'flagship' ? 7 : 5,
                  fillColor:
                    m.kind === 'flagship'
                      ? '#3F7A2E'
                      : m.kind === 'wholesale'
                        ? '#D9962A'
                        : '#0F766E',
                  fillOpacity: 1,
                  strokeColor: '#FFFFFF',
                  strokeWeight: 2,
                }
              : undefined,
          })
      );
      cleanups.push(() => netMarkers.forEach((m) => m.setMap(null)));

      // Route polyline
      if (originCoords) {
        const line = new gmaps.Polyline({
          map,
          path: [originCoords, selectedCoords],
          strokeColor: '#0F766E',
          strokeOpacity: 0.85,
          strokeWeight: 3,
        });
        sdkLineRef.current = line;
        cleanups.push(() => line.setMap(null));
      }

      setSdkReady(true);
    });

    return () => {
      cancelled = true;
      cleanups.forEach((fn) => fn());
      sdkPinRef.current?.setMap(null);
      sdkLineRef.current?.setMap(null);
      sdkMapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey]);

  // Keep JS SDK pin & route polyline synced when coords update
  useEffect(() => {
    if (!sdkReady || !sdkMapRef.current) return;
    sdkPinRef.current?.setPosition(selectedCoords);
    sdkMapRef.current.setCenter(selectedCoords);
    if (originCoords && sdkLineRef.current) {
      sdkLineRef.current.setPath([originCoords, selectedCoords]);
    }
  }, [sdkReady, selectedCoords, originCoords]);

  const externalMapsUrl =
    directionsUrl ||
    (originCoords
      ? buildGoogleMapsDirectionsUrl(originCoords, selectedCoords)
      : buildGoogleMapsPinUrl(selectedCoords));

  const embedUrl = buildGoogleMapsEmbedUrl({
    coords: selectedCoords,
    zoom: markers.length > 0 ? 11 : 14,
    lang,
    apiKey,
  });

  // Corridor SVG geometry (640x360 proportional aspect)
  const svgW = 640;
  const svgH = 360;
  const destPt = projectWesternSv(selectedCoords, svgW, svgH);
  const originPt = originCoords ? projectWesternSv(originCoords, svgW, svgH) : null;

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onSelectCoords) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * svgW;
    const y = ((e.clientY - rect.top) / rect.height) * svgH;
    onSelectCoords(unprojectWesternSv(x, y, svgW, svgH));
  };

  return (
    <div
      data-testid={`${testIdPrefix}-surface`}
      className="overflow-hidden rounded-2xl border border-[var(--a-rule)] bg-[#FCFAF6]"
    >
      {/* Top Map Toolbar: Mode Switcher + Official Google Maps Deep Link */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--a-rule)] bg-[var(--a-surface)] px-3 py-2">
        {sdkReady ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--a-accent-text)]">
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isEs ? 'Google Maps Interactivo' : 'Interactive Google Maps'}</span>
          </span>
        ) : (
          <div
            role="group"
            aria-label={isEs ? 'Modo de mapa' : 'Map view mode'}
            className="inline-flex rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] p-0.5"
          >
            <button
              type="button"
              data-testid={`${testIdPrefix}-mode-picker`}
              aria-pressed={viewMode === 'picker'}
              onClick={() => setViewMode('picker')}
              className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-3 text-xs font-semibold transition-colors ${
                viewMode === 'picker'
                  ? 'bg-[var(--a-accent-fill)] text-white'
                  : 'text-[var(--a-muted)] hover:text-[var(--a-ink)]'
              }`}
              style={{ minBlockSize: 32 }}
            >
              <MapPin className="h-3 w-3" aria-hidden="true" />
              <span>{isEs ? 'Fijar pin' : 'Pin Picker'}</span>
            </button>
            <button
              type="button"
              data-testid={`${testIdPrefix}-mode-google`}
              aria-pressed={viewMode === 'google'}
              onClick={() => setViewMode('google')}
              className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-3 text-xs font-semibold transition-colors ${
                viewMode === 'google'
                  ? 'bg-[var(--a-accent-fill)] text-white'
                  : 'text-[var(--a-muted)] hover:text-[var(--a-ink)]'
              }`}
              style={{ minBlockSize: 32 }}
            >
              <Globe className="h-3 w-3" aria-hidden="true" />
              <span>{isEs ? 'Google Maps' : 'Live Google Map'}</span>
            </button>
          </div>
        )}

        <a
          href={externalMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid={`${testIdPrefix}-external-link`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--a-accent-text)] underline underline-offset-2 hover:text-[var(--a-ink)]"
        >
          <span>{isEs ? 'Abrir en Google Maps' : 'Open in Google Maps'}</span>
          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
        </a>
      </div>

      {/* Map Viewport */}
      <div className={`relative w-full ${heightClass}`}>
        {apiKey ? (
          <div
            ref={sdkContainerRef}
            className={`h-full w-full ${sdkReady ? 'block' : 'hidden'}`}
          />
        ) : null}

        {!sdkReady && viewMode === 'google' ? (
          <iframe
            data-testid={`${testIdPrefix}-google-iframe`}
            title={
              isEs
                ? `Google Maps — ${formatGpsCoords(selectedCoords)}`
                : `Google Maps — ${formatGpsCoords(selectedCoords)}`
            }
            src={embedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full w-full border-0"
          />
        ) : null}

        {!sdkReady && viewMode === 'picker' ? (
          <svg
            data-testid={`${testIdPrefix}-picker-svg`}
            viewBox={`0 0 ${svgW} ${svgH}`}
            preserveAspectRatio="xMidYMid slice"
            role="img"
            aria-label={
              isEs
                ? 'Mapa de Occidente de El Salvador — toca para colocar tu pin GPS'
                : 'Western El Salvador corridor map — tap to drop your GPS pin'
            }
            onClick={handleSvgClick}
            className={`h-full w-full select-none ${onSelectCoords ? 'cursor-crosshair' : ''}`}
          >
            <defs>
              <linearGradient id={`${testIdPrefix}-land`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FDF1D6" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#E3F2EF" stopOpacity="0.55" />
              </linearGradient>
            </defs>
            <rect width={svgW} height={svgH} fill="#FCFAF6" />
            <rect width={svgW} height={svgH} fill={`url(#${testIdPrefix}-land)`} />

            {/* Pacific Coastline */}
            <path
              d="M 0 284 Q 170 324, 340 335 L 640 350 L 640 360 L 0 360 Z"
              fill="#CDEBE4"
            />
            <text x="24" y="346" fill="#0D6B64" fontSize="13" fontWeight="600">
              {isEs ? 'Océano Pacífico · Acajutla' : 'Pacific Coast · Acajutla'}
            </text>

            {/* CA-8 / Ruta de las Flores Highway Corridor */}
            <path
              d="M 135 320 L 295 236 L 325 156 L 245 140 L 104 128 L 108 90 L 366 42 L 558 36"
              fill="none"
              stroke="#D9962A"
              strokeOpacity="0.65"
              strokeWidth="3"
              strokeDasharray="6 5"
            />

            {/* Optional 5 km coverage rings */}
            {showRadiusRings
              ? markers.map((node) => {
                  const pt = projectWesternSv(node.coords, svgW, svgH);
                  const isMain = node.kind === 'flagship';
                  return (
                    <circle
                      key={`ring-${node.id}`}
                      cx={pt.x}
                      cy={pt.y}
                      r={42}
                      fill={isMain ? 'rgba(15, 118, 110, 0.10)' : 'rgba(217, 150, 42, 0.08)'}
                      stroke={isMain ? '#0F766E' : '#D9962A'}
                      strokeOpacity={isMain ? '0.55' : '0.35'}
                      strokeWidth={isMain ? '1.8' : '1.1'}
                      strokeDasharray="4 4"
                    />
                  );
                })
              : null}

            {/* Active fulfillment route line */}
            {originPt ? (
              <line
                x1={originPt.x}
                y1={originPt.y}
                x2={destPt.x}
                y2={destPt.y}
                stroke="#0F766E"
                strokeWidth="3"
                strokeLinecap="round"
              />
            ) : null}

            {/* Pharmacy markers or lightweight town reference labels */}
            {markers.length > 0 ? (
              markers.map((node) => {
                const pt = projectWesternSv(node.coords, svgW, svgH);
                const isMain = node.kind === 'flagship';
                const isWholesale = node.kind === 'wholesale';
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
                      fontSize="12"
                      fontWeight={isMain || isWholesale ? '700' : '600'}
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })
            ) : (
              <>
                <text x="530" y="54" textAnchor="middle" fill="#2A2420" fontSize="13" fontWeight="700">
                  Santa Ana
                </text>
                <text x="336" y="168" textAnchor="middle" fill="#0F766E" fontSize="14" fontWeight="700">
                  Salcoatitán
                </text>
                <text x="148" y="114" textAnchor="middle" fill="#2A2420" fontSize="13" fontWeight="600">
                  Ataco / Juayúa
                </text>
                <text x="308" y="256" textAnchor="middle" fill="#2A2420" fontSize="13" fontWeight="600">
                  Sonsonate
                </text>
              </>
            )}

            {/* Selected Patient GPS Pin */}
            <g>
              <circle cx={destPt.x} cy={destPt.y} r="14" fill="#B8492B" fillOpacity="0.24" />
              <circle
                cx={destPt.x}
                cy={destPt.y}
                r="6.5"
                fill="#B8492B"
                stroke="#FFFFFF"
                strokeWidth="2.2"
              />
            </g>
          </svg>
        ) : null}
      </div>

      {/* Coordinate & Hint Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--a-rule)] bg-[var(--a-well)] px-3 py-2 text-xs text-[var(--a-muted)]">
        <span>
          {footerHint ||
            (viewMode === 'google'
              ? isEs
                ? 'Vista real de calles y puntos de referencia en Google Maps'
                : 'Live Google Maps streets & landmarks around your pin'
              : isEs
                ? 'Toca cualquier punto del mapa para fijar tu pin exacto'
                : 'Tap anywhere on the map to drop your exact GPS pin')}
        </span>
        <span className="font-num font-semibold text-[var(--a-ink)]">
          GPS: {formatGpsCoords(selectedCoords, 4)}
        </span>
      </div>
    </div>
  );
}
