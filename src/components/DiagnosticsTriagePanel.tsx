'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  MessageCircle,
  PackageSearch,
  Plus,
  Send,
  Stethoscope,
  User,
} from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { getPharmacyShortName, PHARMACY_NETWORK } from '@/lib/geo-delivery';
import { UI_COPY } from '@/lib/i18n';
import { buildBilingualSignalText, getShortUnitLabels } from '@/lib/med-localization';
import { FlowerMark } from './BloomField';
import type { TriageResult } from '@/lib/triage-engine';

interface Turn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  triage?: TriageResult;
}

// Short, calm chip labels; paired Spanish + English queries ensure community signals stay bilingual.
const SCENARIO_CHIPS: {
  labelEs: string;
  labelEn: string;
  queryEs: string;
  queryEn: string;
}[] = [
  {
    labelEs: 'Fiebre y diarrea',
    labelEn: 'Fever & diarrhea',
    queryEs: 'Tengo fiebre, dolor de estómago y mucha diarrea',
    queryEn: 'I have a fever, stomach pain, and lots of diarrhea',
  },
  {
    labelEs: 'Ansiedad o pánico',
    labelEn: 'Anxiety or panic',
    queryEs: 'Ansiedad fuerte / ataque de pánico — ¿tienen Hidroxizina (Atarax)?',
    queryEn: 'Having a panic attack — do you have Hydroxyzine [Atarax] locally?',
  },
  {
    labelEs: 'Vitaminas y suplementos',
    labelEn: 'Vitamins & supplements',
    queryEs: 'Busco Melatonina, Vitamina D3, Magnesio o Yodo',
    queryEn: 'Looking for Melatonin, Vitamin D3, Magnesium, or Iodine',
  },
  {
    labelEs: 'Crema antihemorroidal',
    labelEn: 'Hemorrhoid cream [Prep H]',
    queryEs: 'Necesito crema antihemorroidal con envío discreto',
    queryEn: 'Need hemorrhoid cream [Preparation H] delivered discreetly today',
  },
];

function inferSignalMeta(query: string): {
  town: string;
  signalType: 'common' | 'less-common' | 'unmet-carry';
} {
  const q = query.toLowerCase();
  const town = /santa catarina/.test(q)
    ? 'Santa Catarina Masahuat'
    : /ataco/.test(q)
      ? 'Concepción de Ataco'
      : /juay/.test(q)
        ? 'Juayúa'
        : /apaneca/.test(q)
          ? 'Apaneca'
          : /acajutla/.test(q)
            ? 'Acajutla (Costa)'
            : /sonsonate/.test(q)
              ? 'Sonsonate'
              : /ahuachap/.test(q)
                ? 'Ahuachapán'
                : /santa ana/.test(q)
                  ? 'Santa Ana'
                  : 'Salcoatitán';

  const signalType = /atarax|p[aá]nico|panic|ansied|anxiet|melaton|vitamina|magnes|yodo|iodin|antidepres|escitalopram/.test(q)
    ? 'less-common'
    : 'common';

  return { town, signalType };
}

export function DiagnosticsTriagePanel() {
  const {
    lang,
    inventory,
    addToCart,
    setCheckoutOpen,
    openSpecialOrder,
    openWhatsAppSim,
    logSymptomQuery,
  } = useAppState();
  const copy = UI_COPY[lang];
  const isEs = lang === 'es';

  const [userMode, setUserMode] = useState<'patient' | 'doctor'>('patient');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);

  const submitQuery = async (
    rawQuery: string,
    bilingualSignal?: { es: string; en: string }
  ) => {
    const query = rawQuery.trim();
    if (!query || loading) return;

    const meta = inferSignalMeta(query);
    const sig = bilingualSignal || buildBilingualSignalText(query, meta.town);
    logSymptomQuery(sig.es, sig.en, meta.town, meta.signalType);

    const userTurn: Turn = { id: `u-${Date.now()}`, role: 'user', text: query };
    setTurns((prev) => [...prev, userTurn]);
    setInput('');
    setLoading(true);

    try {
      const history = turns.slice(-4).map((t) => ({
        role: t.role === 'assistant' ? 'model' : 'user',
        text: t.text,
      }));

      const res = await fetch('/api/ai/triage-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          language: lang,
          role: userMode,
          inventory,
          history,
        }),
      });

      const data = (await res.json()) as TriageResult;
      const aiTurn: Turn = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        triage: data,
      };
      setTurns((prev) => [...prev, aiTurn]);
    } catch {
      const fallbackTurn: Turn = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: isEs
          ? 'No pudimos conectar en este segundo, pero puedes revisar existencias abajo o abrir el simulador de WhatsApp con Diego.'
          : 'Connection hiccup — you can browse live stock below or open the WhatsApp demo with Diego.',
      };
      setTurns((prev) => [...prev, fallbackTurn]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="diagnostico"
      className="border-b border-[var(--a-rule)] bg-[var(--a-accent-wash)] py-10 sm:py-14"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <h2 className="font-display text-[1.75rem] font-semibold leading-tight text-[var(--a-ink)] sm:text-4xl">
              {copy.triageTitle}
            </h2>
            <p className="mt-2 max-w-[42ch] text-base leading-relaxed text-[var(--a-muted)]">
              {copy.triageSubtitle}
            </p>
            <p className="mt-4 flex items-start gap-2 text-sm text-[var(--a-ink)]">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--a-danger)]"
                aria-hidden="true"
              />
              <span>{copy.triageDisclaimer}</span>
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[var(--a-rule)] bg-[var(--a-well)] p-4 shadow-[var(--shadow-soft)] sm:p-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitQuery(input);
                }}
                className="flex flex-col gap-2.5 sm:flex-row"
              >
                <label htmlFor="triage-input" className="sr-only">
                  {copy.triageTitle}
                </label>
                <input
                  id="triage-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={copy.triagePlaceholder}
                  autoComplete="off"
                  enterKeyHint="send"
                  className="h-12 flex-1 rounded-2xl border border-[var(--a-rule-strong)] bg-[var(--a-bg)] px-4 text-base text-[var(--a-ink)] placeholder:text-[var(--a-muted)] focus:border-[var(--a-accent)] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[var(--a-accent-fill)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--a-accent-fill-hover)] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{copy.triageSend}</span>
                </button>
              </form>

              <p className="mt-4 text-xs font-medium text-[var(--a-muted)]">
                {isEs ? 'O elige una opción:' : 'Or tap one:'}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {SCENARIO_CHIPS.map((chip) => (
                  <button
                    key={chip.labelEn}
                    type="button"
                    onClick={() =>
                      submitQuery(isEs ? chip.queryEs : chip.queryEn, {
                        es: chip.queryEs,
                        en: chip.queryEn,
                      })
                    }
                    disabled={loading}
                    className="min-h-[44px] cursor-pointer rounded-full border border-[var(--a-rule)] bg-[var(--a-bg)] px-4 text-sm font-medium text-[var(--a-ink)] transition-colors hover:border-[var(--a-accent)] hover:bg-[var(--a-blue-soft)] disabled:opacity-50"
                  >
                    {isEs ? chip.labelEs : chip.labelEn}
                  </button>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--a-rule)] pt-3">
                <div
                  role="group"
                  aria-label={isEs ? 'Estoy consultando como' : "I'm asking as"}
                  className="inline-flex items-center gap-1 text-xs"
                >
                  <span className="mr-1 text-[var(--a-muted)]">{isEs ? 'Soy:' : "I'm a:"}</span>
                  {(
                    [
                      { id: 'patient', label: copy.triagePatientMode, icon: <User className="h-3.5 w-3.5" aria-hidden="true" /> },
                      { id: 'doctor', label: copy.triageDoctorMode, icon: <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" /> },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={userMode === m.id}
                      onClick={() => setUserMode(m.id)}
                      className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-3 font-semibold transition-colors ${
                        userMode === m.id
                          ? 'bg-[var(--a-blue-soft)] text-[var(--a-accent-text)]'
                          : 'text-[var(--a-muted)] hover:text-[var(--a-ink)]'
                      }`}
                    >
                      {m.icon}
                      {m.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    openWhatsAppSim({
                      titleEs: 'Asistente por WhatsApp (Vista Demo)',
                      titleEn: 'WhatsApp Assistant (Demo Preview)',
                      customerMessageEs:
                        'Hola, tengo fiebre y dolor de estómago en Santa Catarina Masahuat. ¿Qué tienen disponible para hoy?',
                      customerMessageEn:
                        'Hi, I have a fever and stomach pain in Santa Catarina Masahuat. What do you have in stock today?',
                      botReplyEs:
                        'Hola, soy el asistente de Farmacias Las Flores. Como orientación preliminar podría ser gastroenteritis viral o malestar estomacal. Tenemos Suero Oral ($0.60/sobre) y Bismuto ($1.75/blíster) en Santa Catarina y Salcoatitán. Si tienes fiebre >38.5°C o síntomas fuertes, acude a un médico.',
                      botReplyEn:
                        'Hi from Farmacias Las Flores. As a preliminary guide this could be viral gastroenteritis or food irritation. We have Oral Rehydration ($0.60/packet) & Bismuth ($1.75/blister) in Santa Catarina and Salcoatitán. If fever stays >38.5°C or severe, please see a doctor.',
                      diegoNoteEs:
                        'Soy Diego: nuestra moto pasa a las 4:00 PM con tarifa de $1.00 (menos de 5 km). ¿Te lo enviamos?',
                      diegoNoteEn:
                        'Diego here: our courier heads out at 4:00 PM for $1.00 (under 5 km). Want us to send it over?',
                      includePdfCard: true,
                    })
                  }
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 text-xs font-semibold text-[var(--a-leaf-text)] hover:underline"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{isEs ? 'Prefiero WhatsApp' : 'Prefer WhatsApp?'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {turns.length > 0 ? (
          <div className="mx-auto mt-8 max-w-3xl space-y-4" aria-live="polite">
            {turns.map((turn) => {
              if (turn.role === 'user') {
                return (
                  <div key={turn.id} className="flex justify-end">
                    <div className="max-w-xl rounded-2xl rounded-tr-md bg-[var(--a-accent-fill)] px-4 py-3 text-[15px] text-white">
                      {turn.text}
                    </div>
                  </div>
                );
              }

              const triage = turn.triage;
              const matchedProducts = (triage?.recommendedProductIds || [])
                .map((id) => inventory.find((p) => p.id === id))
                .filter((p): p is NonNullable<typeof p> => Boolean(p));

              return (
                <div
                  key={turn.id}
                  className="rounded-3xl border border-[var(--a-rule)] bg-[var(--a-well)] p-4 shadow-[var(--shadow-soft)] sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--a-rule)] pb-3">
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--a-ink)]">
                      <FlowerMark size={26} />
                      {isEs ? 'Asistente Las Flores' : 'Las Flores assistant'}
                    </span>
                    {triage ? (
                      <span className="text-xs text-[var(--a-muted)]">
                        {triage.mode === 'gemini'
                          ? isEs ? 'Respuesta con IA' : 'AI-assisted'
                          : isEs
                            ? 'Respuesta guiada'
                            : 'Guided answer'}
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-3 text-base leading-relaxed text-[var(--a-ink)]">
                    {turn.text}
                  </p>

                  {triage ? (
                    <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[var(--a-rule)] pt-4 md:grid-cols-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[var(--a-ink)]">
                          {copy.possibleCausesLabel}
                        </h3>
                        <ul className="mt-2 space-y-1.5 text-sm text-[var(--a-ink)]">
                          {triage.possibleCauses.map((cause) => (
                            <li key={cause} className="flex items-start gap-2">
                              <span
                                aria-hidden="true"
                                className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[var(--a-accent)]"
                              />
                              <span>{cause}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-2xl bg-[var(--a-danger-surface)] p-4">
                        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[var(--a-danger)]">
                          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                          {copy.redFlagLabel}
                        </h3>
                        <p className="mt-1.5 text-sm leading-snug text-[var(--a-danger)]">
                          {triage.redFlagWarning}
                        </p>
                      </div>
                    </div>
                  ) : null}

                  {matchedProducts.length > 0 ? (
                    <div className="mt-5 border-t border-[var(--a-rule)] pt-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--a-leaf-text)]">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          {copy.matchedStockLabel}
                        </h3>
                        <button
                          type="button"
                          onClick={() => openSpecialOrder('')}
                          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 text-xs font-semibold text-[var(--a-accent-text)] hover:underline"
                        >
                          <PackageSearch className="h-4 w-4" aria-hidden="true" />
                          <span>
                            {isEs ? '¿Necesitas algo que no aparece?' : 'Need something not in stock?'}
                          </span>
                        </button>
                      </div>

                      <div className="mt-2 divide-y divide-[var(--a-rule)] border-y border-[var(--a-rule)]">
                        {matchedProducts.map((prod) => {
                          const storeNames = prod.stockByPharmacy
                            .map((s) => {
                              const found = PHARMACY_NETWORK.find((ph) => ph.id === s.pharmacyId);
                              return found ? getPharmacyShortName(found, lang) : s.pharmacyId;
                            })
                            .slice(0, 2)
                            .join(' · ');

                          return (
                            <div
                              key={prod.id}
                              className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div className="min-w-0">
                                <p className="font-semibold text-[var(--a-ink)]">
                                  {isEs ? prod.nameEs : prod.nameEn}
                                </p>
                                <p className="text-xs text-[var(--a-muted)]">
                                  {copy.stockedAt}: {storeNames} ·{' '}
                                  <span className="font-num font-semibold text-[var(--a-ink)]">
                                    {isEs ? prod.unitLabelEs : prod.unitLabelEn} $
                                    {prod.priceUnit.toFixed(2)} |{' '}
                                    {isEs ? prod.blisterLabelEs : prod.blisterLabelEn} $
                                    {prod.priceBlister.toFixed(2)}
                                  </span>
                                </p>
                              </div>
                              <div className="flex shrink-0 items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => addToCart(prod.id, 'blister')}
                                  className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--a-accent-fill)] px-4 text-xs font-semibold text-white transition-colors hover:bg-[var(--a-accent-fill-hover)]"
                                >
                                  <Plus className="h-4 w-4" aria-hidden="true" />
                                  <span className="font-num">
                                    {isEs ? 'Agregar' : 'Add'} {getShortUnitLabels(prod, lang).blister} · $
                                    {prod.priceBlister.toFixed(2)}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    addToCart(prod.id, 'blister');
                                    setCheckoutOpen(true);
                                  }}
                                  className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--a-rule)] bg-[var(--a-surface)] px-3.5 text-xs font-semibold text-[var(--a-ink)] hover:border-[var(--a-accent)]"
                                >
                                  <span>{isEs ? 'Pedir y enviar' : 'Add & deliver'}</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    </section>
  );
}
