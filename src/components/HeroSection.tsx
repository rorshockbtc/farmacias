'use client';

import React from 'react';
import { ArrowRight, Camera, MapPin, PackageSearch } from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { UI_COPY } from '@/lib/i18n';

export function HeroSection() {
  const { lang, setActiveTab, openSpecialOrder } = useAppState();
  const copy = UI_COPY[lang];
  const isEs = lang === 'es';

  return (
    <section className="relative border-b border-[var(--a-rule)] bg-[var(--a-bg)]">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-6 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--a-yellow-soft)] px-3.5 py-1 text-xs font-medium text-[var(--a-yellow-ink)] ring-1 ring-[var(--a-yellow-border)]/50">
            <MapPin className="h-3.5 w-3.5 text-[var(--a-accent)]" aria-hidden="true" />
            <span>{copy.heroEyebrow}</span>
          </span>

          <h1 className="font-display mt-3.5 text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-[var(--a-ink)] sm:text-5xl">
            {copy.heroTitle}{' '}
            <span className="font-editorial italic font-normal text-[var(--a-accent-text)]">
              {copy.heroTitleItalic}
            </span>
          </h1>

          <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-[var(--a-muted)] sm:text-lg">
            {copy.heroDek}
          </p>

          {/* Calm Accént single-primary-CTA hierarchy: 1 Añil Indigo fill + 1 quiet floral pill + 1 subtle text link */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#diagnostico"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[var(--a-accent-fill)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--a-accent-fill-hover)]"
            >
              <span>
                {isEs ? 'Consultar síntomas o stock' : 'Check symptoms or stock'}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => openSpecialOrder('')}
              className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full border border-[var(--a-pink)]/35 bg-[var(--a-pink-soft)] px-5 text-sm font-semibold text-[var(--a-pink-text)] transition-colors hover:bg-[var(--a-pink)] hover:text-white"
            >
              <PackageSearch className="h-4 w-4" aria-hidden="true" />
              <span>
                {isEs ? 'Encargo Especial (Sin Stock)' : 'Request Special Order'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('ims')}
              className="inline-flex h-11 cursor-pointer items-center gap-1.5 px-2 text-sm font-semibold text-[var(--a-accent-text)] underline underline-offset-4 hover:text-[var(--a-pink-text)]"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              <span>
                {isEs ? 'Foto-IMS móvil' : 'Pharmacy Photo-IMS'}
              </span>
            </button>
          </div>

          <dl className="mt-7 grid grid-cols-3 gap-3 border-t border-[var(--a-rule)] pt-5">
            <div>
              <dt className="text-xs text-[var(--a-muted)]">{copy.heroStat1Label}</dt>
              <dd className="font-num mt-1 text-lg font-bold text-[var(--a-accent-text)] sm:text-xl">
                $1.00
              </dd>
            </div>
            <div className="border-l border-[var(--a-rule)] pl-3">
              <dt className="text-xs text-[var(--a-muted)]">{copy.heroStat2Label}</dt>
              <dd className="font-num mt-1 text-lg font-bold text-[var(--a-pink-text)] sm:text-xl">
                $2.00
              </dd>
            </div>
            <div className="border-l border-[var(--a-rule)] pl-3">
              <dt className="text-xs text-[var(--a-muted)]">{copy.heroStat3Label}</dt>
              <dd className="font-num mt-1 text-lg font-bold text-[var(--a-ink)] sm:text-xl">
                {isEs ? '$10/mes' : '$10/mo'}
              </dd>
            </div>
          </dl>
        </div>

        {/* Pressed-flower botanical watercolor plate glazed cleanly onto warm linen */}
        <div className="lg:col-span-5">
          <figure className="relative overflow-hidden rounded-2xl border border-[var(--a-yellow-border)]/60 bg-[var(--a-bg)] p-2">
            <img
              src="/images/hero-watercolor-ruta.jpg"
              alt={
                isEs
                  ? 'Acuarela botánica de Salcoatitán y Occidente de El Salvador con botica y entrega en moto'
                  : 'Botanical watercolor illustration of Salcoatitán and Western El Salvador apothecary and moto courier'
              }
              className="wc-glaze aspect-[16/10] w-full rounded-xl object-cover lg:aspect-[4/3]"
            />
            <figcaption className="mt-2 flex items-center justify-between gap-2 border-t border-[var(--a-rule)] px-1 pt-2 text-xs text-[var(--a-muted)]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--a-ink)]">
                <MapPin className="h-3.5 w-3.5 text-[var(--a-accent)]" aria-hidden="true" />
                {isEs ? 'Salcoatitán · Occidente SV' : 'Salcoatitán · Western El Salvador'}
              </span>
              <span className="font-num rounded-full bg-[var(--a-blue-soft)] px-2.5 py-0.5 font-semibold text-[var(--a-accent-text)]">
                {isEs ? 'Radio 5 km' : '5 km radius'}
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
