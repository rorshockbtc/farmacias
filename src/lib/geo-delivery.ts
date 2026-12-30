export interface Coordinates {
  lat: number;
  lng: number;
}

export interface PharmacyNode {
  id: string;
  name: string;
  nameEn: string;
  shortName: string;
  shortNameEn: string;
  town: string;
  subregion: 'ruta-flores' | 'sonsonate-costa' | 'ahuachapan-santa-ana';
  role: 'router-flagship' | 'partner-pharmacy' | 'partner-clinic' | 'specialty-distributor';
  monthlyPlatformFeeUsd: number;
  coords: Coordinates;
  hoursLabelEs: string;
  hoursLabelEn: string;
  inventoryMethod: 'photo-ims' | 'spreadsheet-sync' | 'hybrid';
}

export interface DeliveryDestination {
  id: string;
  name: string;
  nameEn: string;
  zoneType: 'town' | 'canton' | 'intermedia' | 'coastal' | 'city';
  coords: Coordinates;
  traditionalBusHoursRoundTrip: number;
}

export const BASE_DELIVERY_FEE_USD = 1.0;
export const EXTENDED_DELIVERY_FEE_USD = 2.0;
export const RADIUS_LIMIT_KM = 5.0;

export const SALCOATITAN_COORDS: Coordinates = {
  lat: 13.8333,
  lng: -89.7,
};

export const WESTERN_SV_BOUNDS = {
  minLat: 13.56,
  maxLat: 14.04,
  minLng: -89.91,
  maxLng: -89.51,
};

export function projectWesternSv(
  coords: Coordinates,
  width = 640,
  height = 420
): { x: number; y: number } {
  const x =
    ((coords.lng - WESTERN_SV_BOUNDS.minLng) /
      (WESTERN_SV_BOUNDS.maxLng - WESTERN_SV_BOUNDS.minLng)) *
    width;
  const y =
    ((WESTERN_SV_BOUNDS.maxLat - coords.lat) /
      (WESTERN_SV_BOUNDS.maxLat - WESTERN_SV_BOUNDS.minLat)) *
    height;
  return {
    x: Math.max(26, Math.min(width - 26, Math.round(x))),
    y: Math.max(26, Math.min(height - 26, Math.round(y))),
  };
}

export function unprojectWesternSv(
  x: number,
  y: number,
  width = 640,
  height = 420
): Coordinates {
  const lng =
    WESTERN_SV_BOUNDS.minLng +
    (x / width) * (WESTERN_SV_BOUNDS.maxLng - WESTERN_SV_BOUNDS.minLng);
  const lat =
    WESTERN_SV_BOUNDS.maxLat -
    (y / height) * (WESTERN_SV_BOUNDS.maxLat - WESTERN_SV_BOUNDS.minLat);
  return {
    lat: Math.round(lat * 10000) / 10000,
    lng: Math.round(lng * 10000) / 10000,
  };
}

export const PHARMACY_NETWORK: PharmacyNode[] = [
  {
    id: 'salcoatitan-main',
    name: 'Farmacia Las Flores — Sede Diego (Salcoatitán)',
    nameEn: 'Farmacias Las Flores — Diego’s Hub (Salcoatitán)',
    shortName: 'Salcoatitán (Diego)',
    shortNameEn: 'Salcoatitán (Diego)',
    town: 'Salcoatitán',
    subregion: 'ruta-flores',
    role: 'router-flagship',
    monthlyPlatformFeeUsd: 0,
    coords: { lat: 13.8333, lng: -89.7 },
    hoursLabelEs: '7:00 AM – 8:30 PM · Despacho 10:00 AM y 4:00 PM',
    hoursLabelEn: '7:00 AM – 8:30 PM · Dispatch 10:00 AM & 4:00 PM',
    inventoryMethod: 'hybrid',
  },
  {
    id: 'santa-catarina-botiquin',
    name: 'Farmacia y Clínica Santa Catarina Masahuat',
    nameEn: 'Santa Catarina Masahuat Pharmacy & Clinic',
    shortName: 'Santa Catarina',
    shortNameEn: 'Santa Catarina',
    town: 'Santa Catarina Masahuat',
    subregion: 'ruta-flores',
    role: 'partner-clinic',
    monthlyPlatformFeeUsd: 10,
    coords: { lat: 13.7945, lng: -89.7285 },
    hoursLabelEs: '7:30 AM – 7:00 PM · Foto-IMS móvil',
    hoursLabelEn: '7:30 AM – 7:00 PM · Mobile Photo-IMS',
    inventoryMethod: 'photo-ims',
  },
  {
    id: 'juayua-aliada',
    name: 'Farmacia Aliada Parque Juayúa',
    nameEn: 'Juayúa Plaza Partner Pharmacy',
    shortName: 'Juayúa',
    shortNameEn: 'Juayúa',
    town: 'Juayúa',
    subregion: 'ruta-flores',
    role: 'partner-pharmacy',
    monthlyPlatformFeeUsd: 10,
    coords: { lat: 13.8414, lng: -89.7456 },
    hoursLabelEs: '7:00 AM – 8:00 PM · Foto-IMS móvil',
    hoursLabelEn: '7:00 AM – 8:00 PM · Mobile Photo-IMS',
    inventoryMethod: 'photo-ims',
  },
  {
    id: 'nahuizalco-centro',
    name: 'Dispensario y Farmacia Nahuizalco',
    nameEn: 'Nahuizalco Dispensary & Pharmacy',
    shortName: 'Nahuizalco',
    shortNameEn: 'Nahuizalco',
    subregion: 'ruta-flores',
    town: 'Nahuizalco',
    role: 'partner-pharmacy',
    monthlyPlatformFeeUsd: 10,
    coords: { lat: 13.7775, lng: -89.7367 },
    hoursLabelEs: '7:00 AM – 8:00 PM · Excel + Foto-IMS',
    hoursLabelEn: '7:00 AM – 8:00 PM · Sheet + Photo-IMS',
    inventoryMethod: 'spreadsheet-sync',
  },
  {
    id: 'apaneca-altura',
    name: 'Botica de Altura Apaneca',
    nameEn: 'Apaneca Highland Pharmacy',
    shortName: 'Apaneca',
    shortNameEn: 'Apaneca',
    town: 'Apaneca',
    subregion: 'ruta-flores',
    role: 'partner-pharmacy',
    monthlyPlatformFeeUsd: 10,
    coords: { lat: 13.8589, lng: -89.8031 },
    hoursLabelEs: '8:00 AM – 7:00 PM · Foto-IMS móvil',
    hoursLabelEn: '8:00 AM – 7:00 PM · Mobile Photo-IMS',
    inventoryMethod: 'photo-ims',
  },
  {
    id: 'ataco-concepcion',
    name: 'Farmacia Concepción de Ataco',
    nameEn: 'Concepción de Ataco Pharmacy',
    shortName: 'Ataco',
    shortNameEn: 'Ataco',
    town: 'Concepción de Ataco',
    subregion: 'ruta-flores',
    role: 'partner-pharmacy',
    monthlyPlatformFeeUsd: 10,
    coords: { lat: 13.8703, lng: -89.8486 },
    hoursLabelEs: '8:00 AM – 8:00 PM · Atención locales y turistas',
    hoursLabelEn: '8:00 AM – 8:00 PM · Locals & travelers',
    inventoryMethod: 'photo-ims',
  },
  {
    id: 'sonsonate-centro',
    name: 'Clínica y Mayorista Sonsonate',
    nameEn: 'Sonsonate Clinic & Wholesale Hub',
    shortName: 'Sonsonate',
    shortNameEn: 'Sonsonate',
    town: 'Sonsonate',
    subregion: 'sonsonate-costa',
    role: 'specialty-distributor',
    monthlyPlatformFeeUsd: 100,
    coords: { lat: 13.7189, lng: -89.7242 },
    hoursLabelEs: '6:30 AM – 9:00 PM · Relevo especialidades',
    hoursLabelEn: '6:30 AM – 9:00 PM · Specialty relay',
    inventoryMethod: 'hybrid',
  },
  {
    id: 'acajutla-costa',
    name: 'Farmacia Costa Acajutla',
    nameEn: 'Acajutla Coastal Pharmacy',
    shortName: 'Acajutla',
    shortNameEn: 'Acajutla',
    town: 'Acajutla',
    subregion: 'sonsonate-costa',
    role: 'partner-pharmacy',
    monthlyPlatformFeeUsd: 10,
    coords: { lat: 13.5928, lng: -89.8275 },
    hoursLabelEs: '7:00 AM – 8:00 PM · Zona costera occidental',
    hoursLabelEn: '7:00 AM – 8:00 PM · Western coastal strip',
    inventoryMethod: 'photo-ims',
  },
  {
    id: 'ahuachapan-centro',
    name: 'Farmacia Regional Ahuachapán',
    nameEn: 'Ahuachapán Regional Pharmacy',
    shortName: 'Ahuachapán',
    shortNameEn: 'Ahuachapán',
    town: 'Ahuachapán',
    subregion: 'ahuachapan-santa-ana',
    role: 'partner-clinic',
    monthlyPlatformFeeUsd: 10,
    coords: { lat: 13.9214, lng: -89.845 },
    hoursLabelEs: '7:00 AM – 8:30 PM · Corredor occidental',
    hoursLabelEn: '7:00 AM – 8:30 PM · Western corridor',
    inventoryMethod: 'photo-ims',
  },
  {
    id: 'santa-ana-norte',
    name: 'Distribuidora Especialidades Santa Ana',
    nameEn: 'Santa Ana Specialty Distributor Hub',
    shortName: 'Santa Ana',
    shortNameEn: 'Santa Ana',
    town: 'Santa Ana',
    subregion: 'ahuachapan-santa-ana',
    role: 'specialty-distributor',
    monthlyPlatformFeeUsd: 100,
    coords: { lat: 13.9942, lng: -89.5597 },
    hoursLabelEs: '7:00 AM – 9:00 PM · Encargos $40–$50 bajo pedido',
    hoursLabelEn: '7:00 AM – 9:00 PM · On-demand $40–$50 specialty hub',
    inventoryMethod: 'hybrid',
  },
];

export const DELIVERY_DESTINATIONS: DeliveryDestination[] = [
  {
    id: 'salcoatitan-centro',
    name: 'Salcoatitán Centro (Sonsonate Norte)',
    nameEn: 'Salcoatitán Center (Sonsonate Norte)',
    zoneType: 'town',
    coords: { lat: 13.8342, lng: -89.7012 },
    traditionalBusHoursRoundTrip: 2.5,
  },
  {
    id: 'canton-el-puente',
    name: 'Cantón El Puente (Zona Intermedia)',
    nameEn: 'Cantón El Puente (Intermediate Zone)',
    zoneType: 'canton',
    coords: { lat: 13.8188, lng: -89.7115 },
    traditionalBusHoursRoundTrip: 3.5,
  },
  {
    id: 'santa-catarina-masahuat',
    name: 'Santa Catarina Masahuat',
    nameEn: 'Santa Catarina Masahuat',
    zoneType: 'town',
    coords: { lat: 13.798, lng: -89.723 },
    traditionalBusHoursRoundTrip: 4.0,
  },
  {
    id: 'juayua-centro',
    name: 'Juayúa Centro',
    nameEn: 'Juayúa Town Center',
    zoneType: 'town',
    coords: { lat: 13.8414, lng: -89.742 },
    traditionalBusHoursRoundTrip: 3.0,
  },
  {
    id: 'nahuizalco-pueblo',
    name: 'Nahuizalco',
    nameEn: 'Nahuizalco',
    zoneType: 'town',
    coords: { lat: 13.7775, lng: -89.7367 },
    traditionalBusHoursRoundTrip: 3.0,
  },
  {
    id: 'canton-el-majahual',
    name: 'Cantón El Majahual (Zona Cafetalera >5km)',
    nameEn: 'Cantón El Majahual (Coffee Highlands >5km)',
    zoneType: 'canton',
    coords: { lat: 13.802, lng: -89.759 },
    traditionalBusHoursRoundTrip: 4.5,
  },
  {
    id: 'apaneca-pueblo',
    name: 'Apaneca',
    nameEn: 'Apaneca',
    zoneType: 'town',
    coords: { lat: 13.8589, lng: -89.8031 },
    traditionalBusHoursRoundTrip: 4.0,
  },
  {
    id: 'ataco-pueblo',
    name: 'Concepción de Ataco',
    nameEn: 'Concepción de Ataco',
    zoneType: 'town',
    coords: { lat: 13.8703, lng: -89.8486 },
    traditionalBusHoursRoundTrip: 4.5,
  },
  {
    id: 'sonsonate-ciudad',
    name: 'Sonsonate Centro',
    nameEn: 'Sonsonate Center',
    zoneType: 'city',
    coords: { lat: 13.7189, lng: -89.7242 },
    traditionalBusHoursRoundTrip: 2.0,
  },
  {
    id: 'acajutla-playa',
    name: 'Acajutla y Costa Occidental',
    nameEn: 'Acajutla & Western Coast',
    zoneType: 'coastal',
    coords: { lat: 13.5928, lng: -89.8275 },
    traditionalBusHoursRoundTrip: 4.0,
  },
  {
    id: 'ahuachapan-ciudad',
    name: 'Ahuachapán',
    nameEn: 'Ahuachapán',
    zoneType: 'city',
    coords: { lat: 13.9214, lng: -89.845 },
    traditionalBusHoursRoundTrip: 3.5,
  },
  {
    id: 'chalchuapa-corredor',
    name: 'Chalchuapa (Corredor Ahuachapán–Santa Ana)',
    nameEn: 'Chalchuapa (Ahuachapán–Santa Ana Corridor)',
    zoneType: 'town',
    coords: { lat: 13.9867, lng: -89.6811 },
    traditionalBusHoursRoundTrip: 3.0,
  },
  {
    id: 'santa-ana-ciudad',
    name: 'Santa Ana',
    nameEn: 'Santa Ana',
    zoneType: 'city',
    coords: { lat: 13.9942, lng: -89.5597 },
    traditionalBusHoursRoundTrip: 2.0,
  },
];

export function getPharmacyName(node: PharmacyNode, lang: 'en' | 'es'): string {
  return lang === 'es' ? node.name : node.nameEn;
}

export function getPharmacyShortName(node: PharmacyNode, lang: 'en' | 'es'): string {
  return lang === 'es' ? node.shortName : node.shortNameEn;
}

export function getDestName(dest: DeliveryDestination, lang: 'en' | 'es'): string {
  return lang === 'es' ? dest.name : dest.nameEn;
}

export function haversineKm(a: Coordinates, b: Coordinates): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  const km = 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  return Math.round(km * 10) / 10;
}

export function computeDeliveryFeeUsd(distanceKm: number): number {
  return distanceKm <= RADIUS_LIMIT_KM
    ? BASE_DELIVERY_FEE_USD
    : EXTENDED_DELIVERY_FEE_USD;
}

export interface DeliveryQuote {
  originPharmacy: PharmacyNode;
  distanceKm: number;
  feeUsd: number;
  withinStandardRadius: boolean;
  estimatedDispatchWindowEs: string;
  estimatedDispatchWindowEn: string;
  googleMapsUrl: string;
}

export interface EstimatedDeliveryWindow {
  waveLabelEs: string;
  waveLabelEn: string;
  shortEs: string;
  shortEn: string;
  fullEs: string;
  fullEn: string;
  afterHours: boolean;
}

function format12h(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const m = normalized % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

/**
 * Computes a realistic clock-aware El Salvador (UTC-6) estimated moto arrival window
 * based on distance from the nearest stocked pharmacy and our 10:00 AM / 4:00 PM waves.
 */
export function computeEstimatedDelivery(
  distanceKm: number,
  now: Date = new Date()
): EstimatedDeliveryWindow {
  // El Salvador does not observe DST; always UTC-6
  const svHour = (now.getUTCHours() + 18) % 24;
  const svMinute = now.getUTCMinutes();
  const svTotalMin = svHour * 60 + svMinute;

  const rideMin = Math.max(15, Math.min(75, Math.round(14 + distanceKm * 3.2)));
  const windowSpread = 20;

  // Before 9:45 AM -> 10:00 AM wave today
  if (svTotalMin < 9 * 60 + 45) {
    const startMin = 10 * 60 + rideMin;
    const endMin = startMin + windowSpread;
    const mid = format12h(startMin + 10);
    const range = `${format12h(startMin)}–${format12h(endMin)}`;
    return {
      waveLabelEs: 'Salida 10:00 AM hoy',
      waveLabelEn: '10:00 AM moto wave',
      shortEs: `Hoy ~${mid}`,
      shortEn: `Today ~${mid}`,
      fullEs: `Hoy ${range} (moto 10:00 AM)`,
      fullEn: `Today ${range} (10:00 AM moto run)`,
      afterHours: false,
    };
  }

  // 9:45 AM to 3:45 PM -> 4:00 PM wave today
  if (svTotalMin < 15 * 60 + 45) {
    const startMin = 16 * 60 + rideMin;
    const endMin = startMin + windowSpread;
    const mid = format12h(startMin + 10);
    const range = `${format12h(startMin)}–${format12h(endMin)}`;
    return {
      waveLabelEs: 'Salida 4:00 PM hoy',
      waveLabelEn: '4:00 PM moto wave',
      shortEs: `Hoy ~${mid}`,
      shortEn: `Today ~${mid}`,
      fullEs: `Hoy ${range} (moto 4:00 PM)`,
      fullEn: `Today ${range} (4:00 PM moto run)`,
      afterHours: false,
    };
  }

  // After 3:45 PM -> Tomorrow 10:00 AM wave (plus urgent WhatsApp option)
  const startMin = 10 * 60 + rideMin;
  const endMin = startMin + windowSpread;
  const mid = format12h(startMin + 10);
  const range = `${format12h(startMin)}–${format12h(endMin)}`;
  return {
    waveLabelEs: 'Mañana 10:00 AM (o urgente por WhatsApp)',
    waveLabelEn: 'Tomorrow 10:00 AM (or urgent via WhatsApp)',
    shortEs: `Mañana ~${mid}`,
    shortEn: `Tomorrow ~${mid}`,
    fullEs: `Mañana ${range} (¿urgente esta noche? Escríbele a Diego por WhatsApp)`,
    fullEn: `Tomorrow ${range} (need it tonight? Message Diego on WhatsApp)`,
    afterHours: true,
  };
}

export function routeOrderToNearestHub(
  destinationCoords: Coordinates,
  eligiblePharmacyIds?: string[],
  routingMode: 'salcoatitan-flagship' | 'nearest-network-node' = 'salcoatitan-flagship'
): DeliveryQuote {
  const pool =
    routingMode === 'salcoatitan-flagship'
      ? [PHARMACY_NETWORK[0]]
      : PHARMACY_NETWORK.filter(
          (p) =>
            !eligiblePharmacyIds ||
            eligiblePharmacyIds.length === 0 ||
            eligiblePharmacyIds.includes(p.id)
        );

  const candidates = pool.length > 0 ? pool : [PHARMACY_NETWORK[0]];
  let best = candidates[0];
  let bestKm = haversineKm(best.coords, destinationCoords);

  for (let i = 1; i < candidates.length; i++) {
    const km = haversineKm(candidates[i].coords, destinationCoords);
    if (km < bestKm) {
      best = candidates[i];
      bestKm = km;
    }
  }

  const withinStandardRadius = bestKm <= RADIUS_LIMIT_KM;
  const feeUsd = computeDeliveryFeeUsd(bestKm);

  return {
    originPharmacy: best,
    distanceKm: bestKm,
    feeUsd,
    withinStandardRadius,
    estimatedDispatchWindowEs: withinStandardRadius
      ? 'Ruta moto local · 10:00 AM o 4:00 PM hoy ($1.00)'
      : 'Ruta inter-municipal occidental · 4:00 PM hoy ($2.00)',
    estimatedDispatchWindowEn: withinStandardRadius
      ? 'Local moto dispatch · 10:00 AM or 4:00 PM today ($1.00)'
      : 'Extended western corridor dispatch · 4:00 PM today ($2.00)',
    googleMapsUrl: `https://www.google.com/maps/dir/?api=1&origin=${best.coords.lat},${best.coords.lng}&destination=${destinationCoords.lat},${destinationCoords.lng}`,
  };
}
