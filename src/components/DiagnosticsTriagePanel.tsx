'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Plus,
  Send,
  Stethoscope,
  User,
} from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { PHARMACY_NETWORK } from '@/lib/geo-delivery';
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

export function DiagnosticsTriagePanel() {
  const { lang, inventory, addToCart, setCheckoutOpen, logSymptomQuery } = useAppState();
  const copy = UI_COPY[lang];

  const [userMode, setUserMode] = useState<'patient' | 'doctor'>('patient');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);

  const submitQuery = async (rawQuery: string) => {
    const query = rawQuery.trim();
    if (!query || loading) return;

    logSymptomQuery(query);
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
        text:
          lang === 'es'
            ? 'No pudimos conectar en este segundo, pero puedes revisar existencias abajo o escribir directo a Diego por WhatsApp.'
            : 'Connection hiccup — you can browse live stock below or message Diego directly on WhatsApp.',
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
            <p className="font-code text-xs font-semibold uppercase tracking-wider text-[var(--a-sky)]">
              {lang === 'es'
                ? '02 / Guía Preliminar y Disponibilidad Regional'
                : '02 / Preliminary Guidance & Regional Stock'}
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-semibold tracking-tight text-[var(--a-ink)] sm:text-3xl">
              {copy.triageTitle}
            </h2>
            <p className="mt-2 max-w-[65ch] text-base text-[var(--a-muted)]">
              {copy.triageSubtitle}
            </p>
          </div>

          {/* Patient vs Doctor Toggle */}
          <div className="inline-flex shrink-0 self-start rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] p-1">
            <button
              type="button"
              onClick={() => setUserMode('patient')}
              className={`inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-colors ${
                userMode === 'patient'
                  ? 'bg-[var(--a-accent-fill)] text-[var(--a-accent-fg)]'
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
                  ? 'bg-[var(--a-sky)] text-[var(--a-sky-fg)]'
                  : 'text-[var(--a-muted)] hover:text-[var(--a-ink)]'
              }`}
            >
              <Stethoscope className="h-4 w-4" aria-hidden="true" />
              <span>{copy.triageDoctorMode}</span>
            </button>
          </div>
        </div>

        {/* One-tap realistic scenario pills */}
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

        {/* Composer */}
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
            className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--a-accent-fill)] px-6 text-sm font-semibold text-[var(--a-accent-fg)] transition-colors hover:bg-[var(--a-accent-fill-hover)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{copy.triageSend}</span>
          </button>
        </form>

        <p className="mt-2.5 flex items-center gap-2 text-xs text-[var(--a-muted)]">
          <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--wc-terracotta)]" aria-hidden="true" />
          <span>{copy.triageDisclaimer}</span>
        </p>

        {/* Structured diagnostic conversation thread */}
        {turns.length > 0 ? (
          <div className="mt-6 space-y-5 border-t border-[var(--a-rule)] pt-5">
            {turns.map((turn) => {
              if (turn.role === 'user') {
                return (
                  <div key={turn.id} className="flex justify-end">
                    <div className="max-w-xl rounded-2xl rounded-tr-sm bg-[var(--a-ink)] px-4 py-3 text-sm text-[var(--a-well)]">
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
                    <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--a-accent-text)]">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      {lang === 'es' ? 'Respuesta Farmacias Las Flores' : 'Farmacias Las Flores Assistant'}
                    </span>
                    {triage ? (
                      <span className="font-code rounded-full bg-[var(--a-sky-surface)] px-2.5 py-0.5 text-xs font-medium text-[var(--a-sky-ink)]">
                        {triage.mode === 'gemini'
                          ? `Gemini Live · ${triage.model || 'flash'}`
                          : lang === 'es'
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
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--a-muted)]">
                          {copy.possibleCausesLabel}
                        </h3>
                        <ul className="mt-2 space-y-1.5 text-sm text-[var(--a-ink)]">
                          {triage.possibleCauses.map((cause) => (
                            <li key={cause} className="flex items-start gap-2">
                              <span
                                aria-hidden="true"
                                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--a-accent)]"
                              />
                              <span>{cause}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-xl border border-[var(--a-danger)]/20 bg-[var(--a-danger-surface)] p-3.5">
                        <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--a-danger)]">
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
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--a-accent-text)]">
                        {copy.matchedStockLabel}
                      </h3>
                      <div className="mt-3 divide-y divide-[var(--a-rule)] border-y border-[var(--a-rule)]">
                        {matchedProducts.map((prod) => {
                          const storeNames = prod.stockByPharmacy
                            .map(
                              (s) =>
                                PHARMACY_NETWORK.find((ph) => ph.id === s.pharmacyId)?.shortName ||
                                s.pharmacyId
                            )
                            .slice(0, 2)
                            .join(' · ');

                          return (
                            <div
                              key={prod.id}
                              className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div className="min-w-0">
                                <p className="font-semibold text-[var(--a-ink)]">
                                  {lang === 'es' ? prod.nameEs : prod.nameEn}
                                </p>
                                <p className="text-xs text-[var(--a-muted)]">
                                  {copy.stockedAt}: {storeNames} ·{' '}
                                  <span className="font-code text-[var(--a-ink)]">
                                    {lang === 'es' ? prod.unitLabelEs : prod.unitLabelEn} $
                                    {prod.priceUnit.toFixed(2)} |{' '}
                                    {lang === 'es' ? prod.blisterLabelEs : prod.blisterLabelEn} $
                                    {prod.priceBlister.toFixed(2)}
                                  </span>
                                </p>
                              </div>
                              <div className="flex shrink-0 items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => addToCart(prod.id, 'blister')}
                                  className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--a-accent-fill)] px-4 text-xs font-semibold text-[var(--a-accent-fg)] transition-colors hover:bg-[var(--a-accent-fill-hover)]"
                                >
                                  <Plus className="h-4 w-4" aria-hidden="true" />
                                  <span>
                                    {lang === 'es' ? 'Pedir Blíster' : 'Order Blister'} ($
                                    {prod.priceBlister.toFixed(2)})
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    addToCart(prod.id, 'blister');
                                    setCheckoutOpen(true);
                                  }}
                                  className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--a-rule)] bg-[var(--a-surface)] px-3.5 text-xs font-semibold text-[var(--a-ink)] hover:bg-[var(--a-bg)]"
                                >
                                  <MessageCircle className="h-4 w-4 text-[var(--a-accent)]" aria-hidden="true" />
                                  <span>{lang === 'es' ? 'Envío $1/$2' : 'Deliver $1/$2'}</span>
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
