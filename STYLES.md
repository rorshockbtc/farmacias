# STYLES.md — Accént 3.0 Brand Adapter Contract (`farmacias-las-flores` · Pressed-Flower Botanical Apothecary & Salvadoran Añil)

> **Style Control Plane (`STYLES.md` vs. `AGENTS.md`)**: Operational agent rules live in `AGENTS.md`. All visual, typographic, chromatic, structural, and motion rules for **Farmacias Las Flores (`❀`)** live here, in [`ART_DIRECTION.md`](./ART_DIRECTION.md), and in [`src/app/globals.css`](./src/app/globals.css).
> Canonical Spec: https://design.pipes.pink · Studio: https://colonhyphenbracket.pink

---

## 1. Visual & Chromatic Invariants (`Botanical Herbarium & Añil Indigo`)

1. **Warm Linen Paper Canvas (85% Quiet Negative Space)**:
   - **Layer 0 · Page Canvas (`--a-bg`)**: `#F7F3EB` (Warm Linen Paper).
   - **Layer 1 · Architectural Strip (`--a-surface`)**: `#EFE9DD` (Pressed Parchment).
   - **Layer 2 · Inner Reading & Action Well (`--a-well`)**: `#FCFBF8` (Soft Apothecary Sheet).
   - **Primary Ink (`--a-ink`)**: `#1E242B` · **Muted (`--a-muted`)**: `#525B66` · **Hairline (`--a-rule`)**: `rgba(30, 36, 43, 0.12)`.

2. **Single Primary Action Fill (`color.one-focus`) + Muted Floral Petal Washes**:
   - **Historic Salvadoran Añil Indigo (`--a-accent` / `--a-accent-fill`)**: `#1F4E78` (`#FFFFFF` foreground, `8.4:1` WCAG AAA; hover `#163A59`; inline text `#1B446A`; soft wash `#E6EEF5`).
   - **Dusty Bougainvillea / Hibiscus Rose (`--a-pink`)**: `#A63A62` (`5.8:1` WCAG AA with white; hover `#8A2E50`; inline text `#84294B`; soft petal wash `#F4E6EC`).
   - **Pressed Marigold / Flor de Izote Ochre (`--a-yellow`)**: `#E6C77E` (soft wash `#F4EBD4`, border `#D2B36B`, dark ink `#5C4312`).
   - **Studio Signature**: Pure `#FA299E` is reserved exclusively for the Colon Hyphen Bracket `<Smile color="#FA299E" />` mark in `SiteFooter.tsx`.

3. **Human Editorial Typography (Zero Monospace / Zero All-Caps AI Eyebrows)**:
   - **Display (`--font-display`)**: `Fraunces` (`500`, `600`, `700`).
   - **Italic Editorial Voice (`--font-serif`)**: `Newsreader` (`400`, `500`, italic accents).
   - **Clinical UI & Tabular Numerals (`--font-sans`)**: `Plus Jakarta Sans` (`16px` base, `font-variant-numeric: tabular-nums`).
   - **Identity Mark (`--font-mark`)**: `Bricolage Grotesque` (`700`, `800`).

---

## 2. Layer 1 Mathematical & Mobile-First Invariants (`390×844` Mandatory Gate)

1. **Strict `13px` (`0.8125rem`) Typographic Floor**: `--text-xs` overridden to `0.8125rem`; zero `text-[10px]`, `text-[11px]`, or `text-[12px]` classes anywhere in `src/`.
2. **`44×44px` Minimum Interactive Touch Targets** (`min-h-[44px]`).
3. **Zero Nested Card Soup (`card.no-nesting`)** and **Zero Sparkle Slop (`ai.no-sparkle-slop`)**.
4. **Zero Horizontal Overflow (`mobile.overflow-clip`)**: `max-width: 100vw; overflow-x: clip;` on `html, body` and root shell.
5. **Native Top-Layer `<dialog closedby="any">`**: Opened via `.showModal()`, with `overscroll-behavior: contain` and Safari light-dismiss fallback.
