# STYLES.md — Accént 3.0 Brand Adapter Contract (`farmacias-las-flores` · `hacienda-emerald` + Ruta Botanical Herbarium)

> **Style Control Plane (`STYLES.md` vs. `AGENTS.md`)**: Operational agent rules live in `AGENTS.md`. All visual, typographic, chromatic, structural, and motion rules for **Farmacias Las Flores (`❀`)** live here, in [`ART_DIRECTION.md`](./ART_DIRECTION.md), and in [`src/app/globals.css`](./src/app/globals.css).
> Canonical Spec: https://design.pipes.pink · Upstream Package: `accent-ui` (`vendor/accent-ui-1.1.0.tgz`)

---

## 1. Visual & Chromatic Invariants (`Botanical Apothecary over Warm Sandstone`)

1. **Warm Sandstone Paper Canvas (Never Sterile Clinical White)**:
   - **Layer 0 · Page Canvas (`--a-bg`)**: `#E8E2D5` (Warm Sandstone — calms eye fatigue during late-night symptom searches and bright mountain sun on phones).
   - **Layer 1 · Architectural Surface (`--a-surface` / `--a-card`)**: `#F3EFE9` (Archival Paper Strip).
   - **Layer 2 · Inner Reading & Action Well (`--a-well`)**: `#FAF8F5` (inputs, product ledgers, diagnostic cards, native dialogs).
   - **Primary Ink (`--a-ink`)**: `#111827` (`12.6:1` WCAG AAA on `#E8E2D5`).
   - **Muted Ink (`--a-muted`)**: `#4B5563` (`>= 5.1:1` WCAG AA on `#E8E2D5`).
   - **Hairlines (`--a-rule`)**: `rgba(17, 24, 39, 0.14)`.

2. **Hacienda Emerald Primary + Flor de Café Warm Accent + Sovereign Sky Clinical Telemetry**:
   - **Primary Botanical Emerald (`--a-accent` / `--a-accent-fill`)**: `#1B5E3A` (`#FFFFFF` foreground, `7.5:1` WCAG AAA; hover `#111827`; inline link `#14532D`).
   - **Flor de Café / Marigold Terracotta (`--wc-terracotta` / `--wc-marigold`)**: `#B45309` / `#C2410C` — scarce supplements, Bitcoin lightning badges, and >5 km zone markers.
   - **Sovereign Sky Clinical Telemetry (`--a-sky` / `--a-sky-surface` / `--a-sky-ink`)**: `#0369A1` / `#D4EBF5` / `#02212F` — doctor-verified stock and public-health surveillance indicators.
   - **CHB Heritage Mark**: `❀` rendered in `Bricolage Grotesque` Bold alongside `: - ]` colophon credit.

3. **Typography (Editorial Botanical × Clinical Precision)**:
   - **Display (`--font-display`)**: `Fraunces` (`600`, `700`, optical tracking `-0.03em`).
   - **Italic Editorial Voice (`--font-serif`)**: `Newsreader` (`400`, `500`, italic accents & tabular editorial numerals).
   - **Clinical UI & Copy (`--font-sans`)**: `Plus Jakarta Sans` (`16px` base, crisp Spanish diacritics).
   - **Identity Mark (`--font-mark`)**: `Bricolage Grotesque` (`700`, `800`).
   - **Telemetry & Pricing (`--font-jetbrains`)**: `JetBrains Mono` strictly for pill/blister/box prices, GPS km distances, sats/USD figures, and Monte Carlo percentiles.

---

## 2. Layer 1 Mathematical & Mobile-First Invariants (`390×844` Mandatory Gate)

1. **8-Point Spatial Grid**: Multiples of `4px` / `8px`.
2. **Strict `13px` (`0.8125rem`) Typographic Floor**: `--text-xs` overridden to `0.8125rem`; zero `text-[10px]`, `text-[11px]`, or `text-[12px]` classes anywhere in `src/`.
3. **`44×44px` Minimum Interactive Touch Targets**: Every button, tab, pill, slider, select, and input maintains `>= 44px` hit height.
4. **Zero Nested Card Soup (`card.no-nesting`)**: Divide siblings with `1px solid var(--a-rule)` hairlines and `--a-bg` / `--a-surface` / `--a-well` elevation steps.
5. **Zero Sparkle Slop (`ai.no-sparkle-slop`)**: Zero `Sparkles` icons or `✨` glyphs anywhere.
6. **Zero Horizontal Overflow (`mobile.overflow-clip`)**: `max-width: 100vw; overflow-x: clip;` on `html, body` and root shell; single sticky header (`56px` mobile / `64px` desktop); 4-column underline tab bar fitting cleanly within `390px`.
7. **Native Top-Layer `<dialog closedby="any">`**: Opened via `.showModal()`, with `overscroll-behavior: contain` and Safari backdrop-bounds light-dismiss fallback.
