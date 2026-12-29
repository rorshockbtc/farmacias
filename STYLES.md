# STYLES.md — Accént 3.0 Brand Adapter Contract (`farmacias-las-flores` · El Salvador Sunlit Cobalt, Marigold Yellow & `#FA299E` Floral Pink)

> **Style Control Plane (`STYLES.md` vs. `AGENTS.md`)**: Operational agent rules live in `AGENTS.md`. All visual, typographic, chromatic, structural, and motion rules for **Farmacias Las Flores (`❀`)** live here, in [`ART_DIRECTION.md`](./ART_DIRECTION.md), and in [`src/app/globals.css`](./src/app/globals.css).
> Canonical Spec: https://design.pipes.pink · Studio: https://colonhyphenbracket.pink

---

## 1. Visual & Chromatic Invariants (`Sunlit El Salvador Folk Modernism`)

1. **Warm Sunlit Cream Paper Canvas (Never Cold Sterile White)**:
   - **Layer 0 · Page Canvas (`--a-bg`)**: `#FAF6EE` (Sunlit Cream).
   - **Layer 1 · Architectural Strip (`--a-surface`)**: `#F2ECDF` (Warm Sand).
   - **Layer 2 · Inner Reading & Action Well (`--a-well`)**: `#FFFFFF` (Crisp Card Sheet).
   - **Primary Ink (`--a-ink`)**: `#111827` · **Muted (`--a-muted`)**: `#4B5563` · **Hairline (`--a-rule`)**: `rgba(17, 24, 39, 0.12)`.

2. **Vibrant Salvadoran Blue + Bright Yellow + CHB Pink (`#FA299E`)**:
   - **Salvadoran Cobalt Blue (`--a-accent` / `--a-accent-fill`)**: `#0057B8` (`#FFFFFF` foreground, `6.9:1` WCAG AA/AAA; hover `#003F87`; inline text `#004A9F`; soft wash `#E0EEFF`).
   - **Bright Tropical Sunshine Yellow (`--a-yellow`)**: `#FACC15` (always paired with `#111827` dark ink, `14:1` contrast; soft tint `#FEF3C7`; warm amber border `#F59E0B`; warm text `#78350F`).
   - **Signature CHB Vibrant Pink (`--a-pink`)**: `#FA299E` (used on the `❀` mark, Special Order CTAs, active accents, and `<Smile color="#FA299E" />`; accessible inline pink text `#B81468`; soft wash `#FCE7F3`).
   - **Clinical Sky (`--a-sky` / `--a-sky-surface` / `--a-sky-ink`)**: `#0284C7` / `#E0F2FE` / `#0C4A6E`.

3. **Human Editorial Typography (Zero Monospace / Zero All-Caps AI Eyebrows)**:
   - **Display (`--font-display`)**: `Fraunces` (`600`, `700`).
   - **Italic Editorial Voice (`--font-serif`)**: `Newsreader` (`400`, `500`, italic accents).
   - **Clinical UI, Copy & Tabular Numerals (`--font-sans`)**: `Plus Jakarta Sans` (`16px` base, `font-variant-numeric: tabular-nums` for prices, distances, and metrics).
   - **Identity Mark (`--font-mark`)**: `Bricolage Grotesque` (`700`, `800`).
   - **Strict Ban on `JetBrains Mono` and All-Caps Monospace Eyebrows**: Eyebrows use warm, natural sentence-case pills in `Plus Jakarta Sans`.

---

## 2. Layer 1 Mathematical & Mobile-First Invariants (`390×844` Mandatory Gate)

1. **Strict `13px` (`0.8125rem`) Typographic Floor**: `--text-xs` overridden to `0.8125rem`; zero `text-[10px]`, `text-[11px]`, or `text-[12px]` classes anywhere in `src/`.
2. **`44×44px` Minimum Interactive Touch Targets** (`min-h-[44px]`).
3. **Zero Nested Card Soup (`card.no-nesting`)** and **Zero Sparkle Slop (`ai.no-sparkle-slop`)**.
4. **Zero Horizontal Overflow (`mobile.overflow-clip`)**: `max-width: 100vw; overflow-x: clip;` on `html, body` and root shell.
5. **Native Top-Layer `<dialog closedby="any">`**: Opened via `.showModal()`, with `overscroll-behavior: contain` and Safari light-dismiss fallback.
