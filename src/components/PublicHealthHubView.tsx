'use client';

import React from 'react';
import {
  Activity,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Stethoscope,
} from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { PHARMACY_NETWORK } from '@/lib/geo-delivery';

const OUTBREAK_SIGNALS = [
  {
    id: 'sig-gi',
    severity: 'high' as const,
    zoneEs: 'Corredor Salcoatitán ↔ Santa Catarina Masahuat',
    zoneEn: 'Salcoatitán ↔ Santa Catarina Masahuat Corridor',
    titleEs: 'Repunte Gastrointestinal (Fiebre + Diarrea)',
    titleEn: 'Acute GI Spike (Fever + Diarrhea)',
    metric: '+38% / 7d',
    actionEs:
      '27 consultas en 48h. Suero Oral OMS y Bismuto verificados en Sede Diego y Clínica Santa Catarina; alerta enviada a escuelas locales.',
    actionEn:
      '27 queries in 48h. WHO Oral Rehydration Salts & Bismuth verified at Diego’s Hub and Santa Catarina Clinic; school nurse alert issued.',
  },
  {
    id: 'sig-resp',
    severity: 'medium' as const,
    zoneEs: 'Zona Cafetalera Alta · Juayúa y Apaneca',
    zoneEn: 'Highland Coffee Belt · Juayúa & Apaneca',
    titleEs: 'Gripe Estacional y Alergia por Polen',
    titleEn: 'Seasonal Cold & Coffee-Pollen Allergy Cluster',
    metric: '+21% / 7d',
    actionEs:
      'Alta rotación de Antigripal Día/Noche y Loratadina 10mg. Stock redistribuido sin agotar la sede central.',
    actionEn:
      'High turnover of Day/Night Cold Relief & Loratadine 10mg. Stock balanced across partner counters without single-store stockouts.',
  },
  {
    id: 'sig-gap',
    severity: 'info' as const,
    zoneEs: 'Toda Ruta de las Flores (Demanda Insatisfecha)',
    zoneEn: 'All Ruta de las Flores (Unmet Access Demand)',
    titleEs: 'Brecha Rural: Ansiedad (Atarax) y Micronutrientes',
    titleEn: 'Rural Access Gap: Anxiety (Atarax) & Micronutrients',
    metric: '64 búsquedas',
    actionEs:
      'Demanda documentada para becas y convenios: Vitamina D3, Magnesio, Yodo, Melatonina y Atarax evitan viajes abusivos de 2–4 horas en bus.',
    actionEn:
      'Grant-ready demand evidence: Vitamin D3, Magnesium, Iodine, Melatonin & Atarax eliminate 2–4 hour bus journeys.',
  },
];

export function PublicHealthHubView() {
  const { lang, inventory, recentSymptomQueries } = useAppState();
  const isEs = lang === 'es';
  const mainBranches = PHARMACY_NETWORK.slice(0, 4);

  return (
    <section className="py-8 sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="border-b border-[var(--a-rule)] pb-6">
          <p className="font-code text-xs font-semibold uppercase tracking-wider text-[var(--a-sky)]">
            {isEs
              ? '01 / Inteligencia Regional para Médicos, Clínicas, Escuelas y Gobierno'
              : '01 / Regional Visibility for Doctors, Clinics, Schools & Public Health'}
          </p>
          <h1 className="font-display mt-1.5 text-2xl font-semibold tracking-tight text-[var(--a-ink)] sm:text-4xl">
            {isEs
              ? 'Visibilidad médica distribuida y alertas tempranas de salud pública'
              : 'Distributed clinical stock visibility & early outbreak intelligence'}
          </h1>
          <p className="mt-2 max-w-[68ch] text-base text-[var(--a-muted)]">
            {isEs
              ? 'Los médicos locales ven al instante qué farmacia tiene en existencia lo que van a recetar, mientras clínicas, iglesias, escuelas y autoridades reciben señales anónimas de brotes o desabastecimiento en tiempo real.'
              : 'Local doctors see instantly which pharmacy holds what they prescribe — zero phone calls — while clinics, churches, schools, and health officials receive anonymized regional outbreak and shortage signals.'}
          </p>
        </div>

        {/* Regional Syndromic & Outbreak Alerts */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {OUTBREAK_SIGNALS.map((sig) => (
            <article
              key={sig.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--a-rule)] bg-[var(--a-well)] p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      sig.severity === 'high'
                        ? 'bg-[var(--a-danger-surface)] text-[var(--a-danger)]'
                        : sig.severity === 'medium'
                          ? 'bg-[var(--wc-ochre-soft)] text-[var(--wc-terracotta)]'
                          : 'bg-[var(--a-sky-surface)] text-[var(--a-sky-ink)]'
                    }`}
                  >
                    {sig.severity === 'high' ? (
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span className="font-code">{sig.metric}</span>
                  </span>
                </div>

                <h2 className="font-display mt-3 text-lg font-semibold leading-snug text-[var(--a-ink)]">
                  {isEs ? sig.titleEs : sig.titleEn}
                </h2>
                <p className="mt-1 text-xs font-medium text-[var(--a-accent-text)]">
                  {isEs ? sig.zoneEs : sig.zoneEn}
                </p>
                <p className="mt-2.5 text-sm text-[var(--a-muted)]">
                  {isEs ? sig.actionEs : sig.actionEn}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Live Anonymized Community Symptom Feed */}
        <div className="mt-8 rounded-2xl border border-[var(--a-rule)] bg-[var(--a-surface)] p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--a-ink)]">
            <Building2 className="h-4 w-4 text-[var(--a-sky)]" aria-hidden="true" />
            <span>
              {isEs
                ? 'Últimas consultas anónimas capturadas en tiempo real (Señal Epidemiológica)'
                : 'Latest anonymized regional queries (Live Public-Health Signal)'}
            </span>
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {recentSymptomQueries.map((q, idx) => (
              <span
                key={`${q}-${idx}`}
                className="rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-3.5 py-1.5 text-xs text-[var(--a-ink)]"
              >
                {q}
              </span>
            ))}
          </div>
        </div>

        {/* Cross-Pharmacy Multi-Store Stock Matrix (Semantic Table on Desktop, Stacked Cards on Mobile) */}
        <div className="mt-10">
          <div className="flex items-center gap-2">
            <Stethoscope className="h-5 w-5 text-[var(--a-accent)]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-semibold text-[var(--a-ink)]">
              {isEs
                ? 'Matriz de Existencias para Médicos (Cero Llamadas)'
                : 'Doctor Cross-Pharmacy Stock Matrix (Zero Phone Calls)'}
            </h2>
          </div>
          <p className="mt-1 text-sm text-[var(--a-muted)]">
            {isEs
              ? 'Una sola farmacia no necesita financiar todo el stock: el médico ve exactamente qué sucursal tiene cajas o blísters hoy.'
              : 'No single store needs to finance every SKU: doctors see immediately which local counter carries boxes or blisters today.'}
          </p>

          {/* Desktop Semantic Table */}
          <div
            tabIndex={0}
            role="region"
            aria-label={isEs ? 'Tabla de existencias regionales' : 'Regional stock table'}
            className="mt-4 hidden overflow-x-auto rounded-2xl border border-[var(--a-rule)] bg-[var(--a-well)] md:block"
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-[var(--a-rule)] bg-[var(--a-surface)] text-xs uppercase tracking-wider text-[var(--a-muted)]">
                <tr>
                  <th className="px-4 py-3 font-semibold">
                    {isEs ? 'Medicamento / Suplemento' : 'Medicine / Supplement'}
                  </th>
                  {mainBranches.map((br) => (
                    <th key={br.id} className="px-3 py-3 font-semibold">
                      {br.town}
                    </th>
                  ))}
                  <th className="px-4 py-3 font-semibold">
                    {isEs ? 'Blíster / Caja' : 'Blister / Box'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--a-rule)]">
                {inventory.map((prod) => (
                  <tr key={prod.id} className="hover:bg-[var(--a-surface)]/60">
                    <th scope="row" className="px-4 py-3 font-semibold text-[var(--a-ink)]">
                      {isEs ? prod.nameEs : prod.nameEn}
                      <span className="block text-xs font-normal text-[var(--a-muted)]">
                        {prod.activeIngredient}
                      </span>
                    </th>
                    {mainBranches.map((br) => {
                      const entry = prod.stockByPharmacy.find((s) => s.pharmacyId === br.id);
                      return (
                        <td key={br.id} className="font-code px-3 py-3 text-xs">
                          {entry ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--wc-sage-soft)] px-2.5 py-0.5 font-semibold text-[var(--a-accent-text)]">
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              {entry.boxesInStock}c · {entry.looseBlisters}b
                            </span>
                          ) : (
                            <span className="text-[var(--a-muted)]">—</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="font-code px-4 py-3 text-xs font-semibold text-[var(--a-ink)]">
                      ${prod.priceBlister.toFixed(2)} / ${prod.priceBox.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Reflow (< md) — Zero Horizontal Scroll */}
          <div className="mt-4 divide-y divide-[var(--a-rule)] border-y border-[var(--a-rule)] md:hidden">
            {inventory.map((prod) => (
              <div key={prod.id} className="py-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-[var(--a-ink)]">
                    {isEs ? prod.nameEs : prod.nameEn}
                  </p>
                  <span className="font-code shrink-0 text-xs font-semibold text-[var(--a-accent-text)]">
                    ${prod.priceBlister.toFixed(2)} / ${prod.priceBox.toFixed(2)}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {prod.stockByPharmacy.map((st) => {
                    const br = PHARMACY_NETWORK.find((p) => p.id === st.pharmacyId);
                    return (
                      <span
                        key={st.pharmacyId}
                        className="font-code rounded-full bg-[var(--wc-sage-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--a-accent-text)]"
                      >
                        {br?.town || st.pharmacyId}: {st.boxesInStock}c + {st.looseBlisters}b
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
