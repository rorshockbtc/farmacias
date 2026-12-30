'use client';

import React, { useMemo } from 'react';
import {
  ArrowRight,
  Bike,
  Clock,
  HeartPulse,
  MapPin,
  PackageSearch,
  Search,
  Wallet,
} from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { computeEstimatedDelivery } from '@/lib/geo-delivery';
import { UI_COPY } from '@/lib/i18n';
import { BloomField } from './BloomField';

// 1×1 transparent gif: phones (< lg) never download desktop-only imagery.
const BLANK_PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

export function HeroSection() {
  const { lang, openSpecialOrder } = useAppState();
  const copy = UI_COPY[lang];
  const isEs = lang === 'es';

  const nextMoto = useMemo(() => computeEstimatedDelivery(2.5), []);

  const tasks = [
    {
      key: 'sick',
      href: '#diagnostico',
      icon: <HeartPulse className="h-5 w-5" aria-hidden="true" />,
      tile: 'bg-[var(--a-clay-soft)] text-[var(--a-clay)]',
      title: copy.taskSickTitle,
      hint: copy.taskSickHint,
    },
    {
      key: 'find',
      href: '#catalogo',
      icon: <Search className="h-5 w-5" aria-hidden="true" />,
      tile: 'bg-[var(--a-blue-soft)] text-[var(--a-accent)]',
      title: copy.taskFindTitle,
      hint: copy.taskFindHint,
    },
    {
      key: 'special',
      onClick: () => openSpecialOrder(''),
      icon: <PackageSearch className="h-5 w-5" aria-hidden="true" />,
      tile: 'bg-[var(--a-yellow-soft)] text-[var(--a-yellow-ink)]',
      title: copy.taskSpecialTitle,
      hint: copy.taskSpecialHint,
    },
  ];

  const rowClass =
    'task-row group flex w-full cursor-pointer items-center gap-3.5 rounded-2xl border border-[var(--a-rule)] bg-[var(--a-well)]/95 px-4 py-3.5 text-left backdrop-blur-xs hover:border-[var(--a-accent)]/40';

  return (
    <section className="relative isolate overflow-hidden border-b border-[var(--a-rule)] bg-[var(--a-bg)]">
      <BloomField />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 pb-8 pt-7 sm:px-6 sm:pb-12 sm:pt-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--a-muted)]">
            <MapPin className="h-4 w-4 shrink-0 text-[var(--a-clay)]" aria-hidden="true" />
            <span>{copy.heroEyebrow}</span>
          </p>

          <h1 className="font-display mt-3 text-[2.1rem] font-semibold leading-[1.06] text-[var(--a-ink)] sm:text-[2.85rem]">
            {copy.heroTitle}{' '}
            <span className="text-[var(--a-clay)]">{copy.heroTitleItalic}</span>
          </h1>

          <p className="mt-3.5 max-w-[44ch] text-base leading-relaxed text-[var(--a-muted)]">
            {copy.heroDek}
          </p>

          <ul className="mt-6 grid gap-2.5" aria-label={isEs ? '¿Qué necesitas?' : 'What do you need?'}>
            {tasks.map((task) => {
              const inner = (
                <>
                  <span
                    className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${task.tile}`}
                  >
                    {task.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-semibold text-[var(--a-ink)]">{task.title}</span>
                    <span className="block text-sm leading-snug text-[var(--a-muted)]">{task.hint}</span>
                  </span>
                  <ArrowRight
                    className="task-arrow h-5 w-5 shrink-0 text-[var(--a-muted)] group-hover:text-[var(--a-accent)]"
                    aria-hidden="true"
                  />
                </>
              );
              return (
                <li key={task.key}>
                  {task.href ? (
                    <a href={task.href} className={rowClass}>
                      {inner}
                    </a>
                  ) : (
                    <button type="button" onClick={task.onClick} className={rowClass}>
                      {inner}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm text-[var(--a-muted)]">
            <li className="inline-flex items-center gap-1.5">
              <Bike className="h-4 w-4 text-[var(--a-leaf)]" aria-hidden="true" />
              {copy.heroStat1Label}
            </li>
            <li className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[var(--a-leaf)]" aria-hidden="true" />
              {copy.heroStat2Label}
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Wallet className="h-4 w-4 text-[var(--a-leaf)]" aria-hidden="true" />
              {copy.heroStat3Label}
            </li>
          </ul>
        </div>

        {/* Generous desktop showcase: warm Ruta de las Flores watercolor + stocked shelf inset + live moto ETA */}
        <div className="hidden lg:col-span-7 lg:block">
          <div className="relative">
            <figure className="relative overflow-hidden rounded-3xl border border-[var(--a-rule)] bg-[var(--a-surface)] shadow-[var(--shadow-soft)]">
              <picture>
                <source media="(max-width: 1023px)" srcSet={BLANK_PIXEL} />
                <img
                  src="/images/hero-watercolor-ruta.jpg"
                  alt={
                    isEs
                      ? 'Botica local y entrega en moto por la Ruta de las Flores en El Salvador'
                      : 'Neighborhood botica and moto courier along Ruta de las Flores in Western El Salvador'
                  }
                  width={1248}
                  height={832}
                  fetchPriority="high"
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover"
                />
              </picture>

              {/* Top-left live next-moto ETA pill */}
              <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-white/94 px-4 py-2 text-sm font-semibold text-[var(--a-ink)] shadow-sm backdrop-blur">
                <Clock className="h-4 w-4 text-[var(--a-clay)]" aria-hidden="true" />
                <span>
                  {isEs ? 'Próxima moto:' : 'Next moto:'}{' '}
                  <strong className="text-[var(--a-accent-text)]">
                    {isEs ? nextMoto.shortEs : nextMoto.shortEn}
                  </strong>
                </span>
              </div>

              {/* Bottom caption strip with real-stock preview inset */}
              <figcaption className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-3 rounded-2xl bg-white/94 px-4 py-3 text-sm shadow-sm backdrop-blur">
                <div className="flex min-w-0 items-center gap-3">
                  <picture className="shrink-0">
                    <source media="(max-width: 1023px)" srcSet={BLANK_PIXEL} />
                    <source srcSet="/images/hero-shelf.webp" type="image/webp" />
                    <img
                      src="/images/shelf-supplements.jpg"
                      alt={
                        isEs
                          ? 'Estante de ejemplo con vitaminas y suplementos'
                          : 'Example pharmacy shelf with vitamins and supplements'
                      }
                      width={96}
                      height={72}
                      decoding="async"
                      className="h-12 w-16 rounded-lg border border-[var(--a-rule)] object-cover"
                    />
                  </picture>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[var(--a-ink)]">
                      {isEs
                        ? 'Salcoatitán · Red vecinal de farmacias'
                        : 'Salcoatitán · Neighborhood pharmacy network'}
                    </p>
                    <p className="truncate text-xs text-[var(--a-muted)]">
                      {isEs
                        ? 'Envío $1 (≤5 km) · $2 zona extendida · Sin dirección formal'
                        : '$1 delivery (≤5 km) · $2 extended · GPS pin & roadside notes'}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-[var(--a-leaf-soft)] px-3 py-1 text-xs font-semibold text-[var(--a-leaf-text)]">
                  {isEs ? 'Ilustración local' : 'Local artwork'}
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
