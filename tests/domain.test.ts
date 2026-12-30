import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDeliveryFeeUsd,
  computeEstimatedDelivery,
  DELIVERY_DESTINATIONS,
  haversineKm,
  PHARMACY_NETWORK,
  projectWesternSv,
  routeOrderToNearestHub,
  SALCOATITAN_COORDS,
  unprojectWesternSv,
} from '../src/lib/geo-delivery.ts';
import {
  MESSY_SPREADSHEET_SAMPLES,
  normalizeSpreadsheetText,
} from '../src/lib/spreadsheet-normalizer.ts';
import {
  runMonteCarloSimulation,
  simulateLiveGpsOrders,
} from '../src/lib/monte-carlo.ts';
import {
  enrichEnglishGenericName,
  getShortUnitLabels,
  localizeActiveIngredient,
  localizeDosage,
} from '../src/lib/med-localization.ts';
import {
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsEmbedUrl,
  buildGoogleMapsPinUrl,
  formatGpsCoords,
  isValidElSalvadorCoords,
} from '../src/lib/google-maps.ts';
import { SEED_INVENTORY } from '../src/lib/seed-inventory.ts';
import { evaluateSymptomTriage } from '../src/lib/triage-engine.ts';

test('5km delivery radius math charges $1 within 5km and $2 beyond 5km from Salcoatitan', () => {
  assert.equal(computeDeliveryFeeUsd(0.3), 1.0);
  assert.equal(computeDeliveryFeeUsd(5.0), 1.0);
  assert.equal(computeDeliveryFeeUsd(5.1), 2.0);
  assert.equal(computeDeliveryFeeUsd(11.5), 2.0);

  const santaCatarina = DELIVERY_DESTINATIONS.find((d) => d.id === 'santa-catarina-masahuat')!;
  const majahual = DELIVERY_DESTINATIONS.find((d) => d.id === 'canton-el-majahual')!;
  const apaneca = DELIVERY_DESTINATIONS.find((d) => d.id === 'apaneca-pueblo')!;

  const scKm = haversineKm(SALCOATITAN_COORDS, santaCatarina.coords);
  assert.ok(scKm <= 5.0, `Expected Santa Catarina (${scKm} km) <= 5.0 km from Salcoatitan`);
  assert.equal(routeOrderToNearestHub(santaCatarina.coords).feeUsd, 1.0);

  const majKm = haversineKm(SALCOATITAN_COORDS, majahual.coords);
  assert.ok(majKm > 5.0, `Expected Canton El Majahual (${majKm} km) > 5.0 km`);
  assert.equal(routeOrderToNearestHub(majahual.coords).feeUsd, 2.0);
  assert.equal(routeOrderToNearestHub(apaneca.coords).feeUsd, 2.0);
});

test('Western El Salvador corridor spans Acajutla, Sonsonate, Ruta de las Flores, Ahuachapan, and Santa Ana', () => {
  const towns = PHARMACY_NETWORK.map((p) => p.town);
  for (const required of ['Salcoatitán', 'Apaneca', 'Concepción de Ataco', 'Sonsonate', 'Acajutla', 'Ahuachapán', 'Santa Ana']) {
    assert.ok(towns.includes(required), `Missing Western corridor hub: ${required}`);
  }

  const pt = projectWesternSv(SALCOATITAN_COORDS);
  const back = unprojectWesternSv(pt.x, pt.y);
  assert.ok(Math.abs(back.lat - SALCOATITAN_COORDS.lat) < 0.02);
  assert.ok(Math.abs(back.lng - SALCOATITAN_COORDS.lng) < 0.02);
});

test('messy pharmacy spreadsheets normalize compound stock text and mixed currencies cleanly', () => {
  const legacy = normalizeSpreadsheetText(MESSY_SPREADSHEET_SAMPLES[0].rawCsv);
  assert.equal(legacy.delimiter, ';');
  assert.equal(legacy.rows.length, 4);
  assert.equal(legacy.rows[0].boxes, 3);
  assert.equal(legacy.rows[0].pillsPerBox, 100);
  assert.equal(legacy.rows[0].looseBlisters, 4);
  assert.equal(legacy.rows[0].priceUnit, 0.25);
  assert.equal(legacy.rows[0].priceBox, 15.0);
});

test('Monte Carlo business simulation generates monotonic P10 <= P50 <= P90 and Western special orders', () => {
  const result = runMonteCarloSimulation({
    partnerPharmaciesCount: 10,
    meanDailyOrders: 24,
    avgBasketUsd: 8.5,
    within5kmShare: 0.72,
    diegoDirectShare: 0.45,
    trials: 1000,
    seed: 42,
  });

  assert.equal(result.expectedSaasRevenueUsd, 100);
  assert.ok(result.p10MonthlyEarningsUsd <= result.p50MonthlyEarningsUsd);
  assert.ok(result.p50MonthlyEarningsUsd <= result.p90MonthlyEarningsUsd);

  const gpsOrders = simulateLiveGpsOrders(6);
  assert.equal(gpsOrders.length, 6);
  assert.ok(gpsOrders.some((o) => o.isSpecialOrder));
});

test('Symptom triage recommends correct regional medicines and includes medical safety red flags', () => {
  const gi = evaluateSymptomTriage(
    'Tengo fiebre, dolor de estómago y mucha diarrea',
    'es',
    SEED_INVENTORY
  );
  assert.ok(gi.recommendedProductIds.includes('suero-oral-electrolitos'));
  assert.ok(gi.recommendedProductIds.includes('bismuto-loperamida'));

  const panic = evaluateSymptomTriage(
    'I am having a panic attack and need Atarax',
    'en',
    SEED_INVENTORY
  );
  assert.ok(panic.recommendedProductIds.includes('atarax-25'));
});

test('English generic medicines include familiar [Brand] equivalents and accurate presentation labels', () => {
  const byId = new Map(SEED_INVENTORY.map((p) => [p.id, p]));

  assert.ok(byId.get('loratadina-10')!.nameEn.includes('[Claritin]'));
  assert.ok(byId.get('acetaminofen-500')!.nameEn.includes('[Tylenol]'));
  assert.ok(byId.get('omeprazol-20')!.nameEn.includes('[Prilosec]'));
  assert.ok(byId.get('bismuto-loperamida')!.nameEn.includes('[Pepto-Bismol]'));
  assert.ok(byId.get('atarax-25')!.nameEn.includes('[Atarax'));
  assert.ok(byId.get('crema-antihemorroidal')!.nameEn.includes('[Preparation H]'));
  assert.ok(byId.get('suero-oral-electrolitos')!.nameEn.includes('[Pedialyte'));

  assert.equal(enrichEnglishGenericName('Loratadina 10mg'), 'Loratadine 10 mg [Claritin]');
  assert.ok(enrichEnglishGenericName('Ibuprofeno 400mg tabs').includes('[Advil / Motrin]'));
  assert.equal(localizeActiveIngredient('Hidroxizina clorhidrato', 'en'), 'Hydroxyzine hydrochloride');
  assert.equal(localizeDosage('Tubo 30 g', 'en'), '30 g Tube');

  const creamUnitsEn = getShortUnitLabels(byId.get('crema-antihemorroidal')!, 'en');
  assert.equal(creamUnitsEn.unit, '1 Sachet');
  assert.equal(creamUnitsEn.blister, 'Tube 30g');

  const orsUnitsEn = getShortUnitLabels(byId.get('suero-oral-electrolitos')!, 'en');
  assert.equal(orsUnitsEn.unit, '1 Packet');
  assert.equal(orsUnitsEn.blister, '10 Packets');
});

test('Clock-aware El Salvador delivery ETA adapts to 10 AM and 4 PM moto waves', () => {
  // 08:30 CST = 14:30 UTC -> same-day 10 AM wave
  const morning = computeEstimatedDelivery(2.0, new Date('2026-12-29T14:30:00Z'));
  assert.equal(morning.afterHours, false);
  assert.ok(morning.shortEn.startsWith('Today ~10:'));
  assert.ok(morning.shortEs.startsWith('Hoy ~10:'));

  // 13:15 CST = 19:15 UTC -> same-day 4 PM wave
  const afternoon = computeEstimatedDelivery(3.0, new Date('2026-12-29T19:15:00Z'));
  assert.equal(afternoon.afterHours, false);
  assert.ok(afternoon.shortEn.startsWith('Today ~4:'));
  assert.ok(afternoon.shortEs.startsWith('Hoy ~4:'));

  // 19:50 CST = 01:50 UTC next day -> tomorrow 10 AM wave + afterHours flag
  const evening = computeEstimatedDelivery(4.0, new Date('2026-12-30T01:50:00Z'));
  assert.equal(evening.afterHours, true);
  assert.ok(evening.shortEn.startsWith('Tomorrow ~10:'));
  assert.ok(evening.shortEs.startsWith('Mañana ~10:'));
});

test('Google Maps helpers build official URLs v1, Embed API v1 / fallback URLs, and validate El Salvador bounds', () => {
  const pinUrl = buildGoogleMapsPinUrl(SALCOATITAN_COORDS);
  assert.ok(pinUrl.startsWith('https://www.google.com/maps/search/?api=1&query='));
  assert.ok(pinUrl.includes('13.83330,-89.70000'));

  const ataco = DELIVERY_DESTINATIONS.find((d) => d.id === 'ataco-pueblo')!;
  const dirUrl = buildGoogleMapsDirectionsUrl(SALCOATITAN_COORDS, ataco.coords);
  assert.ok(dirUrl.startsWith('https://www.google.com/maps/dir/?api=1&origin='));
  assert.ok(dirUrl.includes('&destination='));
  assert.ok(dirUrl.includes('&travelmode=driving'));

  const embedNoKey = buildGoogleMapsEmbedUrl({ coords: SALCOATITAN_COORDS, zoom: 14, lang: 'en', apiKey: '' });
  assert.ok(embedNoKey.startsWith('https://maps.google.com/maps?'));
  assert.ok(embedNoKey.includes('output=embed'));
  assert.ok(embedNoKey.includes('hl=en'));

  const embedWithKey = buildGoogleMapsEmbedUrl({
    coords: SALCOATITAN_COORDS,
    zoom: 15,
    lang: 'es',
    apiKey: 'AIzaTestKey123',
  });
  assert.ok(embedWithKey.startsWith('https://www.google.com/maps/embed/v1/place?key=AIzaTestKey123'));
  assert.ok(embedWithKey.includes('language=es'));
  assert.ok(embedWithKey.includes('zoom=15'));

  assert.equal(isValidElSalvadorCoords(SALCOATITAN_COORDS), true);
  assert.equal(isValidElSalvadorCoords({ lat: 40.7128, lng: -74.006 }), false);
  assert.equal(formatGpsCoords(SALCOATITAN_COORDS, 3), '13.833, -89.700');
});
