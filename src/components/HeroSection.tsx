'use client';

import React from 'react';
import { ArrowRight, Bike, HeartPulse, MapPin, PackageSearch, Search, Wallet } from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { UI_COPY } from '@/lib/i18n';
import { BloomField } from './BloomField';

// 1×1 transparent gif: phones (< lg) never download the hero photo they don't display.
const BLANK_PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

export function HeroSection() {
  const { lang, openSpecialOrder } = useAppState();
  const copy = UI_COPY[lang];
  const isEs = lang === 'es';

  const tasks = [
    {
      key: 'sick',
      href: '#diagnostico',
      icon: <HeartPulse className="h-5 w-5" aria-hidden="true" />,
      tile: 'bg-[var(--a-blue-soft)] text-[var(--a-accent)]',
      title: copy.taskSickTitle,
      hint: copy.taskSickHint,
    },
    {
      key: 'find',
      href: '#catalogo',
      icon: <Search className="h-5 w-5" aria-hidden="true" />,
      tile: 'bg-[var(--a-leaf-soft)] text-[var(--a-leaf)]',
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
    'task-row group flex w-full cursor-pointer items-center gap-3.5 rounded-2xl border border-[var(--a-rule)] bg-[var(--a-well)] px-4 py-3.5 text-left hover:border-[var(--a-accent)]/40';

  return (
    <section className="relative isolate overflow-hidden border-b border-[var(--a-rule)] bg-[var(--a-bg)]">
      <BloomField />

      <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 pb-8 pt-7 sm:px-6 sm:pb-12 sm:pt-12 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--a-muted)]">
            <MapPin className="h-4 w-4 text-[var(--a-accent)]" aria-hidden="true" />
            {copy.heroEyebrow}
          </p>

          <h1 className="font-display mt-3 max-w-[16ch] text-[2.15rem] font-semibold leading-[1.05] text-[var(--a-ink)] sm:text-5xl">
            {copy.heroTitle}{' '}
            <span className="text-[var(--a-accent)]">{copy.heroTitleItalic}</span>
          </h1>

          <p className="mt-3.5 max-w-[44ch] text-base leading-relaxed text-[var(--a-muted)] sm:text-lg">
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

          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--a-muted)]">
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

        {/* Pharmacy shelf photography — trust over illustration. Desktop only.
            NOTE: currently a generated stand-in; swap for a photo of Diego's actual shelf. */}
        <div className="hidden lg:col-span-6 lg:block">
          <figure className="relative overflow-hidden rounded-3xl border border-[var(--a-rule)] bg-[var(--a-surface)] shadow-[var(--shadow-soft)]">
            <picture>
              <source media="(max-width: 1023px)" srcSet={BLANK_PIXEL} />
              <source srcSet="/images/hero-shelf.webp" type="image/webp" />
              <img
                src="/images/shelf-supplements.jpg"
                alt={
                  isEs
                    ? 'Estante de farmacia con Melatonina, Vitamina D3, Magnesio, Yodo y Atarax'
                    : 'Pharmacy shelf stocked with Melatonin, Vitamin D3, Magnesium, Iodine and Atarax'
                }
                width={1152}
                height={864}
                fetchPriority="high"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
            </picture>
            <figcaption className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 rounded-2xl bg-white/92 px-3.5 py-2.5 text-sm backdrop-blur">
              <span className="inline-flex items-center gap-2 font-semibold text-[var(--a-ink)]">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--a-leaf)]" />
                {isEs ? 'Vitaminas y suplementos difíciles de hallar' : 'Hard-to-find vitamins & supplements'}
              </span>
              <span className="text-[var(--a-muted)]">{isEs ? 'Imagen de ejemplo' : 'Example image'}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
