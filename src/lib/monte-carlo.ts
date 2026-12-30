import {
  BASE_DELIVERY_FEE_USD,
  DELIVERY_DESTINATIONS,
  EXTENDED_DELIVERY_FEE_USD,
  routeOrderToNearestHub,
  type Coordinates,
} from './geo-delivery.ts';

export interface MonteCarloInputs {
  partnerPharmaciesCount: number; // paying $10/mo platform fee
  meanDailyOrders: number;
  avgBasketUsd: number;
  within5kmShare: number; // 0..1
  diegoDirectShare: number; // 0..1 share fulfilled from Diego's shelf vs routed to partners
  trials?: number;
  seed?: number;
}

export interface HistogramBucket {
  rangeLabel: string;
  minUsd: number;
  maxUsd: number;
  count: number;
  pct: number;
}

export interface MonteCarloResult {
  trials: number;
  p10MonthlyEarningsUsd: number;
  p50MonthlyEarningsUsd: number;
  p90MonthlyEarningsUsd: number;
  expectedMonthlyOrders: number;
  expectedSaasRevenueUsd: number;
  expectedRouterFeeUsd: number;
  expectedDiegoDirectMarginUsd: number;
  expectedCourierPoolUsd: number;
  inventoryCapitalAvoidedUsd: number;
  patientBusHoursSavedMonthly: number;
  histogram: HistogramBucket[];
}

export interface SimulatedGpsOrder {
  id: string;
  timeLabel: string;
  patientZone: string;
  patientZoneEs: string;
  patientZoneEn: string;
  patientCoords: Coordinates;
  itemNameEs: string;
  itemNameEn: string;
  fulfillmentPharmacyId: string;
  fulfillmentPharmacyName: string;
  originCoords: Coordinates;
  distanceKm: number;
  deliveryFeeUsd: number;
  basketUsd: number;
  routedToPartner: boolean;
  isSpecialOrder?: boolean;
}

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return function () {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function normalSample(rand: () => number, mean: number, stdDev: number): number {
  const u1 = Math.max(1e-7, rand());
  const u2 = rand();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return mean + z * stdDev;
}

export function runMonteCarloSimulation(inputs: MonteCarloInputs): MonteCarloResult {
  const trials = Math.max(100, Math.min(3000, inputs.trials ?? 1000));
  const rand = mulberry32(inputs.seed ?? 20261229);

  const monthlyPlatformSaas = inputs.partnerPharmaciesCount * 10; // $10/mo per partner pharmacy
  const directRetailMarginRate = 0.32;
  const routerFeePerPartnerOrder = 1.0; // Base-10 $1 routing fee

  const monthlyEarnings: number[] = [];
  let sumOrders = 0;
  let sumRouterFees = 0;
  let sumDirectMargin = 0;
  let sumCourierPool = 0;

  for (let t = 0; t < trials; t++) {
    const regimeMultiplier = Math.max(0.65, normalSample(rand, 1.0, 0.16));
    let monthOrders = 0;
    let monthDirectMargin = 0;
    let monthRouterFees = 0;
    let monthCourierPool = 0;

    for (let day = 0; day < 30; day++) {
      const dailyMean = inputs.meanDailyOrders * regimeMultiplier;
      const dailyStd = Math.sqrt(Math.max(1, dailyMean)) * 1.15;
      const ordersToday = Math.max(0, Math.round(normalSample(rand, dailyMean, dailyStd)));
      monthOrders += ordersToday;

      const basketFactor = Math.max(0.7, normalSample(rand, 1.0, 0.14));
      const directOrders = Math.round(ordersToday * inputs.diegoDirectShare);
      const partnerRoutedOrders = ordersToday - directOrders;

      monthDirectMargin += directOrders * inputs.avgBasketUsd * basketFactor * directRetailMarginRate;
      monthRouterFees += partnerRoutedOrders * routerFeePerPartnerOrder;

      const localOrders = Math.round(ordersToday * inputs.within5kmShare);
      const extendedOrders = ordersToday - localOrders;
      monthCourierPool +=
        localOrders * BASE_DELIVERY_FEE_USD + extendedOrders * EXTENDED_DELIVERY_FEE_USD;
    }

    const totalDiegoEarnings =
      monthlyPlatformSaas + monthDirectMargin + monthRouterFees + monthCourierPool * 0.2;

    monthlyEarnings.push(totalDiegoEarnings);
    sumOrders += monthOrders;
    sumRouterFees += monthRouterFees;
    sumDirectMargin += monthDirectMargin;
    sumCourierPool += monthCourierPool;
  }

  monthlyEarnings.sort((a, b) => a - b);
  const percentile = (p: number) =>
    Math.round(monthlyEarnings[Math.min(trials - 1, Math.floor(trials * p))]);

  const minVal = monthlyEarnings[0];
  const maxVal = monthlyEarnings[trials - 1];
  const bucketCount = 12;
  const span = Math.max(10, maxVal - minVal);
  const step = span / bucketCount;

  const histogram: HistogramBucket[] = Array.from({ length: bucketCount }, (_, i) => {
    const lo = minVal + i * step;
    const hi = i === bucketCount - 1 ? maxVal + 1 : lo + step;
    const count = monthlyEarnings.filter((v) => v >= lo && v < hi).length;
    return {
      rangeLabel: `$${Math.round(lo)}`,
      minUsd: Math.round(lo),
      maxUsd: Math.round(hi),
      count,
      pct: Math.round((count / trials) * 1000) / 10,
    };
  });

  const expectedMonthlyOrders = Math.round(sumOrders / trials);

  return {
    trials,
    p10MonthlyEarningsUsd: percentile(0.1),
    p50MonthlyEarningsUsd: percentile(0.5),
    p90MonthlyEarningsUsd: percentile(0.9),
    expectedMonthlyOrders,
    expectedSaasRevenueUsd: monthlyPlatformSaas,
    expectedRouterFeeUsd: Math.round(sumRouterFees / trials),
    expectedDiegoDirectMarginUsd: Math.round(sumDirectMargin / trials),
    expectedCourierPoolUsd: Math.round(sumCourierPool / trials),
    inventoryCapitalAvoidedUsd: inputs.partnerPharmaciesCount * 1200,
    patientBusHoursSavedMonthly: Math.round(expectedMonthlyOrders * 3.5),
    histogram,
  };
}

const SAMPLE_LIVE_SCENARIOS = [
  {
    itemNameEs: 'Hidroxizina 25 mg (Atarax · Blíster ×10) — Ansiedad aguda',
    itemNameEn: 'Hydroxyzine 25 mg [Atarax / Vistaril] (10-Blister) — Acute anxiety',
    basketUsd: 3.0,
    eligiblePharmacies: ['salcoatitan-main', 'juayua-aliada'],
    destId: 'santa-catarina-masahuat',
    isSpecialOrder: false,
  },
  {
    itemNameEs: 'Encargo Especial: Escitalopram 10 mg ($44) — Turista en Ataco',
    itemNameEn: 'Special Order: Escitalopram 10 mg [Lexapro] ($44) — Traveler in Ataco',
    basketUsd: 44.0,
    eligiblePharmacies: ['santa-ana-norte', 'sonsonate-centro'],
    destId: 'ataco-pueblo',
    isSpecialOrder: true,
  },
  {
    itemNameEs: 'Suero Oral OMS + Subsalicilato de Bismuto — Fiebre y diarrea',
    itemNameEn: 'Oral Rehydration [Pedialyte] + Bismuth [Pepto-Bismol] — Fever & diarrhea',
    basketUsd: 6.75,
    eligiblePharmacies: ['salcoatitan-main', 'santa-catarina-botiquin'],
    destId: 'canton-el-puente',
    isSpecialOrder: false,
  },
  {
    itemNameEs: 'Colecalciferol 5,000 UI (Vitamina D3) + Bisglicinato de Magnesio',
    itemNameEn: 'Cholecalciferol 5,000 IU [Vitamin D3] + Magnesium Glycinate 400 mg',
    basketUsd: 16.5,
    eligiblePharmacies: ['salcoatitan-main', 'sonsonate-centro'],
    destId: 'acajutla-playa',
    isSpecialOrder: false,
  },
  {
    itemNameEs: 'Encargo Especial: Inhalador Budesonida ($46) — Sin riesgo local',
    itemNameEn: 'Special Order: Budesonide Inhaler [Symbicort] ($46) — Zero carry risk',
    basketUsd: 46.0,
    eligiblePharmacies: ['santa-ana-norte'],
    destId: 'ahuachapan-ciudad',
    isSpecialOrder: true,
  },
  {
    itemNameEs: 'Melatonina 5 mg (Frasco ×60) + Crema Antihemorroidal',
    itemNameEn: 'Melatonin 5 mg (Bottle ×60) + Lidocaine/Hydrocortisone Cream [Preparation H]',
    basketUsd: 16.5,
    eligiblePharmacies: ['apaneca-altura', 'juayua-aliada'],
    destId: 'chalchuapa-corredor',
    isSpecialOrder: false,
  },
];

export function simulateLiveGpsOrders(count = 6): SimulatedGpsOrder[] {
  const times = ['08:40', '09:35', '11:15', '14:05', '15:20', '19:45'];
  return Array.from({ length: Math.min(count, SAMPLE_LIVE_SCENARIOS.length) }, (_, i) => {
    const sc = SAMPLE_LIVE_SCENARIOS[i];
    const dest =
      DELIVERY_DESTINATIONS.find((d) => d.id === sc.destId) || DELIVERY_DESTINATIONS[0];
    const quote = routeOrderToNearestHub(dest.coords, sc.eligiblePharmacies, 'nearest-network-node');

    return {
      id: `sim-ord-${i + 1}`,
      timeLabel: times[i] || '16:00',
      patientZone: dest.name,
      patientZoneEs: dest.name,
      patientZoneEn: dest.nameEn,
      patientCoords: dest.coords,
      itemNameEs: sc.itemNameEs,
      itemNameEn: sc.itemNameEn,
      fulfillmentPharmacyId: quote.originPharmacy.id,
      fulfillmentPharmacyName: quote.originPharmacy.shortName,
      originCoords: quote.originPharmacy.coords,
      distanceKm: quote.distanceKm,
      deliveryFeeUsd: quote.feeUsd,
      basketUsd: sc.basketUsd,
      routedToPartner: quote.originPharmacy.id !== 'salcoatitan-main',
      isSpecialOrder: sc.isSpecialOrder,
    };
  });
}
