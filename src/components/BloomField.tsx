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

/** Brand mark: a small terracotta bloom with a marigold core (replaces the ❀ glyph). */
export function FlowerMark({ size = 36, onDark = false }: { size?: number; onDark?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full ${
        onDark ? 'bg-white/10' : 'bg-[var(--a-clay-soft)]'
      }`}
      style={{ width: size, height: size }}
    >
      <Bloom
        size={Math.round(size * 0.78)}
        petal={onDark ? '#F7C6B5' : 'var(--a-clay)'}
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
        style={{ width: 340, height: 340, right: -90, top: -120, background: '#FCD9C4', ['--d' as string]: '0ms' }}
      />
      <span
        className="bloom-leak"
        style={{ width: 260, height: 260, left: -110, bottom: -120, background: '#CDEBE4', ['--d' as string]: '250ms' }}
      />

      {/* Top-right cluster: coral, marigold, jacaranda */}
      <Bloom size={92} petal="#F7C6B5" core="#F2B33D" delayMs={150} style={{ right: -26, top: -22 }} />
      <Bloom
        size={46}
        petal="#FBDDA0"
        core="#B8492B"
        delayMs={420}
        className="hidden sm:block"
        style={{ right: 78, top: 10 }}
      />
      <Bloom size={34} petal="#D9CFF0" core="#F2B33D" delayMs={650} style={{ right: 52, top: 58 }} />

      {/* Bottom-left accents: turquoise and marigold (hidden on the narrowest phones) */}
      <Bloom
        size={58}
        petal="#BFE3DC"
        core="#F2B33D"
        delayMs={520}
        className="hidden sm:block"
        style={{ left: -16, bottom: 22 }}
      />
      <Bloom
        size={30}
        petal="#FBDDA0"
        core="#0F766E"
        delayMs={800}
        className="hidden sm:block"
        style={{ left: 40, bottom: 8 }}
      />
    </div>
  );
}
