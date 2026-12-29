'use client';

import React from 'react';
import { ArrowRight, Camera, FileText, MapPin } from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { UI_COPY } from '@/lib/i18n';

export function HeroSection() {
  const { lang, setActiveTab, setPdfCatalogOpen } = useAppState();
  const copy = UI_COPY[lang];

  return (
    <section className="relative border-b border-[var(--a-rule)] bg-[var(--a-bg)]">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-6 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <p className="font-code text-xs font-medium uppercase tracking-wider text-[var(--a-accent-text)]">
            {copy.heroEyebrow}
          </p>

          <h1 className="font-display mt-3 text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-[var(--a-ink)] sm:text-5xl">
            {copy.heroTitle}{' '}
            <span className="font-editorial italic font-normal text-[var(--a-accent-text)]">
              {copy.heroTitleItalic}
            </span>
          </h1>

          <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-[var(--a-muted)] sm:text-lg">
            {copy.heroDek}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#diagnostico"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--a-accent-fill)] px-5 text-sm font-semibold text-[var(--a-accent-fg)] transition-colors hover:bg-[var(--a-accent-fill-hover)]"
            >
              <span>
                {lang === 'es' ? 'Consultar síntomas o stock' : 'Check symptoms or stock'}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setActiveTab('ims')}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-4 text-sm font-semibold text-[var(--a-ink)] transition-colors hover:border-[var(--a-accent)]"
            >
              <Camera className="h-4 w-4 text-[var(--a-accent)]" aria-hidden="true" />
              <span>
                {lang === 'es' ? 'Foto-IMS para farmacias' : 'Pharmacy Photo-IMS'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPdfCatalogOpen(true)}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-[var(--a-rule)] bg-[var(--a-surface)] px-4 text-sm font-semibold text-[var(--a-ink)] transition-colors hover:bg-[var(--a-well)]"
            >
              <FileText className="h-4 w-4 text-[var(--wc-terracotta)]" aria-hidden="true" />
              <span>
                {lang === 'es' ? 'PDF con fotos para WhatsApp' : 'WhatsApp Photo PDF'}
              </span>
            </button>
          </div>

          {/* Hairline-divided base-10 economics ledger (Accént anti-card-soup rule) */}
          <dl className="mt-7 grid grid-cols-3 gap-3 border-t border-[var(--a-rule)] pt-5">
            <div>
              <dt className="text-xs text-[var(--a-muted)]">{copy.heroStat1Label}</dt>
              <dd className="font-code mt-1 text-lg font-semibold text-[var(--a-accent-text)] sm:text-xl">
                $1.00
              </dd>
            </div>
            <div className="border-l border-[var(--a-rule)] pl-3">
              <dt className="text-xs text-[var(--a-muted)]">{copy.heroStat2Label}</dt>
              <dd className="font-code mt-1 text-lg font-semibold text-[var(--wc-terracotta)] sm:text-xl">
                $2.00
              </dd>
            </div>
            <div className="border-l border-[var(--a-rule)] pl-3">
              <dt className="text-xs text-[var(--a-muted)]">{copy.heroStat3Label}</dt>
              <dd className="font-code mt-1 text-lg font-semibold text-[var(--a-ink)] sm:text-xl">
                {lang === 'es' ? '$10/mes' : '$10/mo'}
              </dd>
            </div>
          </dl>
        </div>

        {/* Asterisk-style watercolor glaze composited directly into Warm Sandstone */}
        <div className="lg:col-span-5">
          <figure className="relative overflow-hidden rounded-2xl">
            <img
              src="/images/hero-watercolor-ruta.jpg"
              alt={
                lang === 'es'
                  ? 'Acuarela botánica de Salcoatitán y Ruta de las Flores con botica rural y mensajero en moto'
                  : 'Botanical watercolor illustration of Salcoatitán and Ruta de las Flores apothecary and moto courier'
              }
              className="wc-glaze aspect-[16/10] w-full object-cover lg:aspect-[4/3]"
            />
            <figcaption className="mt-2 flex items-center justify-between gap-2 border-t border-[var(--a-rule)] pt-2 text-xs text-[var(--a-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[var(--a-accent)]" aria-hidden="true" />
                Salcoatitán · 13.8333° N, 89.7000° W
              </span>
              <span className="font-code">
                {lang === 'es' ? 'Radio 5 km' : '5 km radius'}
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
