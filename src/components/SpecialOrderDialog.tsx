'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Crosshair,
  MapPin,
  MessageCircle,
  PackageSearch,
} from 'lucide-react';
import { useAppState, type SpecialOrderRequest } from '@/context/AppStateContext';
import {
  DELIVERY_DESTINATIONS,
  getDestName,
  projectWesternSv,
  unprojectWesternSv,
  type Coordinates,
} from '@/lib/geo-delivery';
import { enrichEnglishGenericName } from '@/lib/med-localization';
import { NativeDialog } from './NativeDialog';

const QUICK_EXAMPLES = [
  {
    medEs: 'Escitalopram 10 mg — Antidepresivo',
    medEn: 'Escitalopram 10 mg [Lexapro] — Antidepressant',
    price: 44,
    destId: 'ataco-pueblo',
    indEs: 'Continuidad de tratamiento diario durante viaje; farmacia del pueblo no mantiene stock de $44.',
    indEn: 'Ongoing daily prescription continuity while visiting; small town pharmacy does not stock $44 boxes.',
  },
  {
    medEs: 'Sertralina 50 mg (Caja ×30)',
    medEn: 'Sertraline 50 mg [Zoloft] (Box ×30)',
    price: 38,
    destId: 'juayua-centro',
    indEs: 'Ansiedad y depresión; ¿es posible conseguirlo y enviarlo a domicilio?',
    indEn: 'Anxiety & depression management; is it possible to source and deliver to my address?',
  },
  {
    medEs: 'Inhalador Budesonida / Formoterol 160 mcg',
    medEn: 'Budesonide / Formoterol 160 mcg Inhaler [Symbicort]',
    price: 48,
    destId: 'apaneca-pueblo',
    indEs: 'Asma bronquial en zona fría de montaña; necesito saber cuánto tarda.',
    indEn: 'Bronchial asthma in cool mountain climate; need to know price and delivery ETA.',
  },
];

export function SpecialOrderDialog() {
  const {
    lang,
    specialOrderOpen,
    specialOrderPrefill,
    closeSpecialOrder,
    addSpecialOrder,
    openWhatsAppSim,
    showToast,
  } = useAppState();
  const isEs = lang === 'es';

  const [medicine, setMedicine] = useState('');
  const [selectedDestId, setSelectedDestId] = useState('ataco-pueblo');
  const [pinCoords, setPinCoords] = useState<Coordinates>({ lat: 13.8703, lng: -89.8486 });
  const [locationNote, setLocationNote] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [hasPrescription, setHasPrescription] = useState(true);
  const [submitted, setSubmitted] = useState<SpecialOrderRequest | null>(null);

  useEffect(() => {
    if (specialOrderPrefill) {
      setMedicine(specialOrderPrefill);
    }
  }, [specialOrderPrefill]);

  const activeDest =
    DELIVERY_DESTINATIONS.find((d) => d.id === selectedDestId) || DELIVERY_DESTINATIONS[0];

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      showToast(isEs ? 'Toca el mapa para fijar tu pin.' : 'Tap the map below to drop your pin.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: Math.round(pos.coords.latitude * 10000) / 10000,
          lng: Math.round(pos.coords.longitude * 10000) / 10000,
        };
        setPinCoords(coords);
        setLocationNote(
          isEs
            ? `GPS compartido (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`
            : `Shared GPS (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`
        );
      },
      () => {
        showToast(
          isEs
            ? 'Toca el mapa abajo para colocar tu pin GPS.'
            : 'Tap anywhere on the mini-map below to drop your pin.'
        );
      }
    );
  };

  const handleMiniMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 320;
    const y = ((e.clientY - rect.top) / rect.height) * 180;
    const coords = unprojectWesternSv(x, y, 320, 180);
    setPinCoords(coords);
    setLocationNote(
      isEs
        ? `Pin GPS (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`
        : `Dropped GPS Pin (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!medicine.trim()) return;

    const id = `ESP-${Math.floor(500 + Math.random() * 499)}`;
    const estPrice = /escitalopram|lexapro|sertral|inhal|budeson/i.test(medicine) ? 45 : 28;
    const locLabelEs = locationNote.trim()
      ? `${activeDest.name} — ${locationNote.trim()}`
      : activeDest.name;
    const locLabelEn = locationNote.trim()
      ? `${activeDest.nameEn} — ${locationNote.trim()}`
      : activeDest.nameEn;

    const trimmedMed = medicine.trim();
    const matchedQuick = QUICK_EXAMPLES.find(
      (ex) => ex.medEs === trimmedMed || ex.medEn === trimmedMed
    );
    const medicineEs = matchedQuick ? matchedQuick.medEs : trimmedMed;
    const medicineEn = matchedQuick ? matchedQuick.medEn : enrichEnglishGenericName(trimmedMed);

    const newReq: SpecialOrderRequest = {
      id,
      createdAtEs: 'Ahora mismo',
      createdAtEn: 'Just now',
      medicineEs,
      medicineEn,
      estimatedPriceUsd: estPrice,
      locationEs: locLabelEs,
      locationEn: locLabelEn,
      coords: pinCoords,
      symptomsEs:
        matchedQuick && (symptoms.trim() === matchedQuick.indEn || symptoms.trim() === matchedQuick.indEs)
          ? matchedQuick.indEs
          : symptoms.trim() || 'Consulta de disponibilidad y entrega bajo pedido sin viaje en bus.',
      symptomsEn:
        matchedQuick && (symptoms.trim() === matchedQuick.indEn || symptoms.trim() === matchedQuick.indEs)
          ? matchedQuick.indEn
          : symptoms.trim() || 'On-demand availability & delivery inquiry without taking a bus trip.',
      hasPrescription,
      sourcedFromEs: pinCoords.lat > 13.84 ? 'Distribuidora Santa Ana' : 'Mayorista Sonsonate',
      sourcedFromEn: pinCoords.lat > 13.84 ? 'Santa Ana Specialty Hub' : 'Sonsonate Wholesale Hub',
      etaLabelEs: 'Hoy 4:30 PM o mañana 10:00 AM (relevo regional)',
      etaLabelEn: 'Today 4:30 PM or tomorrow 10:00 AM (regional relay)',
      status: 'quoted',
    };

    addSpecialOrder(newReq);
    setSubmitted(newReq);
    showToast(
      isEs
        ? `Encargo ${id} enviado a la cola de Diego (Orquestador).`
        : `Special order ${id} sent to Diego’s Orchestrator queue.`
    );
  };

  const pinPt = projectWesternSv(pinCoords, 320, 180);

  return (
    <NativeDialog
      open={specialOrderOpen}
      onClose={() => {
        closeSpecialOrder();
        setSubmitted(null);
      }}
      title={
        isEs
          ? 'Encargo Especial (Medicina Fuera de Stock)'
          : 'Special Order (Out-of-Stock / Specialty Inquiry)'
      }
      subtitle={
        isEs
          ? '¿No está en el estante del pueblo? Comparte tu pin GPS y síntomas: Diego cotiza con Santa Ana o Sonsonate sin que tu farmacia local arriesgue capital.'
          : 'Not on a small town shelf? Drop your GPS pin and symptoms — Diego sources it on demand from Santa Ana or Sonsonate without small pharmacies carrying dead stock.'
      }
    >
      {submitted ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--a-accent)]/30 bg-[var(--a-blue-soft)] p-5">
            <p className="flex items-center gap-2 text-base font-semibold text-[var(--a-accent-text)]">
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>
                {isEs
                  ? `Consulta ${submitted.id} recibida por el Orquestador`
                  : `Inquiry ${submitted.id} received by Diego’s Orchestrator`}
              </span>
            </p>
            <p className="mt-2 text-sm text-[var(--a-ink)]">
              <strong>{isEs ? submitted.medicineEs : submitted.medicineEn}</strong> ·{' '}
              <span className="font-num font-semibold text-[var(--a-leaf-text)]">
                ~${submitted.estimatedPriceUsd} USD
              </span>
            </p>
            <p className="mt-1 text-sm text-[var(--a-muted)]">
              {isEs
                ? `Fuente sugerida: ${submitted.sourcedFromEs} · Tiempo estimado: ${submitted.etaLabelEs}`
                : `Sourced via: ${submitted.sourcedFromEn} · Estimated ETA: ${submitted.etaLabelEn}`}
            </p>
            <p className="mt-2 rounded-xl bg-[var(--a-yellow-soft)] px-3 py-2 text-xs text-[var(--a-yellow-ink)]">
              {isEs
                ? 'Esta consulta ya aparece en vivo en "Diego · Orquestador", "Vista Farmacia" (demanda regional) y el mapa de calor de "Médico y Clínica".'
                : 'This request is now live inside “Diego · Orchestrator”, “Pharmacy View” (regional demand), and the “Doctor & Clinic” heat map.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              closeSpecialOrder();
              setSubmitted(null);
              openWhatsAppSim({
                titleEs: `Encargo Especial ${submitted.id} · WhatsApp Demo`,
                titleEn: `Special Order ${submitted.id} · WhatsApp Demo`,
                customerMessageEs: `Hola, necesito preguntar si pueden conseguir ${submitted.medicineEs}. Mi ubicación es ${submitted.locationEs}. Indicaciones: ${submitted.symptomsEs}. ¿Cuánto tardaría y pueden enviarlo?`,
                customerMessageEn: `Hi, I’d like to ask if you can source ${submitted.medicineEn}. My pin is ${submitted.locationEn}. Indications: ${submitted.symptomsEn}. How long would it take and can you deliver it?`,
                botReplyEs: `¡Recibido! Verificamos con nuestra red de distribuidores en ${submitted.sourcedFromEs}. Precio estimado: ~$${submitted.estimatedPriceUsd} + envío $2. Tiempo de entrega: ${submitted.etaLabelEs}.`,
                botReplyEn: `Got it! Checked our regional relay at ${submitted.sourcedFromEn}. Estimated price: ~$${submitted.estimatedPriceUsd} + $2 courier. Delivery window: ${submitted.etaLabelEn}.`,
                diegoNoteEs: `Hola, soy Diego desde Salcoatitán. Te lo reservo en el despacho de hoy sin que tengas que viajar en bus. ¿Confirmamos con pago USD o Bitcoin?`,
                diegoNoteEn: `Hey, Diego here in Salcoatitán. I can reserve this on today’s regional relay so you don’t need a bus ride. Want to confirm with USD or Bitcoin?`,
              });
            }}
            className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--a-leaf)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--a-leaf-hover)]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>
              {isEs ? 'Ver respuesta en Simulador WhatsApp' : 'Preview reply in WhatsApp Demo'}
            </span>
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Quick 1-tap examples */}
          <div>
            <p className="text-xs font-semibold text-[var(--a-muted)]">
              {isEs ? 'Ejemplos rápidos (medicinas caras que pueblos no cargan):' : 'Quick examples (expensive items small pharmacies cannot carry):'}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {QUICK_EXAMPLES.map((ex) => (
                <button
                  key={ex.medEn}
                  type="button"
                  onClick={() => {
                    setMedicine(isEs ? ex.medEs : ex.medEn);
                    setSelectedDestId(ex.destId);
                    const d = DELIVERY_DESTINATIONS.find((x) => x.id === ex.destId);
                    if (d) setPinCoords(d.coords);
                    setSymptoms(isEs ? ex.indEs : ex.indEn);
                  }}
                  className="min-h-[44px] cursor-pointer rounded-full border border-[var(--a-yellow-border)] bg-[var(--a-yellow-soft)] px-3.5 py-1.5 text-left text-xs font-semibold text-[var(--a-yellow-ink)] transition-colors hover:bg-[var(--a-yellow)]"
                >
                  {isEs ? ex.medEs : ex.medEn} (~${ex.price})
                </button>
              ))}
            </div>
          </div>

          {/* Step 1: Medicine / Question */}
          <div>
            <label htmlFor="so-med" className="block text-sm font-semibold text-[var(--a-ink)]">
              {isEs ? '1. ¿Qué medicina o tratamiento necesitas?' : '1. What medicine or specialty item do you need?'}
            </label>
            <input
              id="so-med"
              type="text"
              required
              value={medicine}
              onChange={(e) => setMedicine(e.target.value)}
              placeholder={
                isEs
                  ? 'Ej: Escitalopram 10 mg, Sertralina, Inhalador, marca específica...'
                  : 'e.g. Escitalopram 10 mg, Sertraline, Inhaler, specific brand...'
              }
              className="mt-1.5 h-11 w-full rounded-xl border border-[var(--a-rule)] bg-[var(--a-surface)] px-4 text-sm text-[var(--a-ink)]"
            />
          </div>

          {/* Step 2: Share Location / Drop Pin */}
          <div className="space-y-2.5 rounded-2xl border border-[var(--a-rule)] bg-[var(--a-surface)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="so-dest" className="text-sm font-semibold text-[var(--a-ink)]">
                {isEs ? '2. Comparte tu ubicación o deja un pin GPS' : '2. Share your location or drop a GPS pin'}
              </label>
              <button
                type="button"
                onClick={handleUseGps}
                className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--a-accent-fill)] px-3.5 text-xs font-semibold text-white"
              >
                <Crosshair className="h-4 w-4" aria-hidden="true" />
                <span>{isEs ? 'Compartir mi GPS' : 'Share My GPS'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <select
                  id="so-dest"
                  value={selectedDestId}
                  onChange={(e) => {
                    setSelectedDestId(e.target.value);
                    const found = DELIVERY_DESTINATIONS.find((d) => d.id === e.target.value);
                    if (found) setPinCoords(found.coords);
                  }}
                  className="h-11 w-full rounded-xl border border-[var(--a-rule)] bg-[var(--a-well)] px-3 text-sm font-medium text-[var(--a-ink)]"
                >
                  {DELIVERY_DESTINATIONS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {getDestName(d, lang)}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={locationNote}
                  onChange={(e) => setLocationNote(e.target.value)}
                  placeholder={
                    isEs
                      ? 'Hotel, caserío o referencia (opcional)'
                      : 'Hotel, neighborhood, or landmark (optional)'
                  }
                  className="h-11 w-full rounded-xl border border-[var(--a-rule)] bg-[var(--a-well)] px-3 text-sm text-[var(--a-ink)]"
                />
                <p className="font-num text-xs text-[var(--a-muted)]">
                  Pin: {pinCoords.lat.toFixed(4)}° N, {Math.abs(pinCoords.lng).toFixed(4)}° W
                </p>
              </div>

              {/* Tap-to-drop Western El Salvador Mini Pin Map */}
              <div className="overflow-hidden rounded-xl border border-[var(--a-rule)] bg-[#FCFAF6]">
                <svg
                  viewBox="0 0 320 180"
                  onClick={handleMiniMapClick}
                  role="img"
                  aria-label={isEs ? 'Toca para colocar tu pin en Occidente' : 'Tap to drop your pin in Western El Salvador'}
                  className="h-36 w-full cursor-crosshair"
                >
                  <rect width="320" height="180" fill="#F6F1E8" />
                  <path d="M 0 138 Q 140 165, 320 148 L 320 180 L 0 180 Z" fill="#CDEBE4" />
                  <text x="16" y="168" fontSize="11" fill="#0D6B64" fontWeight="600">
                    {isEs ? 'Costa Occidental · Acajutla' : 'Pacific Coast · Acajutla'}
                  </text>
                  <text x="225" y="28" fontSize="11" fill="#2A2420" fontWeight="600">
                    Santa Ana
                  </text>
                  <text x="140" y="88" fontSize="11" fill="#0F766E" fontWeight="700">
                    Salcoatitán
                  </text>
                  <text x="40" y="64" fontSize="11" fill="#2A2420" fontWeight="600">
                    Ataco / Ahuachapán
                  </text>
                  <circle cx={pinPt.x} cy={pinPt.y} r="10" fill="#3F7A2E" fillOpacity="0.24" />
                  <circle cx={pinPt.x} cy={pinPt.y} r="5.5" fill="#3F7A2E" stroke="#FFFFFF" strokeWidth="2" />
                </svg>
              </div>
            </div>
          </div>

          {/* Step 3: Indications / Symptoms */}
          <div>
            <label htmlFor="so-sym" className="block text-sm font-semibold text-[var(--a-ink)]">
              {isEs
                ? '3. Síntomas o indicaciones médicas que presentas'
                : '3. Indications or symptoms you are experiencing'}
            </label>
            <textarea
              id="so-sym"
              rows={3}
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder={
                isEs
                  ? 'Describe tus síntomas, dosis habitual o si tienes receta médica...'
                  : 'Describe your symptoms, usual dosage, or prescription details...'
              }
              className="mt-1.5 w-full rounded-xl border border-[var(--a-rule)] bg-[var(--a-surface)] p-3 text-sm text-[var(--a-ink)]"
            />
            <label className="mt-2 inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm text-[var(--a-ink)]">
              <input
                type="checkbox"
                checked={hasPrescription}
                onChange={(e) => setHasPrescription(e.target.checked)}
                className="h-5 w-5 accent-[var(--a-accent)]"
              />
              <span>
                {isEs
                  ? 'Tengo receta o indicación médica previa (foto lista para enviar)'
                  : 'I have an existing prescription or doctor indication (photo ready)'}
              </span>
            </label>
          </div>

          <button
            type="submit"
            className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--a-leaf)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--a-leaf-hover)]"
          >
            <PackageSearch className="h-4 w-4" aria-hidden="true" />
            <span>
              {isEs
                ? 'Enviar consulta: ¿Es posible conseguirlo y enviármelo?'
                : 'Send Special Order Inquiry: Price, ETA & Delivery'}
            </span>
          </button>
          <p className="flex items-center justify-center gap-1.5 text-xs text-[var(--a-muted)]">
            <MapPin className="h-3.5 w-3.5 text-[var(--a-accent)]" aria-hidden="true" />
            <span>
              {isEs
                ? 'Sin compromiso: Diego verifica disponibilidad en Occidente antes de cobrar.'
                : 'No upfront obligation: Diego checks Western El Salvador hubs before confirming.'}
            </span>
          </p>
        </form>
      )}
    </NativeDialog>
  );
}
