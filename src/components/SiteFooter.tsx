'use client';

import React from 'react';
import { Smile } from 'accent-ui';
import { ExternalLink } from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';

export function SiteFooter() {
  const { lang } = useAppState();
  const isEs = lang === 'es';

  return (
    <footer className="no-print border-t border-[var(--a-rule)] bg-[#1A2029] text-[#F7F3EB]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 border-b border-white/15 pb-8 md:grid-cols-12 md:items-center">
          <div className="md:col-span-7">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="font-mark inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--a-pink)] text-xl font-extrabold text-white"
              >
                ❀
              </span>
              <p className="font-display text-xl font-semibold text-white">
                Farmacias Las Flores
              </p>
            </div>
            <p className="mt-3 max-w-[54ch] text-sm leading-relaxed text-[#FAF6EE]/80">
              {isEs
                ? 'Prueba de concepto regional para Occidente de El Salvador — Salcoatitán, Sonsonate Norte, Apaneca, Concepción de Ataco, Acajutla, Ahuachapán y Santa Ana. Pagos en USD y Bitcoin.'
                : 'Regional healthcare & pharmacy network proof of concept for Western El Salvador — Salcoatitán, Sonsonate Norte, Apaneca, Concepción de Ataco, Acajutla, Ahuachapán, and Santa Ana. USD & Bitcoin.'}
            </p>
          </div>

          <div className="flex flex-col items-start gap-4 md:col-span-5 md:items-end">
            <a
              href="https://colonhyphenbracket.pink"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Colon Hyphen Bracket"
              className="inline-flex min-h-[44px] items-center no-underline"
            >
              <Smile
                color="#FA299E"
                winkEvery={5000}
                className="font-mark text-4xl font-bold leading-none sm:text-5xl"
              />
            </a>
            <div className="flex flex-wrap gap-2">
              <a
                href="https://design.pipes.pink"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 text-xs font-semibold text-white transition-colors hover:bg-[var(--a-accent-fill)]"
              >
                <span>{isEs ? 'Diseñado con Accént 3.0' : 'Designed on Accént 3.0'}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href="https://colonhyphenbracket.pink"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--a-pink)] px-4 text-xs font-semibold text-white transition-colors hover:bg-[var(--a-pink-hover)]"
              >
                <span>Colon Hyphen Bracket</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-6 text-xs text-[#FAF6EE]/75 sm:flex-row sm:items-center sm:justify-between">
          <span>
            {isEs ? 'Diseñado y construido por ' : 'Designed & built by '}
            <a
              href="https://colonhyphenbracket.pink"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#E6C77E] underline underline-offset-4 hover:text-white"
            >
              Colon Hyphen Bracket (: - ])
            </a>
            {' · '}
            <a
              href="https://design.pipes.pink"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-white underline underline-offset-4 hover:text-[#E6C77E]"
            >
              Accént Design System
            </a>
          </span>

          <a
            href="https://github.com/rorshockbtc/farmacias"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-[#FAF6EE]/85 underline underline-offset-4 hover:text-white"
          >
            <span>GitHub · rorshockbtc/farmacias</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
