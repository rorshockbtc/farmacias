export interface Coordinates {
  lat: number;
  lng: number;
}

export interface PharmacyNode {
  id: string;
  name: string;
  shortName: string;
  town: string;
  role: 'router-flagship' | 'partner-pharmacy' | 'partner-clinic';
  monthlyPlatformFeeUsd: number;
  coords: Coordinates;
  whatsappPhone: string;
  hoursLabelEs: string;
  hoursLabelEn: string;
  inventoryMethod: 'photo-ims' | 'spreadsheet-sync' | 'hybrid';
}

export interface DeliveryDestination {
  id: string;
  name: string;
  zoneType: 'town' | 'canton' | 'intermedia';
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

export const PHARMACY_NETWORK: PharmacyNode[] = [
  {
    id: 'salcoatitan-main',
    name: 'Farmacia Las Flores — Sede Diego (Salcoatitán)',
    shortName: 'Salcoatitán (Sede Diego)',
    town: 'Salcoatitán',
    role: 'router-flagship',
    monthlyPlatformFeeUsd: 0,
    coords: { lat: 13.8333, lng: -89.7 },
    whatsappPhone: '50370001234',
    hoursLabelEs: '7:00 AM – 8:30 PM · Despacho 10:00 AM y 4:00 PM',
    hoursLabelEn: '7:00 AM – 8:30 PM · Dispatch 10:00 AM & 4:00 PM',
    inventoryMethod: 'hybrid',
  },
  {
    id: 'santa-catarina-botiquin',
    name: 'Farmacia y Clínica Santa Catarina Masahuat',
    shortName: 'Santa Catarina Masahuat',
    town: 'Santa Catarina Masahuat',
    role: 'partner-clinic',
    monthlyPlatformFeeUsd: 10,
    coords: { lat: 13.7945, lng: -89.7285 },
    whatsappPhone: '50370001235',
    hoursLabelEs: '7:30 AM – 7:00 PM · Foto-IMS móvil',
    hoursLabelEn: '7:30 AM – 7:00 PM · Mobile Photo-IMS',
    inventoryMethod: 'photo-ims',
  },
  {
    id: 'juayua-aliada',
    name: 'Farmacia Aliada Parque Juayúa',
    shortName: 'Juayúa Centro',
    town: 'Juayúa',
    role: 'partner-pharmacy',
    monthlyPlatformFeeUsd: 10,
    coords: { lat: 13.8414, lng: -89.7456 },
    whatsappPhone: '50370001236',
    hoursLabelEs: '7:00 AM – 8:00 PM · Foto-IMS móvil',
    hoursLabelEn: '7:00 AM – 8:00 PM · Mobile Photo-IMS',
    inventoryMethod: 'photo-ims',
  },
  {
    id: 'nahuizalco-centro',
    name: 'Dispensario y Farmacia Nahuizalco',
    shortName: 'Nahuizalco',
    town: 'Nahuizalco',
    role: 'partner-pharmacy',
    monthlyPlatformFeeUsd: 10,
    coords: { lat: 13.7775, lng: -89.7367 },
    whatsappPhone: '50370001237',
    hoursLabelEs: '7:00 AM – 8:00 PM · Excel + Foto-IMS',
    hoursLabelEn: '7:00 AM – 8:00 PM · Sheet + Photo-IMS',
    inventoryMethod: 'spreadsheet-sync',
  },
  {
    id: 'apaneca-altura',
    name: 'Botica de Altura Apaneca',
    shortName: 'Apaneca',
    town: 'Apaneca',
    role: 'partner-pharmacy',
    monthlyPlatformFeeUsd: 10,
    coords: { lat: 13.8589, lng: -89.8031 },
    whatsappPhone: '50370001238',
    hoursLabelEs: '8:00 AM – 7:00 PM · Foto-IMS móvil',
    hoursLabelEn: '8:00 AM – 7:00 PM · Mobile Photo-IMS',
    inventoryMethod: 'photo-ims',
  },
];

export const DELIVERY_DESTINATIONS: DeliveryDestination[] = [
  {
    id: 'salcoatitan-centro',
    name: 'Salcoatitán Centro',
    zoneType: 'town',
    coords: { lat: 13.8342, lng: -89.7012 },
    traditionalBusHoursRoundTrip: 2.5,
  },
  {
    id: 'canton-el-puente',
    name: 'Cantón El Puente (Zona Intermedia)',
    zoneType: 'canton',
    coords: { lat: 13.8188, lng: -89.7115 },
    traditionalBusHoursRoundTrip: 3.5,
  },
  {
    id: 'caserio-san-juan',
    name: 'Caserío San Juan (Ruta a Santa Catarina)',
    zoneType: 'intermedia',
    coords: { lat: 13.809, lng: -89.718 },
    traditionalBusHoursRoundTrip: 3.5,
  },
  {
    id: 'santa-catarina-masahuat',
    name: 'Santa Catarina Masahuat',
    zoneType: 'town',
    coords: { lat: 13.798, lng: -89.723 },
    traditionalBusHoursRoundTrip: 4.0,
  },
  {
    id: 'juayua-centro',
    name: 'Juayúa Centro',
    zoneType: 'town',
    coords: { lat: 13.8414, lng: -89.742 },
    traditionalBusHoursRoundTrip: 3.0,
  },
  {
    id: 'nahuizalco-pueblo',
    name: 'Nahuizalco',
    zoneType: 'town',
    coords: { lat: 13.7775, lng: -89.7367 },
    traditionalBusHoursRoundTrip: 3.0,
  },
  {
    id: 'canton-el-majahual',
    name: 'Cantón El Majahual (Zona Cafetalera >5km)',
    zoneType: 'canton',
    coords: { lat: 13.802, lng: -89.759 },
    traditionalBusHoursRoundTrip: 4.5,
  },
  {
    id: 'apaneca-pueblo',
    name: 'Apaneca',
    zoneType: 'town',
    coords: { lat: 13.8589, lng: -89.8031 },
    traditionalBusHoursRoundTrip: 4.0,
  },
  {
    id: 'ataco-pueblo',
    name: 'Concepción de Ataco',
    zoneType: 'town',
    coords: { lat: 13.8703, lng: -89.8486 },
    traditionalBusHoursRoundTrip: 4.5,
  },
];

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

export function routeOrderToNearestHub(
  destinationCoords: Coordinates,
  eligiblePharmacyIds?: string[],
  routingMode: 'salcoatitan-flagship' | 'nearest-network-node' = 'salcoatitan-flagship'
): DeliveryQuote {
  const pool =
    routingMode === 'salcoatitan-flagship'
      ? [PHARMACY_NETWORK[0]]
      : PHARMACY_NETWORK.filter(
          (p) => !eligiblePharmacyIds || eligiblePharmacyIds.length === 0 || eligiblePharmacyIds.includes(p.id)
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
      : 'Ruta inter-municipal extendida · 4:00 PM hoy ($2.00)',
    estimatedDispatchWindowEn: withinStandardRadius
      ? 'Local moto dispatch · 10:00 AM or 4:00 PM today ($1.00)'
      : 'Extended rural corridor dispatch · 4:00 PM today ($2.00)',
    googleMapsUrl: `https://www.google.com/maps/dir/?api=1&origin=${best.coords.lat},${best.coords.lng}&destination=${destinationCoords.lat},${destinationCoords.lng}`,
  };
}
