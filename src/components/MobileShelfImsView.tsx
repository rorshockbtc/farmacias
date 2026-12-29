'use client';

import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  FileSpreadsheet,
  Lock,
  MapPin,
  PackageSearch,
  RotateCcw,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { getPharmacyName, getPharmacyShortName, PHARMACY_NETWORK } from '@/lib/geo-delivery';
import {
  MESSY_SPREADSHEET_SAMPLES,
  normalizedRowsToProducts,
  type NormalizedRow,
} from '@/lib/spreadsheet-normalizer';
import type { ShelfBoundingDetection } from '@/app/api/ai/vision-shelf/route';

const SHELF_SAMPLES: {
  id: 'supplements' | 'otc-gastro' | 'blisters-notebook';
  image: string;
  labelEs: string;
  labelEn: string;
  captionEs: string;
  captionEn: string;
}[] = [
  {
    id: 'supplements',
    image: '/images/shelf-supplements.jpg',
    labelEs: 'Estante Suplementos + Atarax',
    labelEn: 'Supplements + Atarax Shelf',
    captionEs: 'Melatonina, Vit D3, Magnesio, Yodo y Atarax',
    captionEn: 'Melatonin, Vit D3, Magnesium, Iodine & Atarax',
  },
  {
    id: 'otc-gastro',
    image: '/images/shelf-otc-gastro.jpg',
    labelEs: 'Estante Gripe, Estómago y Crema',
    labelEn: 'Cold, Gastro & Cream Shelf',
    captionEs: 'Antigripal, Suero Oral, Bismuto y Antihemorroidal',
    captionEn: 'Cold/Flu, Electrolytes, Bismuth & Hemorrhoid Cream',
  },
  {
    id: 'blisters-notebook',
    image: '/images/shelf-blisters-notebook.jpg',
    labelEs: 'Mostrador Blísters + Cuaderno',
    labelEn: 'Blister Counter + Notebook',
    captionEs: 'Del cuaderno con lápiz al inventario móvil en 2s',
    captionEn: 'From pen-and-paper ledger to mobile inventory in 2s',
  },
];

const REGIONAL_BEST_SELLERS = [
  {
    itemEs: 'Melatonina 5 mg + Magnesio Glicinato',
    itemEn: 'Melatonin 5 mg + Magnesium Glycinate',
    zoneEs: 'Ataco, Juayúa y Apaneca',
    zoneEn: 'Ataco, Juayúa & Apaneca',
    velocityEs: '42 blísters / semana',
    velocityEn: '42 blisters / week',
    carryNoteEs: 'Bajo costo de inventario · rotación rápida',
    carryNoteEn: 'Low carry cost · fast weekly turnover',
  },
  {
    itemEs: 'Suero Oral OMS + Subsalicilato de Bismuto',
    itemEn: 'WHO Oral Electrolytes + Bismuth',
    zoneEs: 'Salcoatitán, Santa Catarina y Sonsonate Norte',
    zoneEn: 'Salcoatitán, Santa Catarina & Sonsonate Norte',
    velocityEs: '68 unidades / semana',
    velocityEn: '68 units / week',
    carryNoteEs: 'Esencial en temporada húmeda',
    carryNoteEn: 'Essential seasonal demand',
  },
  {
    itemEs: 'Atarax (Hidroxizina 25 mg) · Fraccionado',
    itemEn: 'Atarax (Hydroxyzine 25 mg) · Fractional',
    zoneEs: 'Salcoatitán, Juayúa y Ahuachapán',
    zoneEn: 'Salcoatitán, Juayúa & Ahuachapán',
    velocityEs: '19 blísters / semana',
    velocityEn: '19 blisters / week',
    carryNoteEs: 'Alta urgencia · venta segura por blíster',
    carryNoteEn: 'High urgency · reliable blister sales',
  },
  {
    itemEs: 'Antidepresivos SSRI / Inhaladores ($40–$50)',
    itemEn: 'SSRI Antidepressants / Inhalers ($40–$50)',
    zoneEs: 'Turistas y clínicas · Ataco a Santa Ana',
    zoneEn: 'Travelers & clinics · Ataco to Santa Ana',
    velocityEs: 'Encargo bajo pedido (0% riesgo)',
    velocityEn: 'On-demand Special Order (0% risk)',
    carryNoteEs: 'No inmovilices 5% de tu venta mensual — Diego lo trae de Santa Ana',
    carryNoteEn: 'Don’t tie up 5% of monthly sales — Diego relays it from Santa Ana',
  },
];

export function MobileShelfImsView() {
  const {
    lang,
    addIngestedProducts,
    resetDemoData,
    showToast,
    setActiveTab,
    specialOrders,
  } = useAppState();

  const isEs = lang === 'es';

  const [selectedPharmacyId, setSelectedPharmacyId] = useState(PHARMACY_NETWORK[0].id);
  const [activePhotoUrl, setActivePhotoUrl] = useState<string>(SHELF_SAMPLES[0].image);
  const [activeSampleId, setActiveSampleId] = useState<'supplements' | 'otc-gastro' | 'blisters-notebook'>('supplements');
  const [scanning, setScanning] = useState(false);
  const [scanMode, setScanMode] = useState<string | null>(null);
  const [detectedItems, setDetectedItems] = useState<ShelfBoundingDetection[]>([]);

  const [sheetRaw, setSheetRaw] = useState(MESSY_SPREADSHEET_SAMPLES[0].rawCsv);
  const [sheetParsing, setSheetParsing] = useState(false);
  const [sheetRows, setSheetRows] = useState<NormalizedRow[]>([]);
  const [sheetCols, setSheetCols] = useState<Record<string, string>>({});
  const [sheetMode, setSheetMode] = useState<string | null>(null);

  const selectedPharmacy =
    PHARMACY_NETWORK.find((p) => p.id === selectedPharmacyId) || PHARMACY_NETWORK[0];

  const runSampleVisionScan = async (
    sampleId: 'supplements' | 'otc-gastro' | 'blisters-notebook',
    imgUrl: string
  ) => {
    setActiveSampleId(sampleId);
    setActivePhotoUrl(imgUrl);
    setScanning(true);
    try {
      const res = await fetch('/api/ai/vision-shelf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sampleId, pharmacyId: selectedPharmacyId, language: lang }),
      });
      const data = await res.json();
      setDetectedItems(data.items || []);
      setScanMode(data.mode || 'local-first');
    } finally {
      setScanning(false);
    }
  };

  const handleRealCameraUpload = async (file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      setActivePhotoUrl(dataUrl);
      setScanning(true);
      try {
        const res = await fetch('/api/ai/vision-shelf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: dataUrl,
            mimeType: file.type || 'image/jpeg',
            sampleId: activeSampleId,
            pharmacyId: selectedPharmacyId,
            language: lang,
          }),
        });
        const data = await res.json();
        setDetectedItems(data.items || []);
        setScanMode(
          data.mode === 'gemini' ? `Gemini Vision (${data.model || 'flash'})` : 'local-first'
        );
      } finally {
        setScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const publishDetectedItems = (
    rows: NormalizedRow[],
    source: 'shelf-photo-ai' | 'spreadsheet-import'
  ) => {
    if (rows.length === 0) return;
    const products = normalizedRowsToProducts(rows, selectedPharmacyId, source);
    addIngestedProducts(products);
    const shortName = getPharmacyShortName(selectedPharmacy, lang);
    showToast(
      isEs
        ? `${products.length} medicamentos publicados en ${shortName} y visibles en la Tienda y PDF.`
        : `${products.length} items published to ${shortName} — now live in Storefront & PDF.`
    );
  };

  const runSpreadsheetParse = async (rawText: string) => {
    setSheetRaw(rawText);
    setSheetParsing(true);
    try {
      const res = await fetch('/api/ai/map-spreadsheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText }),
      });
      const data = await res.json();
      setSheetRows(data.rows || []);
      setSheetCols(data.detectedColumns || {});
      setSheetMode(data.mode || 'tier1-heuristic');
    } finally {
      setSheetParsing(false);
    }
  };

  const handleCsvUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      if (text.trim()) runSpreadsheetParse(text);
    };
    reader.readAsText(file);
  };

  return (
    <section className="py-8 sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Persona Header */}
        <div className="flex flex-col gap-4 border-b border-[var(--a-rule)] pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--a-yellow-soft)] px-3.5 py-1 text-xs font-semibold text-[var(--a-yellow-ink)] ring-1 ring-[var(--a-yellow-border)]/50">
              {isEs
                ? 'Vista Farmacia Aliada · $10/mes sin computadora'
                : 'Partner Pharmacy View · $10/mo, zero computer required'}
            </span>
            <h1 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[var(--a-ink)] sm:text-4xl">
              {isEs
                ? 'Toma una foto a tu estante desde tu celular y listo'
                : 'Snap one phone photo of your shelf — instant live inventory'}
            </h1>
            <p className="mt-2 max-w-[65ch] text-base text-[var(--a-muted)]">
              {isEs
                ? 'Manda este enlace a tu celular, fotografía tus estantes organizados y revisa los precios en segundos. Además consulta qué se vende bien en Occidente sin arriesgar capital en medicinas caras.'
                : 'Open this link on your phone, photograph your organized shelves, and review extracted stock in seconds. Also see what sells fast across Western El Salvador without risking capital on $40–$50 slow movers.'}
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 rounded-2xl border border-[var(--a-rule)] bg-[var(--a-surface)] p-3.5 md:items-end">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B81468]">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isEs
                  ? 'Selector EN/ES en IMS incluido en Plan $10/mes (abierto en demo)'
                  : 'Bilingual EN/ES IMS included on $10/mo plan (unlocked in demo)'}
              </span>
            </div>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-4 text-xs font-semibold text-[var(--a-ink)] hover:border-[#0057B8]"
            >
              <RotateCcw className="h-4 w-4 text-[#0057B8]" aria-hidden="true" />
              <span>{isEs ? 'Restaurar Datos Demo' : 'Reset Demo Data'}</span>
            </button>
          </div>
        </div>

        {/* Prominent Mobile Camera Callout for Diego Tonight */}
        <div className="mt-6 flex flex-col gap-4 rounded-2xl border-2 border-[#0057B8]/30 bg-[var(--a-blue-soft)]/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FA299E] text-white">
              <Camera className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-semibold text-[var(--a-ink)]">
                {isEs
                  ? 'Pruébalo ahora mismo con la cámara de tu teléfono'
                  : 'Try it right now with your smartphone camera'}
              </p>
              <p className="text-sm text-[var(--a-ink)]/80">
                {isEs
                  ? 'Toma una foto real de cualquier medicina o estante en tu casa/farmacia — Gemini Vision la leerá en vivo.'
                  : 'Snap a real photo of any medicine shelf or box near you — live Gemini Vision will extract it immediately.'}
              </p>
            </div>
          </div>

          <label className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#FA299E] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#D41C82]">
            <Camera className="h-4 w-4" aria-hidden="true" />
            <span>{isEs ? 'Tomar / Subir Foto Real' : 'Take / Upload Real Photo'}</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleRealCameraUpload(file);
              }}
            />
          </label>
        </div>

        {/* Store Location Pin Selector */}
        <div className="mt-6 flex flex-col gap-3 border-b border-[var(--a-rule)] pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <MapPin className="h-5 w-5 shrink-0 text-[#0057B8]" aria-hidden="true" />
            <div>
              <label htmlFor="ims-pharmacy-pin" className="block text-sm font-semibold text-[var(--a-ink)]">
                {isEs ? 'Farmacia o clínica que está escaneando' : 'Pharmacy or clinic currently scanning'}
              </label>
              <p className="font-num text-xs text-[var(--a-muted)]">
                {selectedPharmacy.coords.lat.toFixed(4)}° N, {Math.abs(selectedPharmacy.coords.lng).toFixed(4)}° W ·{' '}
                {selectedPharmacy.role === 'router-flagship'
                  ? isEs
                    ? 'Orquestador Central ($0)'
                    : 'Central Orchestrator ($0)'
                  : isEs
                    ? `Nodo Aliado ($${selectedPharmacy.monthlyPlatformFeeUsd}/mes)`
                    : `Partner Node ($${selectedPharmacy.monthlyPlatformFeeUsd}/mo)`}
              </p>
            </div>
          </div>

          <select
            id="ims-pharmacy-pin"
            value={selectedPharmacyId}
            onChange={(e) => setSelectedPharmacyId(e.target.value)}
            className="h-11 rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-4 text-sm font-semibold text-[var(--a-ink)]"
          >
            {PHARMACY_NETWORK.map((p) => (
              <option key={p.id} value={p.id}>
                {getPharmacyName(p, lang)}
              </option>
            ))}
          </select>
        </div>

        {/* PART A: Phone Camera Shelf Vision Scanner */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="font-display text-xl font-semibold text-[var(--a-ink)] sm:text-2xl">
              {isEs ? 'A. Escáner de Estantes con IA Vision' : 'A. AI Vision Shelf Scanner'}
            </h2>
            <p className="mt-1 text-sm text-[var(--a-muted)]">
              {isEs
                ? 'Toca cualquiera de las 3 fotos de ejemplo o sube una desde tu celular para ver la detección automática.'
                : 'Tap any of the 3 sample shelf photos below or upload from your phone camera to see automatic extraction.'}
            </p>

            {/* 3 Sample Shelf Thumbnails */}
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {SHELF_SAMPLES.map((sample) => {
                const active = activePhotoUrl === sample.image;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => runSampleVisionScan(sample.id, sample.image)}
                    className={`flex cursor-pointer flex-col overflow-hidden rounded-xl border text-left transition-colors ${
                      active
                        ? 'border-[#0057B8] bg-[var(--a-well)] ring-2 ring-[#0057B8]'
                        : 'border-[var(--a-rule)] bg-[var(--a-surface)] hover:bg-[var(--a-well)]'
                    }`}
                  >
                    <img
                      src={sample.image}
                      alt={isEs ? sample.labelEs : sample.labelEn}
                      className="h-24 w-full object-cover"
                    />
                    <div className="p-2.5">
                      <p className="text-xs font-semibold text-[var(--a-ink)]">
                        {isEs ? sample.labelEs : sample.labelEn}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--a-muted)]">
                        {isEs ? sample.captionEs : sample.captionEn}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Live Image Frame with Bounding Box Overlays */}
            <div className="relative mt-4 overflow-hidden rounded-2xl border border-[var(--a-rule)] bg-[#0F172A]">
              <img
                src={activePhotoUrl}
                alt={isEs ? 'Vista previa del estante escaneado' : 'Scanned pharmacy shelf preview'}
                className="aspect-[4/3] w-full object-cover"
              />
              {detectedItems.map((det, idx) => (
                <div
                  key={`${det.name}-${idx}`}
                  style={{
                    left: `${det.boxCoords.xPct}%`,
                    top: `${det.boxCoords.yPct}%`,
                    width: `${det.boxCoords.wPct}%`,
                    height: `${det.boxCoords.hPct}%`,
                  }}
                  className="pointer-events-none absolute rounded-md border-2 border-[#FACC15] bg-[#0057B8]/20"
                >
                  <span className="font-num inline-block max-w-full truncate rounded-br bg-[#0057B8] px-1.5 py-0.5 text-xs font-bold text-white">
                    #{idx + 1} · {Math.round(det.confidence * 100)}%
                  </span>
                </div>
              ))}
              {scanning ? (
                <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-white">
                  <div className="flex items-center gap-2 rounded-full bg-[#0057B8] px-5 py-3 text-sm font-semibold">
                    <span>
                      {isEs ? 'Leyendo etiquetas con IA Vision...' : 'Reading labels with AI Vision...'}
                    </span>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          {/* Mobile-Friendly Review & One-Tap Publish Output */}
          <div className="lg:col-span-6">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--a-rule)] pb-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-[var(--a-ink)]">
                  {isEs ? 'Inventario Extraído (Revisión Móvil)' : 'Extracted Inventory (Mobile Review)'}
                </h3>
                <p className="text-xs text-[var(--a-muted)]">
                  {scanMode
                    ? `${isEs ? 'Motor' : 'Engine'}: ${scanMode}`
                    : isEs
                      ? 'Toca una foto de ejemplo o toma una con tu teléfono.'
                      : 'Tap any sample shelf or take a live phone photo.'}
                </p>
              </div>
              {detectedItems.length > 0 ? (
                <button
                  type="button"
                  onClick={() => publishDetectedItems(detectedItems, 'shelf-photo-ai')}
                  className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#0057B8] px-4 text-xs font-semibold text-white hover:bg-[#003F87]"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>{isEs ? 'Publicar a la Red' : 'Publish to Network'}</span>
                </button>
              ) : null}
            </div>

            {detectedItems.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-[var(--a-rule)] bg-[var(--a-surface)] p-6 text-center">
                <p className="text-sm font-medium text-[var(--a-ink)]">
                  {isEs
                    ? 'Aún no has ejecutado un escaneo en esta sesión.'
                    : 'No shelf scan run yet in this session.'}
                </p>
                <button
                  type="button"
                  onClick={() => runSampleVisionScan('supplements', SHELF_SAMPLES[0].image)}
                  className="mt-4 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[#0057B8] px-5 text-xs font-semibold text-white"
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isEs ? 'Probar Escaneo de Suplementos (2 seg)' : 'Try Supplements Shelf Scan (2s)'}
                  </span>
                </button>
              </div>
            ) : (
              <div className="mt-3 divide-y divide-[var(--a-rule)] border-b border-[var(--a-rule)]">
                {detectedItems.map((item, idx) => (
                  <div key={`${item.name}-${idx}`} className="py-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[var(--a-ink)]">
                          <span className="font-num mr-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--a-yellow-soft)] text-xs font-bold text-[var(--a-yellow-ink)]">
                            {idx + 1}
                          </span>
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--a-muted)]">{item.notes}</p>
                      </div>
                      <span className="font-num shrink-0 rounded-full bg-[var(--a-blue-soft)] px-2.5 py-0.5 text-xs font-semibold text-[#004A9F]">
                        {Math.round(item.confidence * 100)}%
                      </span>
                    </div>
                    <div className="font-num mt-2 flex flex-wrap gap-3 text-xs text-[var(--a-ink)]">
                      <span>
                        {item.boxes} {isEs ? 'cajas' : 'boxes'} (×{item.pillsPerBox}) + {item.looseBlisters}{' '}
                        {isEs ? 'blísters' : 'blisters'}
                      </span>
                      <span className="font-semibold text-[#004A9F]">
                        {isEs ? 'U:' : '1x:'} ${item.priceUnit.toFixed(2)} · {isEs ? 'B:' : 'Bl:'} $
                        {item.priceBlister.toFixed(2)} · {isEs ? 'C:' : 'Box:'} ${item.priceBox.toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      publishDetectedItems(detectedItems, 'shelf-photo-ai');
                      setActiveTab('store');
                    }}
                    className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#FA299E] px-5 text-sm font-semibold text-white hover:bg-[#D41C82]"
                  >
                    <span>
                      {isEs
                        ? 'Guardar y ver inmediatamente en Vista Cliente y PDF →'
                        : 'Save & view live in Customer Storefront and PDF →'}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* PART B: Regional Best-Sellers & Zero Inventory Carry Risk ($40-$50 vs $1,000/mo math) */}
        <div className="mt-12 border-t border-[var(--a-rule)] pt-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--a-pink-soft)] px-3 py-1 text-xs font-semibold text-[var(--a-pink-text)]">
                <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isEs
                    ? 'Inteligencia de Demanda · Cero Riesgo de Inventario Muerto'
                    : 'Regional Demand Intelligence · Zero Dead-Stock Risk'}
                </span>
              </span>
              <h2 className="font-display mt-2 text-2xl font-semibold text-[var(--a-ink)]">
                {isEs
                  ? 'B. Qué se vende bien en Occidente y cómo evitar capital inmovilizado'
                  : 'B. What sells fast across Western El Salvador — without tying up $40–$50 per box'}
              </h2>
              <p className="mt-1 max-w-[68ch] text-sm text-[var(--a-muted)]">
                {isEs
                  ? 'Para una farmacia rural que vende $1,000/mes, tener una caja de antidepresivo o inhalador de $50 representa 5% de su venta mensual parada en estante. Aquí ves qué rota rápido para sí surtirlo, mientras Diego cubre los encargos caros bajo pedido desde Santa Ana o Sonsonate.'
                  : 'For a local pharmacy doing $1,000/month, stocking a single $50 specialty box ties up 5% of monthly revenue. Track proven regional fast-movers to stock confidently while letting Diego fulfill $40–$50 tourist/specialty Special Orders on demand.'}
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="divide-y divide-[var(--a-rule)] rounded-2xl border border-[var(--a-rule)] bg-[var(--a-well)] px-4 lg:col-span-7">
              {REGIONAL_BEST_SELLERS.map((row) => (
                <div key={row.itemEn} className="py-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-[var(--a-ink)]">
                      {isEs ? row.itemEs : row.itemEn}
                    </p>
                    <span className="font-num rounded-full bg-[var(--a-yellow-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--a-yellow-ink)]">
                      {isEs ? row.velocityEs : row.velocityEn}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#004A9F]">
                    {isEs ? row.zoneEs : row.zoneEn}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--a-muted)]">
                    {isEs ? row.carryNoteEs : row.carryNoteEn}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[#FA299E]/25 bg-[var(--a-pink-soft)]/60 p-4 lg:col-span-5">
              <p className="flex items-center gap-2 text-sm font-bold text-[var(--a-pink-text)]">
                <PackageSearch className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isEs
                    ? `Encargos especiales recientes (${specialOrders.length})`
                    : `Live regional Special Orders (${specialOrders.length})`}
                </span>
              </p>
              <div className="mt-3 space-y-2.5">
                {specialOrders.slice(0, 3).map((so) => (
                  <div
                    key={so.id}
                    className="rounded-xl border border-[var(--a-rule)] bg-[var(--a-well)] p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-[var(--a-ink)]">
                        {isEs ? so.medicineEs : so.medicineEn}
                      </p>
                      <span className="font-num shrink-0 rounded-full bg-[#FA299E] px-2 py-0.5 text-xs font-bold text-white">
                        ~${so.estimatedPriceUsd}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--a-muted)]">
                      {isEs ? so.locationEs : so.locationEn} ·{' '}
                      {isEs ? so.sourcedFromEs : so.sourcedFromEn}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* PART C: Wildly Messy Spreadsheet Connector */}
        <div className="mt-12 border-t border-[var(--a-rule)] pt-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display flex items-center gap-2 text-xl font-semibold text-[var(--a-ink)] sm:text-2xl">
                <FileSpreadsheet className="h-5 w-5 text-[#0057B8]" aria-hidden="true" />
                <span>
                  {isEs
                    ? 'C. Conector Inteligente de Hojas de Cálculo Desordenadas'
                    : 'C. Intelligent Messy Spreadsheet Normalizer'}
                </span>
              </h2>
              <p className="mt-1 max-w-[65ch] text-sm text-[var(--a-muted)]">
                {isEs
                  ? 'Cada farmacia escribe sus hojas distinto ("3 cajas de 100 + 4 blisters", comas decimales, columnas en spanglish). Prueba una muestra o sube tu propio CSV.'
                  : 'Every pharmacy formats Excel wildly differently ("3 cajas de 100 + 4 blisters", comma decimals, Spanglish headers). Try a chaotic sample or upload a CSV.'}
              </p>
            </div>

            <label className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-4 text-xs font-semibold text-[var(--a-ink)] hover:border-[#0057B8]">
              <Upload className="h-4 w-4 text-[#0057B8]" aria-hidden="true" />
              <span>{isEs ? 'Subir .CSV / .TXT' : 'Upload .CSV / .TXT'}</span>
              <input
                type="file"
                accept=".csv,.txt,.tsv"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleCsvUpload(f);
                }}
              />
            </label>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-3">
            {MESSY_SPREADSHEET_SAMPLES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => runSpreadsheetParse(sample.rawCsv)}
                className="cursor-pointer rounded-xl border border-[var(--a-rule)] bg-[var(--a-surface)] p-3.5 text-left transition-colors hover:border-[#0057B8] hover:bg-[var(--a-well)]"
              >
                <p className="text-sm font-semibold text-[var(--a-ink)]">
                  {isEs ? sample.labelEs : sample.labelEn}
                </p>
                <p className="mt-1 text-xs text-[var(--a-muted)]">
                  {isEs ? sample.sourceDescEs : sample.sourceDescEn}
                </p>
              </button>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <label htmlFor="raw-csv-area" className="block text-sm font-semibold text-[var(--a-ink)]">
                {isEs ? 'Datos crudos desordenados (entrada)' : 'Raw messy spreadsheet input'}
              </label>
              <textarea
                id="raw-csv-area"
                rows={6}
                value={sheetRaw}
                onChange={(e) => setSheetRaw(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[var(--a-rule)] bg-[var(--a-well)] p-3 text-xs text-[var(--a-ink)]"
              />
              <button
                type="button"
                onClick={() => runSpreadsheetParse(sheetRaw)}
                disabled={sheetParsing}
                className="mt-2.5 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[#0057B8] px-5 text-xs font-semibold text-white hover:bg-[#003F87]"
              >
                <span>{isEs ? 'Normalizar Columnas y Unidades' : 'Normalize Columns & Units'}</span>
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[#004A9F]">
                  {isEs ? 'Salida Lista para la Tienda' : 'Storefront-Ready Output'}
                  {sheetMode ? ` · ${sheetMode}` : ''}
                </p>
                {sheetRows.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => publishDetectedItems(sheetRows, 'spreadsheet-import')}
                    className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full bg-[#FA299E] px-4 text-xs font-semibold text-white"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>{isEs ? 'Importar a Red' : 'Import to Network'}</span>
                  </button>
                ) : null}
              </div>

              {sheetRows.length === 0 ? (
                <div className="mt-2 rounded-xl border border-dashed border-[var(--a-rule)] bg-[var(--a-surface)] p-5 text-sm text-[var(--a-muted)]">
                  {isEs
                    ? 'Haz clic en "Normalizar Columnas y Unidades" o selecciona cualquiera de las 3 hojas arriba.'
                    : 'Click “Normalize Columns & Units” or pick any of the 3 messy pharmacy sheets above.'}
                </div>
              ) : (
                <div className="mt-2 space-y-2.5">
                  <div className="flex flex-wrap gap-2 text-xs text-[var(--a-muted)]">
                    {Object.entries(sheetCols).map(([k, v]) => (
                      <span key={k} className="rounded-full bg-[var(--a-blue-soft)] px-2.5 py-0.5 text-[#004A9F]">
                        {k} ← {v}
                      </span>
                    ))}
                  </div>
                  <div className="divide-y divide-[var(--a-rule)] rounded-xl border border-[var(--a-rule)] bg-[var(--a-well)] px-3.5">
                    {sheetRows.map((row, idx) => (
                      <div key={`${row.name}-${idx}`} className="py-2.5">
                        <p className="text-sm font-semibold text-[var(--a-ink)]">{row.name}</p>
                        <p className="font-num mt-1 text-xs font-semibold text-[#004A9F]">
                          {row.boxes} {isEs ? 'cjs' : 'bx'} (×{row.pillsPerBox}) + {row.looseBlisters}{' '}
                          bl · {isEs ? 'U' : '1x'} ${row.priceUnit.toFixed(2)} | Bl $
                          {row.priceBlister.toFixed(2)} | {isEs ? 'C' : 'Box'} ${row.priceBox.toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
