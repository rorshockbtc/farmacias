'use client';

import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  Lock,
  MapPin,
  Minus,
  PackageSearch,
  Pencil,
  Plus,
  RotateCcw,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { getPharmacyName, getPharmacyShortName, PHARMACY_NETWORK } from '@/lib/geo-delivery';
import { enrichEnglishGenericName, getShortUnitLabels } from '@/lib/med-localization';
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
    labelEn: 'Supplements + Hydroxyzine [Atarax]',
    captionEs: 'Melatonina, Vit D3, Magnesio, Yodo e Hidroxizina',
    captionEn: 'Melatonin, Vit D3, Magnesium, Iodine & Atarax',
  },
  {
    id: 'otc-gastro',
    image: '/images/shelf-otc-gastro.jpg',
    labelEs: 'Estante Gripe, Estómago y Crema',
    labelEn: 'Cold, Gastro & Cream Shelf',
    captionEs: 'Antigripal, Suero Oral, Bismuto y Antihemorroidal',
    captionEn: 'Cold/Flu [DayQuil], Pedialyte, Pepto-Bismol & Prep H',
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
    itemEs: 'Melatonina 5 mg + Bisglicinato de Magnesio',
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
    itemEn: 'Oral Rehydration [Pedialyte] + Bismuth [Pepto-Bismol]',
    zoneEs: 'Salcoatitán, Santa Catarina y Sonsonate Norte',
    zoneEn: 'Salcoatitán, Santa Catarina & Sonsonate Norte',
    velocityEs: '68 unidades / semana',
    velocityEn: '68 units / week',
    carryNoteEs: 'Esencial en temporada húmeda',
    carryNoteEn: 'Essential seasonal demand',
  },
  {
    itemEs: 'Hidroxizina 25 mg (Atarax) · Fraccionado',
    itemEn: 'Hydroxyzine 25 mg [Atarax / Vistaril] · Fractional',
    zoneEs: 'Salcoatitán, Juayúa y Ahuachapán',
    zoneEn: 'Salcoatitán, Juayúa & Ahuachapán',
    velocityEs: '19 blísters / semana',
    velocityEn: '19 blisters / week',
    carryNoteEs: 'Alta urgencia · venta segura por blíster',
    carryNoteEn: 'High urgency · reliable blister sales',
  },
  {
    itemEs: 'Antidepresivos SSRI / Inhaladores ($40–$50)',
    itemEn: 'Antidepressants [Lexapro / Zoloft] & Inhalers [Symbicort]',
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
    dbConnected,
    inventory,
    adjustStock,
    saveProductPrices,
    shelfScans,
    recordShelfScan,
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

  // Inline price editing state
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [draftUnit, setDraftUnit] = useState('');
  const [draftBlister, setDraftBlister] = useState('');
  const [draftBox, setDraftBox] = useState('');

  // Messy spreadsheet state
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
      const items = data.items || [];
      setDetectedItems(items);
      setScanMode(data.mode || 'local-first');
      await recordShelfScan({
        fallbackPhotoUrl: imgUrl,
        pharmacyId: selectedPharmacyId,
        itemsDetected: items.length,
        engineMode: data.mode || 'local-first',
        extractedItems: items,
      });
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
        const items = data.items || [];
        const engineLabel = data.mode === 'gemini' ? 'ai-vision' : 'local-first';
        setDetectedItems(items);
        setScanMode(engineLabel);

        // Upload real smartphone photo to storage bucket 'shelf-photos'
        await recordShelfScan({
          file,
          fallbackPhotoUrl: dataUrl,
          pharmacyId: selectedPharmacyId,
          itemsDetected: items.length,
          engineMode: engineLabel,
          extractedItems: items,
        });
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
        ? `${products.length} medicamentos guardados en ${shortName}.`
        : `${products.length} medicines saved for ${shortName}.`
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
                ? 'Inventario móvil por foto y control de sucursal'
                : 'Mobile shelf inventory & branch stock control'}
            </h1>
            <p className="mt-2 max-w-[65ch] text-base text-[var(--a-muted)]">
              {isEs
                ? 'Ajusta cajas, edita precios o toma una foto a tus estantes desde el celular. Cada cambio se actualiza al instante en toda la red occidental.'
                : 'Adjust boxes, update prices, or snap a shelf photo from your phone. Every update syncs immediately across the regional network.'}
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 rounded-2xl border border-[var(--a-rule)] bg-[var(--a-surface)] p-3.5 md:items-end">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-[var(--a-leaf-text)]">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                {isEs ? 'IMS bilingüe ($10/mes · abierto)' : 'Bilingual IMS ($10/mo · open)'}
              </span>
              {dbConnected ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--a-sage-soft)] px-2.5 py-0.5 text-[var(--a-sage)]">
                  <Database className="h-3.5 w-3.5" aria-hidden="true" />
                  {isEs ? 'Sincronizado' : 'Live sync'}
                </span>
              ) : null}
            </div>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-4 text-xs font-semibold text-[var(--a-ink)] hover:border-[var(--a-accent)]"
            >
              <RotateCcw className="h-4 w-4 text-[var(--a-accent)]" aria-hidden="true" />
              <span>{isEs ? 'Actualizar inventario' : 'Refresh inventory'}</span>
            </button>
          </div>
        </div>

        {/* Mobile Smartphone Camera Upload Card */}
        <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-[var(--a-accent)]/25 bg-[var(--a-blue-soft)]/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--a-accent-fill)] text-white">
              <Camera className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-semibold text-[var(--a-ink)]">
                {isEs
                  ? 'Pruébalo ahora mismo con la cámara de tu teléfono'
                  : 'Try it right now with your phone camera'}
              </p>
              <p className="text-sm text-[var(--a-ink)]/80">
                {isEs
                  ? 'Toma una foto de tu estante y leemos automáticamente cajas, dosis y precios en segundos.'
                  : 'Snap a photo of your shelf and we automatically extract boxes, dosages, and unit prices in seconds.'}
              </p>
            </div>
          </div>

          <label className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--a-accent-fill)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--a-accent-fill-hover)]">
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

        {/* Branch Selector */}
        <div className="mt-6 flex flex-col gap-3 border-b border-[var(--a-rule)] pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <MapPin className="h-5 w-5 shrink-0 text-[var(--a-accent)]" aria-hidden="true" />
            <div>
              <label htmlFor="ims-pharmacy-pin" className="block text-sm font-semibold text-[var(--a-ink)]">
                {isEs ? 'Sucursal o farmacia activa' : 'Active pharmacy or clinic branch'}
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

        {/* PART A: Live Branch Stock & Price Editor (Real Mobile CRUD persisted to Supabase!) */}
        <div className="mt-8 border-b border-[var(--a-rule)] pb-10">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--a-ink)] sm:text-2xl">
                {isEs
                  ? `A. Control de Existencias y Precios en Vivo — ${getPharmacyShortName(selectedPharmacy, lang)}`
                  : `A. Live Branch Stock & Price Editor — ${getPharmacyShortName(selectedPharmacy, lang)}`}
              </h2>
              <p className="mt-1 text-sm text-[var(--a-muted)]">
                {isEs
                  ? 'Toca − o + para ajustar existencias o edita precios al instante. Cada cambio se guarda en vivo.'
                  : 'Tap − or + to adjust branch stock or edit prices inline. Every change saves immediately.'}
              </p>
            </div>
          </div>

          <div className="mt-4 divide-y divide-[var(--a-rule)] rounded-2xl border border-[var(--a-rule)] bg-[var(--a-well)] px-4">
            {inventory.map((prod) => {
              const entry = prod.stockByPharmacy.find((s) => s.pharmacyId === selectedPharmacyId);
              const boxes = entry?.boxesInStock ?? 0;
              const blisters = entry?.looseBlisters ?? 0;
              const isEditing = editingPriceId === prod.id;

              return (
                <div
                  key={prod.id}
                  data-testid={`stock-row-${prod.id}`}
                  className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[var(--a-ink)]">
                      {isEs ? prod.nameEs : prod.nameEn}
                    </p>
                    <p className="font-num mt-0.5 text-xs text-[var(--a-muted)]">
                      {getShortUnitLabels(prod, lang).unit} ${prod.priceUnit.toFixed(2)} ·{' '}
                      {getShortUnitLabels(prod, lang).blister} ${prod.priceBlister.toFixed(2)} ·{' '}
                      {getShortUnitLabels(prod, lang).box} ${prod.priceBox.toFixed(2)}
                    </p>

                    {isEditing ? (
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          await saveProductPrices(
                            prod.id,
                            Number(draftUnit) || prod.priceUnit,
                            Number(draftBlister) || prod.priceBlister,
                            Number(draftBox) || prod.priceBox
                          );
                          setEditingPriceId(null);
                        }}
                        className="mt-2.5 flex flex-wrap items-center gap-2"
                      >
                        <input
                          type="number"
                          step="0.05"
                          value={draftUnit}
                          onChange={(e) => setDraftUnit(e.target.value)}
                          aria-label={isEs ? 'Precio unidad' : 'Unit price'}
                          className="font-num h-11 w-24 rounded-lg border border-[var(--a-rule)] bg-[var(--a-surface)] px-2.5 text-xs"
                        />
                        <input
                          type="number"
                          step="0.05"
                          value={draftBlister}
                          onChange={(e) => setDraftBlister(e.target.value)}
                          aria-label={isEs ? 'Precio blíster' : 'Blister price'}
                          className="font-num h-11 w-24 rounded-lg border border-[var(--a-rule)] bg-[var(--a-surface)] px-2.5 text-xs"
                        />
                        <input
                          type="number"
                          step="0.25"
                          value={draftBox}
                          onChange={(e) => setDraftBox(e.target.value)}
                          aria-label={isEs ? 'Precio caja' : 'Box price'}
                          className="font-num h-11 w-24 rounded-lg border border-[var(--a-rule)] bg-[var(--a-surface)] px-2.5 text-xs"
                        />
                        <button
                          type="submit"
                          className="h-11 cursor-pointer rounded-full bg-[var(--a-accent-fill)] px-4 text-xs font-semibold text-white"
                        >
                          {isEs ? 'Guardar' : 'Save'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingPriceId(null)}
                          className="h-11 cursor-pointer rounded-full border border-[var(--a-rule)] px-3 text-xs text-[var(--a-muted)]"
                        >
                          {isEs ? 'Cancelar' : 'Cancel'}
                        </button>
                      </form>
                    ) : null}
                  </div>

                  {/* Mobile-Friendly Box & Blister Steppers */}
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5 rounded-full border border-[var(--a-rule)] bg-[var(--a-surface)] p-1">
                      <span className="pl-2.5 text-xs font-semibold text-[var(--a-muted)]">
                        {isEs ? 'Cajas' : 'Boxes'}
                      </span>
                      <button
                        type="button"
                        aria-label={
                          isEs ? `Reducir cajas de ${prod.nameEs}` : `Decrease boxes for ${prod.nameEn}`
                        }
                        onClick={() => adjustStock(prod.id, selectedPharmacyId, -1, 0)}
                        className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[var(--a-well)] text-[var(--a-ink)] hover:bg-[var(--a-blue-soft)]"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span
                        data-testid={`boxes-count-${prod.id}`}
                        className="font-num min-w-[28px] text-center text-sm font-bold text-[var(--a-accent-text)]"
                      >
                        {boxes}
                      </span>
                      <button
                        type="button"
                        aria-label={
                          isEs ? `Aumentar cajas de ${prod.nameEs}` : `Increase boxes for ${prod.nameEn}`
                        }
                        onClick={() => adjustStock(prod.id, selectedPharmacyId, 1, 0)}
                        className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[var(--a-accent-fill)] text-white hover:bg-[var(--a-accent-fill-hover)]"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5 rounded-full border border-[var(--a-rule)] bg-[var(--a-surface)] p-1">
                      <span className="pl-2.5 text-xs font-semibold text-[var(--a-muted)]">
                        {isEs ? 'Blíst.' : 'Blist.'}
                      </span>
                      <button
                        type="button"
                        aria-label={
                          isEs ? `Reducir blísters de ${prod.nameEs}` : `Decrease blisters for ${prod.nameEn}`
                        }
                        onClick={() => adjustStock(prod.id, selectedPharmacyId, 0, -1)}
                        className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[var(--a-well)] text-[var(--a-ink)] hover:bg-[var(--a-blue-soft)]"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span className="font-num min-w-[28px] text-center text-sm font-bold text-[var(--a-ink)]">
                        {blisters}
                      </span>
                      <button
                        type="button"
                        aria-label={
                          isEs ? `Aumentar blísters de ${prod.nameEs}` : `Increase blisters for ${prod.nameEn}`
                        }
                        onClick={() => adjustStock(prod.id, selectedPharmacyId, 0, 1)}
                        className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[var(--a-well)] text-[var(--a-ink)] ring-1 ring-[var(--a-accent)]/40 hover:bg-[var(--a-blue-soft)]"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingPriceId(prod.id);
                        setDraftUnit(prod.priceUnit.toFixed(2));
                        setDraftBlister(prod.priceBlister.toFixed(2));
                        setDraftBox(prod.priceBox.toFixed(2));
                      }}
                      className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--a-rule)] bg-[var(--a-surface)] px-3.5 text-xs font-semibold text-[var(--a-ink)] hover:border-[var(--a-accent)]"
                    >
                      <Pencil className="h-3.5 w-3.5 text-[var(--a-accent)]" aria-hidden="true" />
                      <span>{isEs ? 'Precios' : 'Prices'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* PART B: Phone Camera Shelf Vision Scanner + Uploaded Scan History */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="font-display text-xl font-semibold text-[var(--a-ink)] sm:text-2xl">
              {isEs ? 'B. Escáner de Estantes por Foto' : 'B. Photo Shelf Scanner'}
            </h2>
            <p className="mt-1 text-sm text-[var(--a-muted)]">
              {isEs
                ? 'Toca cualquiera de las 3 fotos de ejemplo o sube una desde tu celular para extraer tu inventario.'
                : 'Tap any of the 3 sample shelf photos below or upload from your phone to scan stock automatically.'}
            </p>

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
                        ? 'border-[var(--a-accent)] bg-[var(--a-well)] ring-2 ring-[var(--a-accent)]'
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

            <div className="relative mt-4 overflow-hidden rounded-2xl border border-[var(--a-rule)] bg-[#2A2420]">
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
                  className="pointer-events-none absolute rounded-md border-2 border-[#F2B33D] bg-[#0F766E]/25"
                >
                  <span className="font-num inline-block max-w-full truncate rounded-br bg-[#0F766E] px-1.5 py-0.5 text-xs font-bold text-white">
                    #{idx + 1} · {Math.round(det.confidence * 100)}%
                  </span>
                </div>
              ))}
              {scanning ? (
                <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-white">
                  <div className="flex items-center gap-2 rounded-full bg-[var(--a-accent-fill)] px-5 py-3 text-sm font-semibold">
                    <span>
                      {isEs ? 'Leyendo etiquetas con IA Vision...' : 'Reading labels with AI Vision...'}
                    </span>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Recent Shelf Scans Strip */}
            {shelfScans.length > 0 ? (
              <div className="mt-4 rounded-xl border border-[var(--a-rule)] bg-[var(--a-surface)] p-3.5">
                <p className="text-xs font-semibold text-[var(--a-ink)]">
                  {isEs
                    ? `Fotos recientes de estante (${shelfScans.length})`
                    : `Recent shelf photos (${shelfScans.length})`}
                </p>
                <div className="mt-2.5 flex gap-2.5 overflow-x-auto pb-1">
                  {shelfScans.slice(0, 6).map((sc) => (
                    <div
                      key={sc.id}
                      className="flex w-36 shrink-0 flex-col overflow-hidden rounded-lg border border-[var(--a-rule)] bg-[var(--a-well)]"
                    >
                      <img
                        src={sc.photoUrl}
                        alt={isEs ? 'Foto guardada del estante' : 'Saved pharmacy shelf photo'}
                        className="h-16 w-full object-cover"
                      />
                      <div className="p-2 text-xs">
                        <p className="font-num font-semibold text-[var(--a-ink)]">
                          {sc.itemsDetected} {isEs ? 'ítems' : 'items'}
                        </p>
                        <p className="truncate text-[var(--a-muted)]">{sc.createdAtLabel}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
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
                    ? isEs
                      ? scanMode === 'ai-vision'
                        ? 'Lectura automática por foto'
                        : 'Lectura guiada verificada'
                      : scanMode === 'ai-vision'
                        ? 'Automated photo scan'
                        : 'Verified guided scan'
                    : isEs
                      ? 'Toca una foto de ejemplo o toma una con tu teléfono.'
                      : 'Tap any sample shelf or take a live phone photo.'}
                </p>
              </div>
              {detectedItems.length > 0 ? (
                <button
                  type="button"
                  onClick={() => publishDetectedItems(detectedItems, 'shelf-photo-ai')}
                  className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--a-accent-fill)] px-4 text-xs font-semibold text-white hover:bg-[var(--a-accent-fill-hover)]"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>{isEs ? 'Guardar en inventario' : 'Save to inventory'}</span>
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
                  className="mt-4 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[var(--a-accent-fill)] px-5 text-xs font-semibold text-white"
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
                      <span className="font-num shrink-0 rounded-full bg-[var(--a-blue-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--a-accent-text)]">
                        {Math.round(item.confidence * 100)}%
                      </span>
                    </div>
                    <div className="font-num mt-2 flex flex-wrap gap-3 text-xs text-[var(--a-ink)]">
                      <span>
                        {item.boxes} {isEs ? 'cajas' : 'boxes'} (×{item.pillsPerBox}) + {item.looseBlisters}{' '}
                        {isEs ? 'blísters' : 'blisters'}
                      </span>
                      <span className="font-semibold text-[var(--a-accent-text)]">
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
                    className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--a-accent-fill)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--a-accent-fill-hover)]"
                  >
                    <span>
                      {isEs
                        ? 'Guardar y ver en tienda →'
                        : 'Save & view in customer shop →'}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* PART C: Regional Best-Sellers & Zero Inventory Carry Risk */}
        <div className="mt-12 border-t border-[var(--a-rule)] pt-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--a-leaf-soft)] px-3 py-1 text-xs font-semibold text-[var(--a-leaf-text)]">
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isEs
                ? 'Inteligencia de Demanda · Cero Riesgo de Inventario Muerto'
                : 'Regional Demand Intelligence · Zero Dead-Stock Risk'}
            </span>
          </span>
          <h2 className="font-display mt-2 text-2xl font-semibold text-[var(--a-ink)]">
            {isEs
              ? 'C. Qué se vende bien en Occidente sin inmovilizar $40–$50 por caja'
              : 'C. What sells fast across Western El Salvador without tying up $40–$50/box'}
          </h2>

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
                  <p className="mt-1 text-xs font-medium text-[var(--a-accent-text)]">
                    {isEs ? row.zoneEs : row.zoneEn}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--a-muted)]">
                    {isEs ? row.carryNoteEs : row.carryNoteEn}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[var(--a-leaf)]/20 bg-[var(--a-leaf-soft)]/55 p-4 lg:col-span-5">
              <p className="flex items-center gap-2 text-sm font-bold text-[var(--a-leaf-text)]">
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
                      <span className="font-num shrink-0 rounded-full bg-[var(--a-leaf)] px-2 py-0.5 text-xs font-bold text-white">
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

        {/* PART D: Wildly Messy Spreadsheet Connector */}
        <div className="mt-12 border-t border-[var(--a-rule)] pt-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display flex items-center gap-2 text-xl font-semibold text-[var(--a-ink)] sm:text-2xl">
                <FileSpreadsheet className="h-5 w-5 text-[var(--a-accent)]" aria-hidden="true" />
                <span>
                  {isEs
                    ? 'D. Conector Inteligente de Hojas de Cálculo Desordenadas'
                    : 'D. Intelligent Messy Spreadsheet Normalizer'}
                </span>
              </h2>
              <p className="mt-1 max-w-[65ch] text-sm text-[var(--a-muted)]">
                {isEs
                  ? 'Cada farmacia escribe sus hojas distinto ("3 cajas de 100 + 4 blisters", comas decimales, columnas en spanglish). Prueba una muestra o sube tu propio CSV.'
                  : 'Every pharmacy formats Excel wildly differently ("3 cajas de 100 + 4 blisters", comma decimals, Spanglish headers). Try a chaotic sample or upload a CSV.'}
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
                className="mt-2.5 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[var(--a-accent-fill)] px-5 text-xs font-semibold text-white hover:bg-[var(--a-accent-fill-hover)]"
              >
                <span>{isEs ? 'Normalizar Columnas y Unidades' : 'Normalize Columns & Units'}</span>
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[var(--a-accent-text)]">
                  {isEs ? 'Listo para importar' : 'Ready to import'}
                  {sheetMode
                    ? isEs
                      ? ' · Columnas detectadas'
                      : ' · Columns mapped'
                    : ''}
                </p>
                {sheetRows.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => publishDetectedItems(sheetRows, 'spreadsheet-import')}
                    className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--a-accent-fill)] px-4 text-xs font-semibold text-white transition-colors hover:bg-[var(--a-accent-fill-hover)]"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>{isEs ? 'Importar al inventario' : 'Import to inventory'}</span>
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
                    {Object.entries(sheetCols).map(([k, v]) => {
                      const colLabelMap: Record<string, { es: string; en: string }> = {
                        name: { es: 'Medicamento', en: 'Medicine' },
                        stock: { es: 'Existencia', en: 'Stock' },
                        priceUnit: { es: 'Unidad', en: 'Unit' },
                        priceBox: { es: 'Caja', en: 'Box' },
                        aiMapped: { es: 'Mapeo inteligente', en: 'Smart mapping' },
                      };
                      const label = colLabelMap[k]
                        ? isEs
                          ? colLabelMap[k].es
                          : colLabelMap[k].en
                        : k;
                      const val = isEs
                        ? v
                        : v
                            .replace('(inferido)', '(inferred)')
                            .replace('(calculado)', '(calculated)');
                      return (
                        <span
                          key={k}
                          className="rounded-full bg-[var(--a-blue-soft)] px-2.5 py-0.5 text-[var(--a-accent-text)]"
                        >
                          {label} ← {val}
                        </span>
                      );
                    })}
                  </div>
                  <div className="divide-y divide-[var(--a-rule)] rounded-xl border border-[var(--a-rule)] bg-[var(--a-well)] px-3.5">
                    {sheetRows.map((row, idx) => (
                      <div key={`${row.name}-${idx}`} className="py-2.5">
                        <p className="text-sm font-semibold text-[var(--a-ink)]">
                          {isEs ? row.name : enrichEnglishGenericName(row.name)}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--a-muted)]">
                          {isEs ? row.notesEs || row.notes : row.notesEn || row.notes}
                        </p>
                        <p className="font-num mt-1 text-xs font-semibold text-[var(--a-accent-text)]">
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
