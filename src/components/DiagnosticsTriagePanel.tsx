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
import type { TriageResult } from '@/lib/triage-engine';

interface Turn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  triage?: TriageResult;
}

const SCENARIO_CHIPS = {
  es: [
    'Tengo fiebre, dolor de estómago y mucha diarrea',
    'Ansiedad fuerte / ataque de pánico — ¿tienen Atarax?',
    'Busco Melatonina, Vitamina D3, Magnesio o Yodo',
    'Necesito crema antihemorroidal con envío discreto',
  ],
  en: [
    'I have a fever, stomach pain, and lots of diarrhea',
    'Having a panic attack — do you have Atarax locally?',
    'Looking for Melatonin, Vitamin D3, Magnesium, or Iodine',
    'Need hemorrhoid cream delivered discreetly today',
  ],
};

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

  const submitQuery = async (rawQuery: string) => {
    const query = rawQuery.trim();
    if (!query || loading) return;

    const meta = inferSignalMeta(query);
    logSymptomQuery(query, query, meta.town, meta.signalType);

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
      className="border-b border-[var(--a-rule)] bg-[var(--a-surface)] py-8 sm:py-10"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--a-blue-soft)] px-3 py-1 text-xs font-semibold text-[var(--a-accent-text)]">
              {isEs
                ? 'Orientación preliminar y disponibilidad regional'
                : 'Preliminary symptom guidance & regional stock'}
            </span>
            <h2 className="font-display mt-2 text-2xl font-semibold tracking-tight text-[var(--a-ink)] sm:text-3xl">
              {copy.triageTitle}
            </h2>
            <p className="mt-1.5 max-w-[65ch] text-base text-[var(--a-muted)]">
              {copy.triageSubtitle}
            </p>
          </div>

          <div className="inline-flex shrink-0 self-start rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] p-1">
            <button
              type="button"
              onClick={() => setUserMode('patient')}
              className={`inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-colors ${
                userMode === 'patient'
                  ? 'bg-[var(--a-accent-fill)] text-white'
                  : 'text-[var(--a-muted)] hover:text-[var(--a-ink)]'
              }`}
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span>{copy.triagePatientMode}</span>
            </button>
            <button
              type="button"
              onClick={() => setUserMode('doctor')}
              className={`inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-colors ${
                userMode === 'doctor'
                  ? 'bg-[var(--a-pink)] text-white'
                  : 'text-[var(--a-muted)] hover:text-[var(--a-ink)]'
              }`}
            >
              <Stethoscope className="h-4 w-4" aria-hidden="true" />
              <span>{copy.triageDoctorMode}</span>
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {SCENARIO_CHIPS[lang].map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => submitQuery(chip)}
              className="min-h-[44px] cursor-pointer rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-4 py-2 text-left text-xs font-medium text-[var(--a-ink)] transition-colors hover:border-[var(--a-accent)] hover:text-[var(--a-accent-text)]"
            >
              “{chip}”
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitQuery(input);
          }}
          className="mt-4 flex flex-col gap-2 sm:flex-row"
        >
          <label htmlFor="triage-input" className="sr-only">
            {copy.triagePlaceholder}
          </label>
          <input
            id="triage-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={copy.triagePlaceholder}
            className="h-12 flex-1 rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-5 text-base text-[var(--a-ink)] placeholder:text-[var(--a-muted)] focus:border-[var(--a-accent)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--a-accent-fill)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--a-accent-fill-hover)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{copy.triageSend}</span>
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--a-muted)]">
          <p className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--a-yellow-ink)]" aria-hidden="true" />
            <span>{copy.triageDisclaimer}</span>
          </p>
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
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 font-semibold text-[var(--a-accent-text)] underline underline-offset-4 hover:text-[var(--a-pink-text)]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>{isEs ? 'Ver cómo funcionaría en WhatsApp' : 'Preview how this works in WhatsApp'}</span>
          </button>
        </div>

        {turns.length > 0 ? (
          <div className="mt-6 space-y-5 border-t border-[var(--a-rule)] pt-5">
            {turns.map((turn) => {
              if (turn.role === 'user') {
                return (
                  <div key={turn.id} className="flex justify-end">
                    <div className="max-w-xl rounded-2xl rounded-tr-sm bg-[var(--a-accent-fill)] px-4 py-3 text-sm text-white">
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
                  className="rounded-2xl border border-[var(--a-rule)] bg-[var(--a-well)] p-4 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--a-rule)] pb-3">
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--a-accent-text)]">
                      <CheckCircle2 className="h-4 w-4 text-[var(--a-pink)]" aria-hidden="true" />
                      {isEs ? 'Respuesta Farmacias Las Flores' : 'Farmacias Las Flores Assistant'}
                    </span>
                    {triage ? (
                      <span className="rounded-full bg-[var(--a-yellow-soft)] px-3 py-0.5 text-xs font-semibold text-[var(--a-yellow-ink)]">
                        {triage.mode === 'gemini'
                          ? `Gemini Live · ${triage.model || 'flash'}`
                          : isEs
                            ? 'Motor Local Verificado'
                            : 'Verified Local Engine'}
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-3 text-base leading-relaxed text-[var(--a-ink)]">
                    {turn.text}
                  </p>

                  {triage ? (
                    <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[var(--a-rule)] pt-4 md:grid-cols-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[var(--a-accent-text)]">
                          {copy.possibleCausesLabel}
                        </h3>
                        <ul className="mt-2 space-y-1.5 text-sm text-[var(--a-ink)]">
                          {triage.possibleCauses.map((cause) => (
                            <li key={cause} className="flex items-start gap-2">
                              <span
                                aria-hidden="true"
                                className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[var(--a-yellow)] ring-1 ring-[var(--a-yellow-border)]"
                              />
                              <span>{cause}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-xl border border-[var(--a-danger)]/20 bg-[var(--a-danger-surface)] p-3.5">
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
                        <h3 className="text-sm font-semibold text-[var(--a-accent-text)]">
                          {copy.matchedStockLabel}
                        </h3>
                        <button
                          type="button"
                          onClick={() => openSpecialOrder('')}
                          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 text-xs font-semibold text-[var(--a-pink-text)] underline underline-offset-4"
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
                                    {isEs ? 'Pedir Blíster' : 'Order Blister'} ($
                                    {prod.priceBlister.toFixed(2)})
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
                                  <span>{isEs ? 'Envío $1/$2' : 'Deliver $1/$2'}</span>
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
