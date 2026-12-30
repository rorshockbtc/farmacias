'use client';

import React, { useMemo, useState } from 'react';
import {
  Activity,
  Building2,
  CheckCircle2,
  Flame,
  MessageCircle,
  Stethoscope,
} from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import {
  PHARMACY_NETWORK,
  projectWesternSv,
  type Coordinates,
} from '@/lib/geo-delivery';
import { localizeActiveIngredient, localizeTownName } from '@/lib/med-localization';

type AilmentFilter = 'all' | 'common' | 'less-common' | 'unmet-carry';

interface HeatHotspot {
  id: string;
  town: string;
  coords: Coordinates;
  commonCases: number;
  lessCommonCases: number;
  unmetSpecialCases: number;
  commonSummaryEs: string;
  commonSummaryEn: string;
  lessCommonSummaryEs: string;
  lessCommonSummaryEn: string;
  unmetSummaryEs: string;
  unmetSummaryEn: string;
}

const WESTERN_HEAT_HOTSPOTS: HeatHotspot[] = [
  {
    id: 'hs-salcoatitan',
    town: 'Salcoatitán',
    coords: { lat: 13.8333, lng: -89.7 },
    commonCases: 34,
    lessCommonCases: 14,
    unmetSpecialCases: 6,
    commonSummaryEs: 'Gripe estacional y gastroenteritis leve (Suero Oral + Antigripal)',
    commonSummaryEn: 'Seasonal cold & mild gastroenteritis (Oral Electrolytes [Pedialyte] + Cold Relief)',
    lessCommonSummaryEs: 'Ansiedad aguda (Hidroxizina / Atarax), insomnio (Melatonina) y déficit de Vit D3/Magnesio',
    lessCommonSummaryEn: 'Acute anxiety (Hydroxyzine [Atarax]), insomnia (Melatonin) & Vit D3/Magnesium gap',
    unmetSummaryEs: 'Encargos de tiroides y antidepresivos canalizados vía Diego',
    unmetSummaryEn: 'Thyroid & antidepressant refills routed on demand via Diego',
  },
  {
    id: 'hs-santa-catarina',
    town: 'Santa Catarina Masahuat',
    coords: { lat: 13.7945, lng: -89.7285 },
    commonCases: 46,
    lessCommonCases: 11,
    unmetSpecialCases: 8,
    commonSummaryEs: 'Brote agudo de fiebre y diarrea (+38% semanal) · Alerta enviada a escuelas',
    commonSummaryEn: 'Acute fever & diarrhea spike (+38% weekly) · Local school alert issued',
    lessCommonSummaryEs: 'Déficit de yodo y magnesio, hipertensión rural',
    lessCommonSummaryEn: 'Iodine & magnesium deficiency, rural blood-pressure continuity',
    unmetSummaryEs: '8 solicitudes de medicinas >$35 fuera de stock en botiquín local',
    unmetSummaryEn: '8 requests for >$35 medications unavailable at local counter',
  },
  {
    id: 'hs-juayua',
    town: 'Juayúa',
    coords: { lat: 13.8414, lng: -89.7456 },
    commonCases: 39,
    lessCommonCases: 16,
    unmetSpecialCases: 11,
    commonSummaryEs: 'Alergia al polen de café, tos y resfriados de fin de semana',
    commonSummaryEn: 'Coffee-pollen allergies, cough & highland weekend colds',
    lessCommonSummaryEs: 'Ansiedad/pánico (Hidroxizina / Atarax) y tratamientos crónicos de sueño',
    lessCommonSummaryEn: 'Anxiety/panic (Hydroxyzine [Atarax]) & ongoing sleep support',
    unmetSummaryEs: 'Sertralina 50 mg y dermatología especializada para locales y visitantes',
    unmetSummaryEn: 'Sertraline 50 mg [Zoloft] & specialty dermatology for locals and travelers',
  },
  {
    id: 'hs-apaneca',
    town: 'Apaneca',
    coords: { lat: 13.8589, lng: -89.8031 },
    commonCases: 28,
    lessCommonCases: 18,
    unmetSpecialCases: 10,
    commonSummaryEs: 'Resfriados por altura y humedad cafetalera',
    commonSummaryEn: 'High-altitude damp-weather respiratory colds',
    lessCommonSummaryEs: 'Asma bronquial (inhaladores) y migrañas',
    lessCommonSummaryEn: 'Bronchial asthma (inhalers) & migraines',
    unmetSummaryEs: 'Inhaladores Budesonida ($48) solicitados bajo pedido',
    unmetSummaryEn: 'Budesonide inhalers [Symbicort] ($48) sourced via Special Order relay',
  },
  {
    id: 'hs-ataco',
    town: 'Concepción de Ataco',
    coords: { lat: 13.8703, lng: -89.8486 },
    commonCases: 31,
    lessCommonCases: 21,
    unmetSpecialCases: 17,
    commonSummaryEs: 'Malestar estomacal del viajero y congestión nasal',
    commonSummaryEn: 'Traveler GI upset & highland nasal congestion',
    lessCommonSummaryEs: 'Antidepresivos SSRI, ansiedad y suplementos importados',
    lessCommonSummaryEn: 'SSRI antidepressants, anxiety care & imported supplements',
    unmetSummaryEs: 'Mayor volumen de encargos especiales de turistas ($40–$50/caja)',
    unmetSummaryEn: 'Highest volume of traveler $40–$50 Special Order inquiries',
  },
  {
    id: 'hs-sonsonate',
    town: 'Sonsonate',
    coords: { lat: 13.7189, lng: -89.7242 },
    commonCases: 52,
    lessCommonCases: 24,
    unmetSpecialCases: 7,
    commonSummaryEs: 'Fiebre estacional, infecciones respiratorias y deshidratación por calor',
    commonSummaryEn: 'Seasonal fever, upper-respiratory infections & heat dehydration',
    lessCommonSummaryEs: 'Control diabético, gastritis crónica y consulta ambulatoria',
    lessCommonSummaryEn: 'Diabetes management, chronic gastritis & outpatient care',
    unmetSummaryEs: 'Hub mayorista que abastece relevos hacia Sonsonate Norte y Acajutla',
    unmetSummaryEn: 'Wholesale relay hub supplying Sonsonate Norte and Acajutla',
  },
  {
    id: 'hs-acajutla',
    town: 'Acajutla (Costa)',
    coords: { lat: 13.5928, lng: -89.8275 },
    commonCases: 41,
    lessCommonCases: 15,
    unmetSpecialCases: 12,
    commonSummaryEs: 'Deshidratación, gastroenteritis costera y alergias cutáneas',
    commonSummaryEn: 'Heat dehydration, coastal GI bugs & skin allergies',
    lessCommonSummaryEs: 'Hipotiroidismo (Levotiroxina) y control cardiovascular',
    lessCommonSummaryEn: 'Hypothyroidism (Levothyroxine [Synthroid]) & cardiovascular refills',
    unmetSummaryEs: 'Alta demanda de envío costero sin viaje de 3 horas a ciudad',
    unmetSummaryEn: 'High demand for coastal delivery without a 3-hour city trip',
  },
  {
    id: 'hs-ahuachapan',
    town: 'Ahuachapán',
    coords: { lat: 13.9214, lng: -89.845 },
    commonCases: 37,
    lessCommonCases: 19,
    unmetSpecialCases: 9,
    commonSummaryEs: 'Gripe viral escolar y alergias respiratorias',
    commonSummaryEn: 'School-age viral colds & respiratory allergies',
    lessCommonSummaryEs: 'Asma pediátrica y salud mental ambulatoria',
    lessCommonSummaryEn: 'Pediatric asthma & outpatient mental-health continuity',
    unmetSummaryEs: 'Conectado al relevo diario hacia Chalchuapa y Santa Ana',
    unmetSummaryEn: 'Connected to daily relay toward Chalchuapa and Santa Ana',
  },
  {
    id: 'hs-santa-ana',
    town: 'Santa Ana',
    coords: { lat: 13.9942, lng: -89.5597 },
    commonCases: 44,
    lessCommonCases: 29,
    unmetSpecialCases: 5,
    commonSummaryEs: 'Alta circulación urbana de gripe y consultas pediátricas',
    commonSummaryEn: 'Urban seasonal flu & pediatric clinic volume',
    lessCommonSummaryEs: 'Especialidades psiquiátricas, endocrinas y neumología',
    lessCommonSummaryEn: 'Psychiatric, endocrine & pulmonary specialty prescriptions',
    unmetSummaryEs: 'Distribuidor norte que surte encargos especiales hacia toda la red',
    unmetSummaryEn: 'Northern specialty distributor fulfilling on-demand network relays',
  },
];

export function PublicHealthHubView() {
  const { lang, inventory, liveSignals, recentSymptomQueries, specialOrders, openWhatsAppSim } =
    useAppState();
  const isEs = lang === 'es';

  const [filter, setFilter] = useState<AilmentFilter>('all');
  const [selectedSpotId, setSelectedSpotId] = useState<string>(WESTERN_HEAT_HOTSPOTS[1].id);

  // Combine baseline telemetry with live Supabase symptom_signals rows
  const enrichedSpots = useMemo(() => {
    return WESTERN_HEAT_HOTSPOTS.map((spot) => {
      const matching = liveSignals.filter((sig) =>
        sig.town.toLowerCase().includes(spot.town.toLowerCase().split(' ')[0])
      );
      return {
        ...spot,
        commonCases:
          spot.commonCases + matching.filter((m) => m.signalType === 'common').length,
        lessCommonCases:
          spot.lessCommonCases + matching.filter((m) => m.signalType === 'less-common').length,
        unmetSpecialCases:
          spot.unmetSpecialCases + matching.filter((m) => m.signalType === 'unmet-carry').length,
      };
    });
  }, [liveSignals]);

  const getIntensity = (spot: HeatHotspot) => {
    if (filter === 'common') return spot.commonCases;
    if (filter === 'less-common') return spot.lessCommonCases;
    if (filter === 'unmet-carry') return spot.unmetSpecialCases;
    return spot.commonCases + spot.lessCommonCases + spot.unmetSpecialCases;
  };

  const maxIntensity = useMemo(
    () => Math.max(1, ...enrichedSpots.map((s) => getIntensity(s))),
    [enrichedSpots, filter]
  );

  const selectedSpot =
    enrichedSpots.find((s) => s.id === selectedSpotId) || enrichedSpots[0];

  const matrixBranches = PHARMACY_NETWORK.slice(0, 5);

  const filterButtons: { id: AilmentFilter; labelEs: string; labelEn: string }[] = [
    { id: 'all', labelEs: 'Todas las señales', labelEn: 'All Signals' },
    { id: 'common', labelEs: 'Padecimientos Comunes', labelEn: 'Common Ailments' },
    { id: 'less-common', labelEs: 'Menos Comunes / Especialidad', labelEn: 'Less Common & Chronic' },
    { id: 'unmet-carry', labelEs: 'Encargos Sin Stock ($40–$50)', labelEn: 'Unmet Carry Gap ($40–$50)' },
  ];

  return (
    <section className="py-8 sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="border-b border-[var(--a-rule)] pb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--a-leaf-soft)] px-3.5 py-1 text-xs font-semibold text-[var(--a-leaf-text)]">
            <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isEs
                ? 'Vista Médico, Clínica Regional y Salud Pública'
                : 'Doctor, Regional Clinic & Public Health View'}
            </span>
          </span>
          <h1 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[var(--a-ink)] sm:text-4xl">
            {isEs
              ? 'Salud regional y disponibilidad de recetas'
              : 'Regional health map & prescription stock'}
          </h1>
          <p className="mt-2 max-w-[68ch] text-base text-[var(--a-muted)]">
            {isEs
              ? 'Para médicos de familia, clínicas locales y escuelas: filtra padecimientos por municipio y verifica qué farmacia tiene stock antes de recetar.'
              : 'For local doctors, regional clinics, and schools: monitor local ailment clusters and confirm branch stock before writing a prescription.'}
          </p>
        </div>

        {/* Interactive Western El Salvador Public Health Heat Map */}
        <div className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display flex items-center gap-2 text-xl font-semibold text-[var(--a-ink)] sm:text-2xl">
              <Flame className="h-5 w-5 text-[#E4572E]" aria-hidden="true" />
              <span>
                {isEs
                  ? 'Mapa de Calor Epidemiológico (Occidente SV)'
                  : 'Regional Ailment Heat Map (Western El Salvador)'}
              </span>
            </h2>

            <div className="flex flex-wrap gap-2">
              {filterButtons.map((btn) => {
                const active = filter === btn.id;
                return (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => setFilter(btn.id)}
                    className={`h-11 cursor-pointer rounded-full px-4 text-xs font-semibold transition-colors ${
                      active
                        ? btn.id === 'unmet-carry'
                          ? 'bg-[var(--a-leaf)] text-white'
                          : btn.id === 'common'
                            ? 'bg-[var(--a-yellow-soft)] text-[var(--a-yellow-ink)] ring-2 ring-[var(--a-yellow-border)]'
                            : 'bg-[var(--a-accent-fill)] text-white'
                        : 'border border-[var(--a-rule)] bg-[var(--a-well)] text-[var(--a-ink)] hover:border-[var(--a-accent)]'
                    }`}
                  >
                    {isEs ? btn.labelEs : btn.labelEn}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="overflow-hidden rounded-2xl border border-[var(--a-rule)] bg-[#FCFAF6] lg:col-span-7">
              <svg
                viewBox="0 0 640 420"
                role="img"
                aria-label={
                  isEs
                    ? 'Mapa de calor de salud pública de Occidente de El Salvador'
                    : 'Western El Salvador public health heat map'
                }
                className="h-auto w-full select-none"
              >
                <defs>
                  <radialGradient id="heatRose">
                    <stop offset="0%" stopColor="#E4572E" stopOpacity="0.62" />
                    <stop offset="50%" stopColor="#F5A524" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#F2B33D" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="heatIndigo">
                    <stop offset="0%" stopColor="#F5A524" stopOpacity="0.5" />
                    <stop offset="60%" stopColor="#F2B33D" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#F2B33D" stopOpacity="0" />
                  </radialGradient>
                </defs>

                <rect width="640" height="420" fill="#F6F1E8" />
                <path
                  d="M 0 330 Q 170 375, 340 390 L 640 410 L 640 420 L 0 420 Z"
                  fill="#CDEBE4"
                />

                <path
                  d="M 135 375 L 295 275 L 325 182 L 245 162 L 104 148 L 108 104 L 366 47 L 558 41"
                  fill="none"
                  stroke="#0F766E"
                  strokeOpacity="0.22"
                  strokeWidth="2.5"
                  strokeDasharray="5 5"
                />

                {enrichedSpots.map((spot) => {
                  const pt = projectWesternSv(spot.coords, 640, 420);
                  const val = getIntensity(spot);
                  const ratio = val / maxIntensity;
                  const bloomRadius = Math.round(28 + ratio * 50);
                  const isSelected = spot.id === selectedSpot.id;
                  const useRoseHeat = ratio >= 0.55;

                  return (
                    <g
                      key={spot.id}
                      onClick={() => setSelectedSpotId(spot.id)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={bloomRadius}
                        fill={useRoseHeat ? 'url(#heatRose)' : 'url(#heatIndigo)'}
                      />
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isSelected ? 10 : 7}
                        fill={isSelected ? '#0F766E' : '#2A2420'}
                        stroke="#FCFBF8"
                        strokeWidth="2.5"
                      />
                      <text
                        x={pt.x}
                        y={pt.y - 13}
                        textAnchor="middle"
                        fill="#2A2420"
                        fontSize="12"
                        fontWeight="700"
                      >
                        {localizeTownName(spot.town, lang)} ({val})
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--a-rule)] bg-[var(--a-surface)] px-4 py-2.5 text-xs text-[var(--a-muted)]">
                <span>
                  {isEs
                    ? 'Toca cualquier municipio en el mapa de calor para inspeccionar casos'
                    : 'Tap any town on the heat map to inspect local clinical signals'}
                </span>
                <span className="inline-flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-3 w-3 rounded-full bg-[#F5A524]" />
                    {isEs ? 'Moderado' : 'Moderate'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-3 w-3 rounded-full bg-[#E4572E]" />
                    {isEs ? 'Alta concentración' : 'High cluster'}
                  </span>
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--a-rule)] bg-[var(--a-well)] p-5 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-[var(--a-rule)] pb-3">
                  <div>
                    <p className="text-xs font-semibold text-[var(--a-accent-text)]">
                      {isEs ? 'Detalle Clínico Municipal' : 'Selected Municipality Breakdown'}
                    </p>
                    <h3 className="font-display text-2xl font-semibold text-[var(--a-ink)]">
                      {localizeTownName(selectedSpot.town, lang)}
                    </h3>
                  </div>
                  <span className="font-num rounded-full bg-[var(--a-leaf)] px-3 py-1 text-sm font-bold text-white">
                    {getIntensity(selectedSpot)} {isEs ? 'señales' : 'signals'}
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="rounded-xl bg-[var(--a-yellow-soft)]/80 p-3.5">
                    <div className="flex justify-between text-xs font-bold text-[var(--a-yellow-ink)]">
                      <span>{isEs ? 'Padecimientos Comunes' : 'Common Ailments'}</span>
                      <span className="font-num">{selectedSpot.commonCases}</span>
                    </div>
                    <p className="mt-1 text-sm text-[var(--a-ink)]">
                      {isEs ? selectedSpot.commonSummaryEs : selectedSpot.commonSummaryEn}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[var(--a-blue-soft)]/80 p-3.5">
                    <div className="flex justify-between text-xs font-bold text-[var(--a-accent-text)]">
                      <span>{isEs ? 'Menos Comunes y Especialidad' : 'Less Common & Chronic'}</span>
                      <span className="font-num">{selectedSpot.lessCommonCases}</span>
                    </div>
                    <p className="mt-1 text-sm text-[var(--a-ink)]">
                      {isEs ? selectedSpot.lessCommonSummaryEs : selectedSpot.lessCommonSummaryEn}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[var(--a-leaf-soft)]/80 p-3.5">
                    <div className="flex justify-between text-xs font-bold text-[var(--a-leaf-text)]">
                      <span>{isEs ? 'Encargos Sin Stock ($40–$50)' : 'Unmet Carry Gap ($40–$50)'}</span>
                      <span className="font-num">{selectedSpot.unmetSpecialCases}</span>
                    </div>
                    <p className="mt-1 text-sm text-[var(--a-ink)]">
                      {isEs ? selectedSpot.unmetSummaryEs : selectedSpot.unmetSummaryEn}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  openWhatsAppSim({
                    titleEs: `Alerta Clínica ${selectedSpot.town} · WhatsApp Demo`,
                    titleEn: `Clinical Stock Referral (${selectedSpot.town}) · WhatsApp Demo`,
                    customerMessageEs: `Dra. / Clínica en ${selectedSpot.town}: necesito confirmar existencia para mi paciente antes de darle la receta.`,
                    customerMessageEn: `Doctor / Clinic in ${selectedSpot.town}: confirming live stock for my patient before issuing their prescription.`,
                    botReplyEs: `Existencias confirmadas en red occidental cerca de ${selectedSpot.town}. Si es medicina de $40–$50 fuera de stock local, Diego activa relevo desde Santa Ana / Sonsonate hoy mismo.`,
                    botReplyEn: `Verified stock across Western hubs near ${selectedSpot.town}. For $40–$50 items not stocked locally, Diego triggers a same-day Santa Ana / Sonsonate relay.`,
                    diegoNoteEs: `Hola Doctora — aquí Diego. Si me envía el nombre del medicamento, se lo reservamos al paciente o lo despachamos a domicilio por $1/$2.`,
                    diegoNoteEn: `Hi Doctor — Diego here. Send over the medication name and we’ll hold it at the closest counter or dispatch $1/$2 delivery directly to your patient.`,
                  })
                }
                className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--a-accent-fill)] px-4 text-sm font-semibold text-white hover:bg-[var(--a-accent-fill-hover)]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isEs
                    ? 'Enviar disponibilidad a paciente (WhatsApp Demo)'
                    : 'Send verified stock to patient (WhatsApp Demo)'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Live Anonymized Community Symptom & Special Order Feed */}
        <div className="mt-8 rounded-2xl border border-[var(--a-rule)] bg-[var(--a-surface)] p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--a-ink)]">
            <Building2 className="h-4 w-4 text-[var(--a-accent)]" aria-hidden="true" />
            <span>
              {isEs
                ? `Consultas comunitarias anónimas (${recentSymptomQueries.length} consultas · ${specialOrders.length} encargos)`
                : `Recent anonymized community inquiries (${recentSymptomQueries.length} queries · ${specialOrders.length} special orders)`}
            </span>
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {recentSymptomQueries.map((q, idx) => (
              <span
                key={`${q.en}-${idx}`}
                className="rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-3.5 py-1.5 text-xs font-medium text-[var(--a-ink)]"
              >
                {isEs ? q.es : q.en}
              </span>
            ))}
          </div>
        </div>

        {/* Cross-Pharmacy Multi-Store Stock Matrix for Doctors */}
        <div className="mt-10">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-[var(--a-leaf)]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-semibold text-[var(--a-ink)]">
              {isEs
                ? 'Matriz de Existencias para Médicos y Clínicas (Cero Llamadas)'
                : 'Doctor & Clinic Cross-Pharmacy Stock Matrix (Zero Phone Calls)'}
            </h2>
          </div>
          <p className="mt-1 text-sm text-[var(--a-muted)]">
            {isEs
              ? 'Una sola farmacia no necesita financiar todo el inventario: el médico ve qué sucursal tiene cajas o blísters hoy.'
              : 'No single pharmacy needs to carry every medicine: doctors see immediately which counter holds boxes or blisters today.'}
          </p>

          <div
            tabIndex={0}
            role="region"
            aria-label={isEs ? 'Tabla de existencias regionales' : 'Regional stock table'}
            className="mt-4 hidden overflow-x-auto rounded-2xl border border-[var(--a-rule)] bg-[var(--a-well)] md:block"
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-[var(--a-rule)] bg-[var(--a-surface)] text-xs font-semibold text-[var(--a-ink)]">
                <tr>
                  <th className="px-4 py-3">
                    {isEs ? 'Medicamento / Suplemento' : 'Medicine / Supplement'}
                  </th>
                  {matrixBranches.map((br) => (
                    <th key={br.id} className="px-3 py-3">
                      {br.town}
                    </th>
                  ))}
                  <th className="px-4 py-3">
                    {isEs ? 'Blíster / Caja' : 'Blister / Box'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--a-rule)]">
                {inventory.map((prod) => (
                  <tr key={prod.id} className="hover:bg-[var(--a-blue-soft)]/35">
                    <th scope="row" className="px-4 py-3 font-semibold text-[var(--a-ink)]">
                      {isEs ? prod.nameEs : prod.nameEn}
                      <span className="block text-xs font-normal text-[var(--a-muted)]">
                        {localizeActiveIngredient(prod.activeIngredient, lang)}
                      </span>
                    </th>
                    {matrixBranches.map((br) => {
                      const entry = prod.stockByPharmacy.find((s) => s.pharmacyId === br.id);
                      return (
                        <td key={br.id} className="font-num px-3 py-3 text-xs">
                          {entry ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--a-blue-soft)] px-2.5 py-0.5 font-semibold text-[var(--a-accent-text)]">
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              {entry.boxesInStock}
                              {isEs ? 'c' : 'bx'} · {entry.looseBlisters}b
                            </span>
                          ) : (
                            <span className="text-[var(--a-muted)]">—</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="font-num px-4 py-3 text-xs font-bold text-[var(--a-leaf-text)]">
                      ${prod.priceBlister.toFixed(2)} / ${prod.priceBox.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 divide-y divide-[var(--a-rule)] border-y border-[var(--a-rule)] md:hidden">
            {inventory.map((prod) => (
              <div key={prod.id} className="py-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-[var(--a-ink)]">
                    {isEs ? prod.nameEs : prod.nameEn}
                  </p>
                  <span className="font-num shrink-0 text-xs font-bold text-[var(--a-leaf-text)]">
                    ${prod.priceBlister.toFixed(2)} / ${prod.priceBox.toFixed(2)}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {prod.stockByPharmacy.map((st) => {
                    const br = PHARMACY_NETWORK.find((p) => p.id === st.pharmacyId);
                    return (
                      <span
                        key={st.pharmacyId}
                        className="font-num rounded-full bg-[var(--a-blue-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--a-accent-text)]"
                      >
                        {br?.town || st.pharmacyId}: {st.boxesInStock}
                        {isEs ? 'c' : 'bx'} + {st.looseBlisters}b
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
