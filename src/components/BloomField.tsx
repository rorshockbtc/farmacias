import React from 'react';

/**
 * Passion Flower (Passiflora / Flor de Pasión):
 * 10 pointed outer sepals & inner petals, 20 radiating corona filaments,
 * golden anther ring, and the iconic 3-armed stigma center.
 */
export function PassionFlower({
  size = 104,
  outerPetal = '#DFD6F7',
  innerPetal = '#ECE6FC',
  coronaColor = '#7A5CC7',
  accentColor = '#B8492B',
  coreColor = '#F2B33D',
  delayMs = 0,
  className = '',
  style,
}: {
  size?: number;
  outerPetal?: string;
  innerPetal?: string;
  coronaColor?: string;
  accentColor?: string;
  coreColor?: string;
  delayMs?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const rays = Array.from({ length: 20 }, (_, i) => (i * 360) / 20);
  const sepals = [0, 72, 144, 216, 288];
  const innerPetals = [36, 108, 180, 252, 324];

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={`tropical-flower ${className}`}
      style={{ ...style, ['--d' as string]: `${delayMs}ms` }}
    >
      {/* 5 pointed outer sepals */}
      {sepals.map((deg, i) => (
        <path
          key={`s-${deg}`}
          className="petal"
          d="M50 48 C43 36, 42 17, 50 4 C58 17, 57 36, 50 48 Z"
          fill={outerPetal}
          style={{ ['--r' as string]: `${deg}deg`, ['--i' as string]: i }}
        />
      ))}

      {/* 5 inner pointed petals */}
      {innerPetals.map((deg, i) => (
        <path
          key={`p-${deg}`}
          className="petal"
          d="M50 48 C44 37, 44 20, 50 9 C56 20, 56 37, 50 48 Z"
          fill={innerPetal}
          style={{ ['--r' as string]: `${deg}deg`, ['--i' as string]: i + 2 }}
        />
      ))}

      {/* Signature radiating Passiflora corona filaments */}
      <g className="corona">
        <circle cx="50" cy="50" r="14.5" fill="none" stroke={outerPetal} strokeWidth="2.4" />
        {rays.map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const x1 = 50 + Math.cos(rad) * 11;
          const y1 = 50 + Math.sin(rad) * 11;
          const x2 = 50 + Math.cos(rad) * 28;
          const y2 = 50 + Math.sin(rad) * 28;
          return (
            <line
              key={`r-${deg}`}
              x1={x1.toFixed(1)}
              y1={y1.toFixed(1)}
              x2={x2.toFixed(1)}
              y2={y2.toFixed(1)}
              stroke={coronaColor}
              strokeOpacity="0.68"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          );
        })}
        <circle cx="50" cy="50" r="20.5" fill="none" stroke={coreColor} strokeOpacity="0.45" strokeWidth="1.1" strokeDasharray="2 3" />
      </g>

      {/* Center ovary, 5 golden anthers, and 3 Passiflora stigmas */}
      <g className="core">
        <circle cx="50" cy="50" r="8.2" fill={coreColor} fillOpacity="0.92" />
        {[0, 72, 144, 216, 288].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const ax = 50 + Math.cos(rad) * 11.2;
          const ay = 50 + Math.sin(rad) * 11.2;
          return (
            <ellipse
              key={`a-${deg}`}
              cx={ax.toFixed(1)}
              cy={ay.toFixed(1)}
              rx="2.3"
              ry="1.2"
              fill="#6AA856"
              transform={`rotate(${deg} ${ax.toFixed(1)} ${ay.toFixed(1)})`}
            />
          );
        })}
        {[210, 330, 90].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const sx = 50 + Math.cos(rad) * 8.5;
          const sy = 50 + Math.sin(rad) * 8.5;
          return (
            <g key={`st-${deg}`}>
              <line
                x1="50"
                y1="50"
                x2={sx.toFixed(1)}
                y2={sy.toFixed(1)}
                stroke={accentColor}
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <circle cx={sx.toFixed(1)} cy={sy.toFixed(1)} r="2.2" fill={accentColor} />
            </g>
          );
        })}
        <circle cx="50" cy="50" r="2.4" fill="#FCFBF8" />
      </g>
    </svg>
  );
}

/**
 * Tropical Hibiscus (Clavelón / Flor de Jamaica):
 * 5 broad, ruffled overlapping heart-shaped petals + projecting golden stamen column.
 */
export function HibiscusBloom({
  size = 76,
  petal = '#F4AFA0',
  throat = '#CF674D',
  stamen = '#F2B33D',
  delayMs = 0,
  className = '',
  style,
}: {
  size?: number;
  petal?: string;
  throat?: string;
  stamen?: string;
  delayMs?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const angles = [0, 72, 144, 216, 288];
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={`tropical-flower ${className}`}
      style={{ ...style, ['--d' as string]: `${delayMs}ms` }}
    >
      {angles.map((deg, i) => (
        <g
          key={deg}
          className="petal"
          style={{ ['--r' as string]: `${deg}deg`, ['--i' as string]: i }}
        >
          <path
            d="M50 50 C34 42, 23 21, 37 11 C44 6, 48 10, 50 13 C52 10, 56 6, 63 11 C77 21, 66 42, 50 50 Z"
            fill={petal}
            fillOpacity="0.88"
          />
          <path
            d="M50 49 C46 41, 44 33, 50 28 C56 33, 54 41, 50 49 Z"
            fill={throat}
            fillOpacity="0.34"
          />
        </g>
      ))}
      <g className="core">
        <circle cx="50" cy="50" r="6" fill={throat} fillOpacity="0.72" />
        <path
          d="M50 50 Q55 37 62 27"
          fill="none"
          stroke={throat}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <circle cx="59" cy="30" r="2.2" fill={stamen} />
        <circle cx="63.5" cy="27.5" r="2.4" fill={stamen} />
        <circle cx="61.5" cy="23.5" r="2.1" fill={stamen} />
        <circle cx="57" cy="25.5" r="1.9" fill={stamen} />
      </g>
    </svg>
  );
}

/**
 * Bougainvillea (Veranera de Ruta de las Flores):
 * 3 pointed papery bracts cradling tiny cream tubular blossoms.
 */
export function BougainvilleaCluster({
  size = 74,
  bract = '#EFA195',
  vein = '#C86455',
  delayMs = 0,
  className = '',
  style,
}: {
  size?: number;
  bract?: string;
  vein?: string;
  delayMs?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const angles = [15, 135, 255];
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={`tropical-flower ${className}`}
      style={{ ...style, ['--d' as string]: `${delayMs}ms` }}
    >
      {angles.map((deg, i) => (
        <g
          key={deg}
          className="petal"
          style={{ ['--r' as string]: `${deg}deg`, ['--i' as string]: i }}
        >
          <path
            d="M50 49 C35 40, 32 19, 50 6 C68 19, 65 40, 50 49 Z"
            fill={bract}
            fillOpacity="0.86"
          />
          <line
            x1="50"
            y1="46"
            x2="50"
            y2="13"
            stroke={vein}
            strokeOpacity="0.32"
            strokeWidth="1.2"
          />
        </g>
      ))}
      <g className="core">
        <circle cx="46.5" cy="48" r="3" fill="#FFF8E6" stroke="#E7A93A" strokeWidth="1" />
        <circle cx="53.5" cy="48.5" r="3" fill="#FFF8E6" stroke="#E7A93A" strokeWidth="1" />
        <circle cx="50" cy="54" r="3" fill="#FFF8E6" stroke="#E7A93A" strokeWidth="1" />
      </g>
    </svg>
  );
}

/**
 * Plumeria / Flor de Mayo:
 * 5 swirling overlapping tropical pinwheel petals with warm mango-gold throat.
 */
export function PlumeriaBloom({
  size = 52,
  petal = '#FCE8B6',
  center = '#F2B33D',
  delayMs = 0,
  className = '',
  style,
}: {
  size?: number;
  petal?: string;
  center?: string;
  delayMs?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const angles = [0, 72, 144, 216, 288];
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={`tropical-flower ${className}`}
      style={{ ...style, ['--d' as string]: `${delayMs}ms` }}
    >
      {angles.map((deg, i) => (
        <path
          key={deg}
          className="petal"
          d="M50 50 C38 41, 34 19, 46 8 C56 6, 65 18, 60 35 C57 44, 53 48, 50 50 Z"
          fill={petal}
          stroke={center}
          strokeOpacity="0.28"
          strokeWidth="1"
          style={{ ['--r' as string]: `${deg}deg`, ['--i' as string]: i }}
        />
      ))}
      <circle className="core" cx="50" cy="50" r="9.5" fill={center} fillOpacity="0.88" />
    </svg>
  );
}

/**
 * Brand Mark: tropical 5-petal Flor de Mayo / Hibiscus pinwheel in terracotta + marigold.
 */
export function FlowerMark({ size = 36, onDark = false }: { size?: number; onDark?: boolean }) {
  const angles = [0, 72, 144, 216, 288];
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full ${
        onDark ? 'bg-white/12' : 'bg-[var(--a-clay-soft)]'
      }`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 100 100"
        width={Math.round(size * 0.8)}
        height={Math.round(size * 0.8)}
        aria-hidden="true"
        focusable="false"
        className="tropical-flower bloom-mark"
      >
        {angles.map((deg, i) => (
          <path
            key={deg}
            className="petal"
            d="M50 50 C37 42, 33 18, 47 9 C56 6, 66 17, 61 34 C58 43, 53 48, 50 50 Z"
            fill={onDark ? '#F7C6B5' : 'var(--a-clay)'}
            style={{ ['--r' as string]: `${deg}deg`, ['--i' as string]: i }}
          />
        ))}
        <circle className="core" cx="50" cy="50" r="10" fill="var(--a-yellow)" />
        <circle className="core" cx="50" cy="50" r="4" fill={onDark ? '#2B211C' : '#FFFFFF'} fillOpacity="0.8" />
      </svg>
    </span>
  );
}

/**
 * Ambient tropical Ruta de las Flores hero backdrop:
 * Subtly spreading botanical vines & curling passion-flower tendrils framing the margins,
 * with blooming Passion Flowers (Passiflora), Hibiscus, Bougainvillea (Veranera), and
 * Flor de Mayo (Plumeria) that animate in once and then hold calm.
 */
export function BloomField() {
  return (
    <div className="bloom-field" aria-hidden="true">
      {/* Soft tropical morning light leaks */}
      <span
        className="bloom-leak"
        style={{
          width: 380,
          height: 380,
          right: -100,
          top: -130,
          background: '#FCD9C4',
          ['--d' as string]: '0ms',
        }}
      />
      <span
        className="bloom-leak"
        style={{
          width: 300,
          height: 300,
          left: -110,
          bottom: -120,
          background: '#CDEBE4',
          ['--d' as string]: '250ms',
        }}
      />

      {/* Top-right spreading tropical vine + curling tendrils + leaves */}
      <svg
        viewBox="0 0 460 320"
        width="460"
        height="320"
        className="vine-svg right-0 top-0 w-[260px] sm:w-[390px] lg:w-[460px] h-auto"
      >
        {/* Main sweeping vine from top-right edge */}
        <path
          pathLength={1000}
          className="vine-stem"
          d="M 465 -8 C 415 26, 360 22, 312 52 C 266 80, 214 68, 152 44 C 110 28, 72 34, 34 14"
          fill="none"
          stroke="#468336"
          strokeOpacity="0.50"
          strokeWidth="2.6"
          strokeLinecap="round"
          style={{ ['--d' as string]: '0ms' }}
        />
        {/* Secondary downward branch along right edge */}
        <path
          pathLength={1000}
          className="vine-stem"
          d="M 432 14 C 418 76, 444 128, 412 192 C 392 232, 410 272, 386 310"
          fill="none"
          stroke="#468336"
          strokeOpacity="0.46"
          strokeWidth="2.2"
          strokeLinecap="round"
          style={{ ['--d' as string]: '280ms' }}
        />
        {/* Curling passion-flower tendrils */}
        <path
          pathLength={1000}
          className="vine-tendril"
          d="M 278 65 C 264 82, 274 102, 256 105 C 244 107, 240 94, 250 88 C 258 84, 264 92, 258 98"
          fill="none"
          stroke="#468336"
          strokeOpacity="0.52"
          strokeWidth="1.65"
          strokeLinecap="round"
          style={{ ['--d' as string]: '750ms' }}
        />
        <path
          pathLength={1000}
          className="vine-tendril"
          d="M 417 154 C 392 162, 386 144, 372 152 C 362 158, 366 170, 376 168 C 383 166, 382 157, 375 158"
          fill="none"
          stroke="#468336"
          strokeOpacity="0.48"
          strokeWidth="1.55"
          strokeLinecap="round"
          style={{ ['--d' as string]: '980ms' }}
        />
        <path
          pathLength={1000}
          className="vine-tendril"
          d="M 122 38 C 108 54, 118 68, 102 72 C 92 74, 88 64, 96 60"
          fill="none"
          stroke="#468336"
          strokeOpacity="0.44"
          strokeWidth="1.45"
          strokeLinecap="round"
          style={{ ['--d' as string]: '1150ms' }}
        />

        {/* Budding tropical leaves along top-right vine */}
        <path
          className="vine-leaf"
          d="M 358 32 C 344 12, 326 8, 314 14 C 326 28, 342 36, 358 32 Z"
          fill="#68A455"
          fillOpacity="0.46"
          style={{ ['--d' as string]: '360ms' }}
        />
        <path
          className="vine-leaf"
          d="M 308 54 C 318 76, 336 84, 348 76 C 340 62, 326 52, 308 54 Z"
          fill="#4E8E3E"
          fillOpacity="0.42"
          style={{ ['--d' as string]: '520ms' }}
        />
        <path
          className="vine-leaf"
          d="M 220 64 C 204 44, 186 44, 174 52 C 188 66, 204 72, 220 64 Z"
          fill="#68A455"
          fillOpacity="0.44"
          style={{ ['--d' as string]: '720ms' }}
        />
        <path
          className="vine-leaf"
          d="M 164 48 C 170 68, 184 76, 196 70 C 190 58, 178 48, 164 48 Z"
          fill="#4E8E3E"
          fillOpacity="0.38"
          style={{ ['--d' as string]: '920ms' }}
        />
        <path
          className="vine-leaf"
          d="M 426 106 C 402 98, 390 108, 388 122 C 404 124, 418 118, 426 106 Z"
          fill="#68A455"
          fillOpacity="0.46"
          style={{ ['--d' as string]: '660ms' }}
        />
        <path
          className="vine-leaf"
          d="M 412 198 C 432 206, 444 222, 438 236 C 422 228, 412 214, 412 198 Z"
          fill="#4E8E3E"
          fillOpacity="0.42"
          style={{ ['--d' as string]: '960ms' }}
        />
        <path
          className="vine-leaf"
          d="M 398 256 C 378 248, 366 258, 366 270 C 380 272, 392 266, 398 256 Z"
          fill="#68A455"
          fillOpacity="0.40"
          style={{ ['--d' as string]: '1140ms' }}
        />
      </svg>

      {/* Bottom-left spreading tropical vine + tendril + leaves */}
      <svg
        viewBox="0 0 380 220"
        width="380"
        height="220"
        className="vine-svg bottom-0 left-0 w-[200px] sm:w-[320px] lg:w-[380px] h-auto"
      >
        <path
          pathLength={1000}
          className="vine-stem"
          d="M -10 202 C 36 172, 74 188, 128 164 C 176 142, 224 166, 286 196 C 318 212, 344 208, 372 218"
          fill="none"
          stroke="#468336"
          strokeOpacity="0.44"
          strokeWidth="2.2"
          strokeLinecap="round"
          style={{ ['--d' as string]: '300ms' }}
        />
        <path
          pathLength={1000}
          className="vine-stem"
          d="M 18 186 C 12 134, 34 94, 14 42"
          fill="none"
          stroke="#468336"
          strokeOpacity="0.38"
          strokeWidth="1.9"
          strokeLinecap="round"
          style={{ ['--d' as string]: '520ms' }}
        />
        <path
          pathLength={1000}
          className="vine-tendril"
          d="M 164 152 C 172 132, 158 120, 172 114 C 184 110, 190 122, 180 128 C 174 131, 170 124, 176 121"
          fill="none"
          stroke="#468336"
          strokeOpacity="0.46"
          strokeWidth="1.5"
          strokeLinecap="round"
          style={{ ['--d' as string]: '1050ms' }}
        />
        <path
          className="vine-leaf"
          d="M 64 176 C 54 154, 66 138, 82 136 C 84 152, 78 166, 64 176 Z"
          fill="#68A455"
          fillOpacity="0.42"
          style={{ ['--d' as string]: '620ms' }}
        />
        <path
          className="vine-leaf"
          d="M 122 166 C 138 182, 156 184, 166 174 C 154 162, 138 158, 122 166 Z"
          fill="#4E8E3E"
          fillOpacity="0.38"
          style={{ ['--d' as string]: '820ms' }}
        />
        <path
          className="vine-leaf"
          d="M 226 168 C 236 146, 254 142, 266 150 C 254 162, 240 168, 226 168 Z"
          fill="#68A455"
          fillOpacity="0.40"
          style={{ ['--d' as string]: '980ms' }}
        />
      </svg>

      {/* Top-right tropical flower cluster anchored inside the visible frame */}
      <PassionFlower
        size={112}
        delayMs={320}
        style={{ right: 10, top: 8 }}
      />
      <HibiscusBloom
        size={72}
        delayMs={640}
        className="hidden sm:block"
        style={{ right: 124, top: 14 }}
      />
      <PlumeriaBloom
        size={48}
        delayMs={900}
        style={{ right: 56, top: 112 }}
      />
      <BougainvilleaCluster
        size={58}
        delayMs={1120}
        className="hidden lg:block"
        style={{ right: 6, top: 176 }}
      />

      {/* Bottom-left tropical cluster anchored to the bottom vine */}
      <BougainvilleaCluster
        size={74}
        delayMs={720}
        className="hidden sm:block"
        style={{ left: 8, bottom: 18 }}
      />
      <PassionFlower
        size={58}
        outerPetal="#CBE8E1"
        innerPetal="#E3F4F0"
        coronaColor="#0F766E"
        accentColor="#B8492B"
        delayMs={980}
        className="hidden sm:block"
        style={{ left: 78, bottom: 4 }}
      />
      <PlumeriaBloom
        size={38}
        delayMs={1180}
        className="hidden md:block"
        style={{ left: 152, bottom: 20 }}
      />
    </div>
  );
}
