import React from 'react';

/**
 * Five-petal flower (maquilishuat / izote silhouette) whose petals unfold once on load.
 * Pure SVG + CSS (see `.bloom` in globals.css) — zero JS, compositor-only transforms,
 * and fully static under prefers-reduced-motion.
 */
export function Bloom({
  size,
  petal,
  core,
  delayMs = 0,
  petals = 5,
  className = '',
  style,
}: {
  size: number;
  petal: string;
  core: string;
  delayMs?: number;
  petals?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const step = 360 / petals;
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={`bloom ${className}`}
      style={{ ...style, ['--d' as string]: `${delayMs}ms` }}
    >
      {Array.from({ length: petals }).map((_, i) => (
        <ellipse
          key={i}
          className="petal"
          cx="50"
          cy="27"
          rx="15"
          ry="23"
          fill={petal}
          style={{ ['--r' as string]: `${i * step}deg`, ['--i' as string]: i }}
        />
      ))}
      <circle className="core" cx="50" cy="50" r="9" fill={core} />
    </svg>
  );
}

/** Brand mark: a small cobalt bloom with a sun-gold core (replaces the ❀ glyph). */
export function FlowerMark({ size = 36, onDark = false }: { size?: number; onDark?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full ${
        onDark ? 'bg-white/10' : 'bg-[var(--a-blue-soft)]'
      }`}
      style={{ width: size, height: size }}
    >
      <Bloom
        size={Math.round(size * 0.78)}
        petal={onDark ? '#CFE2FB' : 'var(--a-accent)'}
        core="var(--a-yellow)"
        className="bloom-mark"
      />
    </span>
  );
}

/**
 * Ambient hero backdrop: two soft Semi-style light leaks (sky + sun) and a handful of
 * pale blooms tucked into the edges, never behind text.
 */
export function BloomField() {
  return (
    <div className="bloom-field" aria-hidden="true">
      <span
        className="bloom-leak"
        style={{ width: 340, height: 340, right: -90, top: -120, background: '#CFE2FB', ['--d' as string]: '0ms' }}
      />
      <span
        className="bloom-leak"
        style={{ width: 260, height: 260, left: -110, bottom: -120, background: '#FFE7A3', ['--d' as string]: '250ms' }}
      />

      {/* Top-right cluster */}
      <Bloom size={92} petal="#D6E6FC" core="#F5C235" delayMs={150} style={{ right: -26, top: -22 }} />
      <Bloom size={46} petal="#FFF0C2" core="#1A5FD6" delayMs={420} className="hidden sm:block" style={{ right: 78, top: 10 }} />
      <Bloom size={34} petal="#D3EEDF" core="#F5C235" delayMs={650} style={{ right: 52, top: 58 }} />

      {/* Bottom-left accents (hidden on the narrowest phones to keep the first screen calm) */}
      <Bloom
        size={58}
        petal="#FFF0C2"
        core="#147A55"
        delayMs={520}
        className="hidden sm:block"
        style={{ left: -16, bottom: 22 }}
      />
      <Bloom
        size={30}
        petal="#D6E6FC"
        core="#F5C235"
        delayMs={800}
        className="hidden sm:block"
        style={{ left: 40, bottom: 8 }}
      />
    </div>
  );
}
