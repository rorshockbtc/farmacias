import type { Coordinates } from './geo-delivery.ts';

/**
 * Single source of truth for Google Maps URLs v1, Embed API URLs, coordinate
 * validation, and optional Google Maps JavaScript SDK v3 loading.
 *
 * - Works out-of-the-box with zero API key using official Google Maps URLs v1
 *   and live Google Maps iframe embeds (`output=embed`).
 * - Automatically upgrades to the official Google Maps Embed API v1 and
 *   interactive Google Maps JS SDK v3 when `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`
 *   is configured in `.env.local` or Vercel environment variables.
 */

export const EL_SALVADOR_BOUNDS = {
  minLat: 13.0,
  maxLat: 14.5,
  minLng: -90.2,
  maxLng: -87.6,
} as const;

export function isValidElSalvadorCoords(coords: Coordinates): boolean {
  return (
    Number.isFinite(coords.lat) &&
    Number.isFinite(coords.lng) &&
    coords.lat >= EL_SALVADOR_BOUNDS.minLat &&
    coords.lat <= EL_SALVADOR_BOUNDS.maxLat &&
    coords.lng >= EL_SALVADOR_BOUNDS.minLng &&
    coords.lng <= EL_SALVADOR_BOUNDS.maxLng
  );
}

export function formatGpsCoords(coords: Coordinates, precision = 4): string {
  return `${coords.lat.toFixed(precision)}, ${coords.lng.toFixed(precision)}`;
}

/**
 * Official Google Maps URLs v1 universal cross-platform pin URL.
 * Opens natively in the Google Maps iOS / Android app on smartphones.
 */
export function buildGoogleMapsPinUrl(coords: Coordinates): string {
  return `https://www.google.com/maps/search/?api=1&query=${coords.lat.toFixed(5)},${coords.lng.toFixed(5)}`;
}

/**
 * Official Google Maps URLs v1 universal turn-by-turn directions URL.
 */
export function buildGoogleMapsDirectionsUrl(
  origin: Coordinates,
  destination: Coordinates,
  travelMode: 'driving' | 'two-wheeler' = 'driving'
): string {
  return `https://www.google.com/maps/dir/?api=1&origin=${origin.lat.toFixed(5)},${origin.lng.toFixed(5)}&destination=${destination.lat.toFixed(5)},${destination.lng.toFixed(5)}&travelmode=${travelMode}`;
}

export function getConfiguredGoogleMapsKey(): string {
  return (process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '').trim();
}

export function getConfiguredGoogleMapsMapId(): string {
  return (process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || '').trim();
}

/**
 * Builds an embeddable Google Maps iframe URL centered on `coords`.
 * Uses official Google Maps Embed API v1 when an API key is provided,
 * and falls back cleanly to standard Google Maps embed (`output=embed`).
 */
export function buildGoogleMapsEmbedUrl(params: {
  coords: Coordinates;
  zoom?: number;
  lang?: 'en' | 'es';
  apiKey?: string;
}): string {
  const zoom = Math.max(8, Math.min(18, Math.round(params.zoom ?? 14)));
  const lang = params.lang === 'es' ? 'es' : 'en';
  const key = (params.apiKey ?? getConfiguredGoogleMapsKey()).trim();
  const q = `${params.coords.lat.toFixed(5)},${params.coords.lng.toFixed(5)}`;

  if (key) {
    return `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(key)}&q=${encodeURIComponent(q)}&zoom=${zoom}&language=${lang}`;
  }

  return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&ll=${encodeURIComponent(q)}&z=${zoom}&hl=${lang}&output=embed`;
}

// Browser-only singleton loader for Google Maps JavaScript API v3
let sdkPromise: Promise<GoogleMapsNamespace | null> | null = null;

export interface GoogleMapsLatLngLike {
  lat(): number;
  lng(): number;
}

export interface GoogleMapsNamespace {
  Map: new (
    el: HTMLElement,
    opts: Record<string, unknown>
  ) => {
    setCenter: (pos: { lat: number; lng: number }) => void;
    addListener: (event: string, cb: (ev: { latLng?: GoogleMapsLatLngLike }) => void) => {
      remove: () => void;
    };
  };
  Marker: new (opts: Record<string, unknown>) => {
    setMap: (map: unknown | null) => void;
    setPosition: (pos: { lat: number; lng: number }) => void;
    addListener: (event: string, cb: (ev: { latLng?: GoogleMapsLatLngLike }) => void) => {
      remove: () => void;
    };
  };
  Polyline: new (opts: Record<string, unknown>) => {
    setMap: (map: unknown | null) => void;
    setPath: (path: { lat: number; lng: number }[]) => void;
  };
  SymbolPath?: { CIRCLE: number };
}

declare global {
  interface Window {
    google?: { maps?: GoogleMapsNamespace };
  }
}

export function loadGoogleMapsJsSdk(apiKey: string): Promise<GoogleMapsNamespace | null> {
  if (typeof window === 'undefined' || !apiKey.trim()) {
    return Promise.resolve(null);
  }
  if (window.google?.maps?.Map) {
    return Promise.resolve(window.google.maps);
  }
  if (sdkPromise) {
    return sdkPromise;
  }

  sdkPromise = new Promise((resolve) => {
    const scriptId = 'flf-google-maps-js-sdk';
    const existing = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', () => resolve(window.google?.maps || null), { once: true });
      existing.addEventListener('error', () => resolve(null), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = scriptId;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey.trim())}&v=weekly`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.google?.maps || null);
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });

  return sdkPromise;
}
