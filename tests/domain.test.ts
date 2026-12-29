import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDeliveryFeeUsd,
  DELIVERY_DESTINATIONS,
  haversineKm,
  routeOrderToNearestHub,
  SALCOATITAN_COORDS,
} from '../src/lib/geo-delivery.ts';
import {
  MESSY_SPREADSHEET_SAMPLES,
  normalizeSpreadsheetText,
} from '../src/lib/spreadsheet-normalizer.ts';
import {
  runMonteCarloSimulation,
  simulateLiveGpsOrders,
} from '../src/lib/monte-carlo.ts';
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

test('messy pharmacy spreadsheets normalize compound stock text and mixed currencies cleanly', () => {
  const legacy = normalizeSpreadsheetText(MESSY_SPREADSHEET_SAMPLES[0].rawCsv);
  assert.equal(legacy.delimiter, ';');
  assert.equal(legacy.rows.length, 4);
  assert.equal(legacy.rows[0].boxes, 3);
  assert.equal(legacy.rows[0].pillsPerBox, 100);
  assert.equal(legacy.rows[0].looseBlisters, 4);
  assert.equal(legacy.rows[0].priceUnit, 0.25);
  assert.equal(legacy.rows[0].priceBox, 15.0);

  const notebook = normalizeSpreadsheetText(MESSY_SPREADSHEET_SAMPLES[1].rawCsv);
  assert.equal(notebook.rows.length, 4);
  assert.equal(notebook.rows[0].boxes, 2);
  assert.equal(notebook.rows[0].pillsPerBox, 30);
  assert.equal(notebook.rows[0].looseBlisters, 1);
  assert.ok(notebook.rows[0].priceBox > 0);
});

test('Monte Carlo business simulation generates monotonic P10 <= P50 <= P90 and realistic GPS routes', () => {
  const result = runMonteCarloSimulation({
    partnerPharmaciesCount: 8,
    meanDailyOrders: 24,
    avgBasketUsd: 8.5,
    within5kmShare: 0.72,
    diegoDirectShare: 0.45,
    trials: 1000,
    seed: 42,
  });

  assert.equal(result.expectedSaasRevenueUsd, 80);
  assert.ok(result.p10MonthlyEarningsUsd <= result.p50MonthlyEarningsUsd);
  assert.ok(result.p50MonthlyEarningsUsd <= result.p90MonthlyEarningsUsd);
  assert.ok(result.patientBusHoursSavedMonthly > 1000);
  assert.equal(result.histogram.length, 12);

  const gpsOrders = simulateLiveGpsOrders(6);
  assert.equal(gpsOrders.length, 6);
  assert.ok(gpsOrders.every((o) => o.deliveryFeeUsd === 1 || o.deliveryFeeUsd === 2));
});

test('Symptom triage recommends correct regional medicines and includes medical safety red flags', () => {
  const gi = evaluateSymptomTriage(
    'Tengo fiebre, dolor de estómago y mucha diarrea',
    'es',
    SEED_INVENTORY
  );
  assert.ok(gi.recommendedProductIds.includes('suero-oral-electrolitos'));
  assert.ok(gi.recommendedProductIds.includes('bismuto-loperamida'));
  assert.ok(gi.possibleCauses.length >= 2);
  assert.ok(gi.redFlagWarning.length > 20);

  const panic = evaluateSymptomTriage(
    'I am having a panic attack and need Atarax',
    'en',
    SEED_INVENTORY
  );
  assert.ok(panic.recommendedProductIds.includes('atarax-25'));

  const discreet = evaluateSymptomTriage(
    'Busco crema para hemorroides discretamente',
    'es',
    SEED_INVENTORY
  );
  assert.ok(discreet.recommendedProductIds.includes('crema-antihemorroidal'));
});
