'use client';

import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  FileSpreadsheet,
  Globe,
  Loader2,
  Lock,
  MapPin,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { PHARMACY_NETWORK } from '@/lib/geo-delivery';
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
    labelEs: 'Mostrador Blísters + Cuaderno a Mano',
    labelEn: 'Blister Counter + Handwritten Ledger',
    captionEs: 'Del cuaderno con lápiz al inventario móvil en 2s',
    captionEn: 'From pen-and-paper notebook to mobile inventory in 2s',
  },
];

export function MobileShelfImsView() {
  const {
    imsLang,
    setImsLang,
    addIngestedProducts,
    resetDemoData,
    showToast,
    setActiveTab,
  } = useAppState();

  const isEs = imsLang === 'es';

  const [selectedPharmacyId, setSelectedPharmacyId] = useState(PHARMACY_NETWORK[0].id);
  const [activePhotoUrl, setActivePhotoUrl] = useState<string>(SHELF_SAMPLES[0].image);
  const [activeSampleId, setActiveSampleId] = useState<'supplements' | 'otc-gastro' | 'blisters-notebook'>('supplements');
  const [scanning, setScanning] = useState(false);
  const [scanMode, setScanMode] = useState<string | null>(null);
  const [detectedItems, setDetectedItems] = useState<ShelfBoundingDetection[]>([]);

  // Messy spreadsheet state
  const [sheetRaw, setSheetRaw] = useState(MESSY_SPREADSHEET_SAMPLES[0].rawCsv);
  const [sheetParsing, setSheetParsing] = useState(false);
  const [sheetRows, setSheetRows] = useState<NormalizedRow[]>([]);
  const [sheetCols, setSheetCols] = useState<Record<string, string>>({});
  const [sheetMode, setSheetMode] = useState<string | null>(null);

  const selectedPharmacy =
    PHARMACY_NETWORK.find((p) => p.id === selectedPharmacyId) || PHARMACY_NETWORK[0];

  const runSampleVisionScan = async (sampleId: 'supplements' | 'otc-gastro' | 'blisters-notebook', imgUrl: string) => {
    setActiveSampleId(sampleId);
    setActivePhotoUrl(imgUrl);
    setScanning(true);
    try {
      const res = await fetch('/api/ai/vision-shelf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sampleId, pharmacyId: selectedPharmacyId }),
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
          }),
        });
        const data = await res.json();
        setDetectedItems(data.items || []);
        setScanMode(data.mode === 'gemini' ? `Gemini Vision (${data.model || 'flash'})` : 'local-first');
      } finally {
        setScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const publishDetectedItems = (rows: NormalizedRow[], source: 'shelf-photo-ai' | 'spreadsheet-import') => {
    if (rows.length === 0) return;
    const products = normalizedRowsToProducts(rows, selectedPharmacyId, source);
    addIngestedProducts(products);
    showToast(
      isEs
        ? `${products.length} medicamentos publicados en ${selectedPharmacy.shortName} y visibles en la Tienda y PDF.`
        : `${products.length} items published to ${selectedPharmacy.shortName} — now live in Storefront & PDF.`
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
        {/* Header + IMS Language Selector Gatekeeping Preview */}
        <div className="flex flex-col gap-4 border-b border-[var(--a-rule)] pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-code text-xs font-semibold uppercase tracking-wider text-[var(--a-accent-text)]">
              {isEs
                ? '01 / Inventario Móvil Sin Computadora · $10/mes por Farmacia'
                : '01 / Zero-Computer Mobile IMS · $10/mo per Partner Pharmacy'}
            </p>
            <h1 className="font-display mt-1.5 text-2xl font-semibold tracking-tight text-[var(--a-ink)] sm:text-4xl">
              {isEs
                ? 'Toma una foto a tu estante y crea el inventario en segundos'
                : 'Snap one phone photo of your shelf — instant regional inventory'}
            </h1>
            <p className="mt-2 max-w-[65ch] text-base text-[var(--a-muted)]">
              {isEs
                ? 'Muchas farmacias y clínicas rurales aún llevan control con papel y lápiz, pero todos tienen celular. Escanea estantes organizados o sube hojas de Excel desordenadas y sincroniza stock al instante con el router de Diego en Salcoatitán.'
                : 'Most rural pharmacies still track stock with pen and paper, yet everyone owns a smartphone. Snap organized shelves or drop chaotic spreadsheets to sync live with Diego’s Salcoatitán router.'}
            </p>
          </div>

          {/* IMS Language selector with Pro tier monetization callout */}
          <div className="flex flex-col items-start gap-2 rounded-2xl border border-[var(--a-rule)] bg-[var(--a-surface)] p-3.5 md:items-end">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--wc-terracotta)]">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isEs
                  ? 'Idioma IMS: Inglés gratis · Español incluido en Plan $10/mes (Demo abierto)'
                  : 'IMS Language: English default · Spanish unlocked on $10/mo Pro (Open in demo)'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setImsLang(imsLang === 'es' ? 'en' : 'es')}
                className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-4 text-xs font-semibold text-[var(--a-ink)]"
              >
                <Globe className="h-4 w-4 text-[var(--a-accent)]" aria-hidden="true" />
                <span>{isEs ? 'IMS en Español (Cambiar a EN)' : 'IMS in English (Switch to ES)'}</span>
              </button>
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-3.5 text-xs font-semibold text-[var(--a-muted)] hover:text-[var(--a-ink)]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>{isEs ? 'Restaurar Demo' : 'Reset Demo'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Store Location Pin Selector */}
        <div className="mt-6 flex flex-col gap-3 border-b border-[var(--a-rule)] pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <MapPin className="h-5 w-5 shrink-0 text-[var(--a-accent)]" aria-hidden="true" />
            <div>
              <label htmlFor="ims-pharmacy-pin" className="block text-sm font-semibold text-[var(--a-ink)]">
                {isEs ? 'Pin de Ubicación GPS de esta Farmacia / Clínica' : 'Pinned GPS Location for this Pharmacy / Clinic'}
              </label>
              <p className="font-code text-xs text-[var(--a-muted)]">
                {selectedPharmacy.coords.lat.toFixed(4)}° N, {Math.abs(selectedPharmacy.coords.lng).toFixed(4)}° W ·{' '}
                {selectedPharmacy.role === 'router-flagship'
                  ? 'Router Principal ($0)'
                  : `Nodo Aliado ($${selectedPharmacy.monthlyPlatformFeeUsd}/mes)`}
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
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {/* PART A: Phone Camera Shelf Vision Scanner */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="font-display text-xl font-semibold text-[var(--a-ink)] sm:text-2xl">
              {isEs ? 'A. Escáner de Estantes con Cámara del Celular' : 'A. Smartphone Shelf Vision Scanner'}
            </h2>
            <p className="mt-1 text-sm text-[var(--a-muted)]">
              {isEs
                ? 'Sube una foto real desde tu teléfono o toca una de las 3 fotos de prueba para ver cómo la IA Vision lee cajas, dosis y precios.'
                : 'Snap a live photo from your phone or tap one of the 3 sample pharmacy shelves to see AI Vision read boxes, dosages, and unit pricing.'}
            </p>

            {/* Real Mobile Camera Capture Input */}
            <div className="mt-4 flex flex-wrap gap-2.5">
              <label className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-[var(--a-accent-fill)] px-5 text-sm font-semibold text-[var(--a-accent-fg)] transition-colors hover:bg-[var(--a-accent-fill-hover)]">
                <Camera className="h-4 w-4" aria-hidden="true" />
                <span>{isEs ? 'Tomar Foto / Subir Estante' : 'Take / Upload Shelf Photo'}</span>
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

              <button
                type="button"
                onClick={() => runSampleVisionScan(activeSampleId, activePhotoUrl)}
                disabled={scanning}
                className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-5 text-sm font-semibold text-[var(--a-ink)] hover:border-[var(--a-accent)]"
              >
                {scanning ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-[var(--a-accent)]" aria-hidden="true" />
                )}
                <span>{isEs ? 'Escanear Foto Actual' : 'Scan Current Shelf'}</span>
              </button>
            </div>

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
                        ? 'border-[var(--a-accent)] bg-[var(--a-well)] ring-1 ring-[var(--a-accent)]'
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
            <div className="relative mt-4 overflow-hidden rounded-2xl border border-[var(--a-rule)] bg-[var(--a-ink)]">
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
                  className="pointer-events-none absolute rounded-md border-2 border-[#4ADE80] bg-[#14532D]/20"
                >
                  <span className="font-code inline-block max-w-full truncate rounded-br bg-[#14532D] px-1.5 py-0.5 text-xs font-semibold text-white">
                    #{idx + 1} · {Math.round(det.confidence * 100)}%
                  </span>
                </div>
              ))}
              {scanning ? (
                <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-white">
                  <div className="flex items-center gap-2 rounded-full bg-[var(--a-ink)] px-5 py-3 text-sm font-semibold">
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>{isEs ? 'Leyendo etiquetas con IA Vision...' : 'Reading labels with AI Vision...'}</span>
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
                      ? 'Toca cualquier estante a la izquierda o sube una foto para extraer.'
                      : 'Tap any shelf on the left or take a phone photo to extract items.'}
                </p>
              </div>
              {detectedItems.length > 0 ? (
                <button
                  type="button"
                  onClick={() => publishDetectedItems(detectedItems, 'shelf-photo-ai')}
                  className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--a-accent-fill)] px-4 text-xs font-semibold text-[var(--a-accent-fg)] hover:bg-[var(--a-accent-fill-hover)]"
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
                  className="mt-4 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[var(--a-accent-fill)] px-5 text-xs font-semibold text-[var(--a-accent-fg)]"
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
                          <span className="font-code mr-1.5 text-xs text-[var(--a-accent-text)]">
                            0{idx + 1}
                          </span>
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--a-muted)]">{item.notes}</p>
                      </div>
                      <span className="font-code shrink-0 rounded-full bg-[var(--wc-sage-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--a-accent-text)]">
                        {Math.round(item.confidence * 100)}%
                      </span>
                    </div>
                    <div className="font-code mt-2 flex flex-wrap gap-3 text-xs text-[var(--a-ink)]">
                      <span>
                        {item.boxes} {isEs ? 'cajas' : 'boxes'} (×{item.pillsPerBox}) + {item.looseBlisters}{' '}
                        {isEs ? 'blísters' : 'blisters'}
                      </span>
                      <span className="text-[var(--a-accent-text)]">
                        U: ${item.priceUnit.toFixed(2)} · B: ${item.priceBlister.toFixed(2)} · C: $
                        {item.priceBox.toFixed(2)}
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
                    className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--a-ink)] px-5 text-sm font-semibold text-[var(--a-well)] hover:bg-[var(--a-accent-fill)]"
                  >
                    <span>
                      {isEs
                        ? 'Guardar y ver inmediatamente en la Tienda y PDF →'
                        : 'Save & view live in Storefront and WhatsApp PDF →'}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* PART B: Wildly Messy Spreadsheet Connector */}
        <div className="mt-12 border-t border-[var(--a-rule)] pt-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display flex items-center gap-2 text-xl font-semibold text-[var(--a-ink)] sm:text-2xl">
                <FileSpreadsheet className="h-5 w-5 text-[var(--wc-terracotta)]" aria-hidden="true" />
                <span>
                  {isEs
                    ? 'B. Conector Inteligente de Hojas de Cálculo Desordenadas'
                    : 'B. Intelligent Messy Spreadsheet Normalizer'}
                </span>
              </h2>
              <p className="mt-1 max-w-[65ch] text-sm text-[var(--a-muted)]">
                {isEs
                  ? 'Cada farmacia escribe sus hojas distinto ("3 cajas de 100 + 4 blisters", comas decimales, encabezados en spanglish). Prueba una de las 3 hojas caóticas reales o sube tu propio CSV.'
                  : 'Every pharmacy formats Excel wildly differently ("3 cajas de 100 + 4 blisters", comma decimals, Spanglish columns). Try one of the 3 chaotic pharmacy samples or upload a CSV.'}
              </p>
            </div>

            <label className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-4 text-xs font-semibold text-[var(--a-ink)] hover:border-[var(--a-accent)]">
              <Upload className="h-4 w-4 text-[var(--a-accent)]" aria-hidden="true" />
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

          {/* 3 Chaotic Sample Chips */}
          <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-3">
            {MESSY_SPREADSHEET_SAMPLES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => runSpreadsheetParse(sample.rawCsv)}
                className="cursor-pointer rounded-xl border border-[var(--a-rule)] bg-[var(--a-surface)] p-3.5 text-left transition-colors hover:border-[var(--a-accent)] hover:bg-[var(--a-well)]"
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
              <label htmlFor="raw-csv-area" className="block text-xs font-semibold uppercase tracking-wider text-[var(--a-muted)]">
                {isEs ? 'Datos crudos desordenados (entrada)' : 'Raw messy spreadsheet input'}
              </label>
              <textarea
                id="raw-csv-area"
                rows={6}
                value={sheetRaw}
                onChange={(e) => setSheetRaw(e.target.value)}
                className="font-code mt-2 w-full rounded-xl border border-[var(--a-rule)] bg-[var(--a-well)] p-3 text-xs text-[var(--a-ink)]"
              />
              <button
                type="button"
                onClick={() => runSpreadsheetParse(sheetRaw)}
                disabled={sheetParsing}
                className="mt-2.5 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[var(--a-accent-fill)] px-5 text-xs font-semibold text-[var(--a-accent-fg)] hover:bg-[var(--a-accent-fill-hover)]"
              >
                {sheetParsing ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                <span>{isEs ? 'Normalizar Columnas y Unidades' : 'Normalize Columns & Units'}</span>
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--a-accent-text)]">
                  {isEs ? 'Salida Canónica Lista para Tienda' : 'Canonical Storefront-Ready Output'}
                  {sheetMode ? ` · ${sheetMode}` : ''}
                </p>
                {sheetRows.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => publishDetectedItems(sheetRows, 'spreadsheet-import')}
                    className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--a-ink)] px-4 text-xs font-semibold text-[var(--a-well)]"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>{isEs ? 'Importar a Red' : 'Import to Network'}</span>
                  </button>
                ) : null}
              </div>

              {sheetRows.length === 0 ? (
                <div className="mt-2 rounded-xl border border-dashed border-[var(--a-rule)] bg-[var(--a-surface)] p-5 text-sm text-[var(--a-muted)]">
                  {isEs
                    ? 'Haz clic en "Normalizar Columnas y Unidades" o selecciona cualquiera de las 3 hojas caóticas arriba.'
                    : 'Click "Normalize Columns & Units" or pick any of the 3 messy pharmacy sheets above.'}
                </div>
              ) : (
                <div className="mt-2 space-y-2.5">
                  <div className="font-code flex flex-wrap gap-2 text-xs text-[var(--a-muted)]">
                    {Object.entries(sheetCols).map(([k, v]) => (
                      <span key={k} className="rounded bg-[var(--a-surface)] px-2 py-0.5">
                        {k} ← {v}
                      </span>
                    ))}
                  </div>
                  <div className="divide-y divide-[var(--a-rule)] rounded-xl border border-[var(--a-rule)] bg-[var(--a-well)] px-3.5">
                    {sheetRows.map((row, idx) => (
                      <div key={`${row.name}-${idx}`} className="py-2.5">
                        <p className="text-sm font-semibold text-[var(--a-ink)]">{row.name}</p>
                        <p className="text-xs text-[var(--a-muted)]">{row.notes}</p>
                        <p className="font-code mt-1 text-xs text-[var(--a-accent-text)]">
                          {row.boxes} cjs (×{row.pillsPerBox}) + {row.looseBlisters} bl · U $
                          {row.priceUnit.toFixed(2)} | B ${row.priceBlister.toFixed(2)} | C $
                          {row.priceBox.toFixed(2)}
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
