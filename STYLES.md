# STYLES.md — Accént 3.0 Brand Adapter Contract (`farmacias-las-flores` · Cuscatlán Daylight)

> **Style Control Plane (`STYLES.md` vs. `AGENTS.md`)**: Operational agent rules live in `AGENTS.md`. All visual, typographic, chromatic, structural, and motion rules for **Farmacias Las Flores** live here, in [`ART_DIRECTION.md`](./ART_DIRECTION.md), and in [`src/app/globals.css`](./src/app/globals.css).
> Canonical Spec: https://design.pipes.pink · Studio: https://colonhyphenbracket.pink

---

## 1. Color — El Salvador flag + wreath, on clean clinical white

Vibrant like the region, calm enough for someone who feels sick. ~85% of every screen is white / near-white.

| Token | Hex | Role |
|---|---|---|
| `--a-bg` | `#FBFBF8` | Page canvas (faint warmth, never beige parchment) |
| `--a-surface` | `#EEF4FC` | Alternating section strip (pale flag-sky) |
| `--a-well` | `#FFFFFF` | Cards, inputs, header |
| `--a-ink` / `--a-muted` | `#16202C` / `#56606E` | Text (15.9:1 / 6.2:1) |
| `--a-accent*` | `#1A5FD6` (hover `#1450BF`, text `#1552C4`, soft `#E7EFFC`) | **Flag Cobalt — the only action color** (5.75:1 with white) |
| `--a-leaf*` | `#147A55` (text `#11684A`, soft `#E6F4EC`) | **Wreath Green — availability, delivery, success, "live"** |
| `--a-yellow*` | `#F5C235` (soft `#FFF4CC`, ink `#6B4D00`) | **Sun Gold — highlights, cart count, "hard to find"**. Always with dark ink; never as text on white |
| `--a-danger*` | `#B42318` / `#FEF1EF` | Red-flag medical warnings only |
| Heat scale | `#F5C235 → #F5A524 → #E4572E` | Public-health heat map only (sequential warm, never brand blue/green) |

**Semantic rule of thumb**: *ink = selected state* (language, category chips) · *cobalt = do something* · *green = it's available / it worked* · *gold = notice this* · *red = see a doctor*.

- No rose, pink, or mauve in the product UI (it read as a greeting card). Pure `#FA299E` is reserved exclusively for the Colon Hyphen Bracket `<Smile color="#FA299E" />` mark in `SiteFooter.tsx`.
- The WhatsApp preview (`WhatsAppSimDialog.tsx`) intentionally uses WhatsApp's own teal `#008069`, chat wallpaper `#EFEAE2` and read-receipt blue `#53BDEB` so people recognise it instantly.

## 2. Typography — two variable files

- **Display**: `Bricolage Grotesque` (variable, optical sizing, `600`, `letter-spacing: -0.02em`) via `.font-display`.
- **UI & body**: `Plus Jakarta Sans` (variable, `16px` base, `tabular-nums` via `.font-num`).
- No serif display, no italics, no monospace, no all-caps eyebrows. `.font-editorial` is kept as an alias to the sans so legacy markup never renders faux italics.

## 3. Motion — "bloom once, then be still"

- `BloomField` / `Bloom` / `FlowerMark` (`src/components/BloomField.tsx`): pale five-petal flowers unfold petal-by-petal on load (`petal-unfold`, 1.5s, 85ms stagger) with two soft Semi-style light leaks (`leak-arrive`). After ~2.5s **nothing moves** — no infinite loops beside content (WCAG 2.2.2, and kind to nauseous users).
- All motion is opt-in under `@media (prefers-reduced-motion: no-preference)` and uses only `transform` / `opacity`. Reduced motion shows the fully-bloomed static state.
- SVG petals rotate with `transform-box: view-box`; keep the viewBox at `0 0 100 100` with the flower centred at `50,50` (an offset viewBox breaks the rotation origin).
- Horizontal chip rows use `.chip-scroller` (Asterisk tablist technique): scroll-driven edge fades with registered `--fade-start/--fade-end`. Keep the explicit `animation-duration: auto` — the minifier otherwise writes `0s` and pins the fades on.

## 4. Layout & IA invariants (`390×844` mandatory gate)

1. **Task-first customer hero**: three tappable task rows — *I don't feel well* → `#diagnostico`, *Find a medicine* → `#catalogo`, *Can't find it?* → Special Order dialog. No B2B pricing (partner fees) on patient screens.
2. **≥ 13px text floor**, `16px+` body on phones, **≥ 44×44px** targets.
3. **No nested card soup**; product lists are hairline-divided rows with honest category icon tiles (no re-used shelf photos as product thumbnails).
4. **Zero horizontal overflow** (`max-width: 100vw; overflow-x: clip` on `html, body`, root shell).
5. Native `<dialog closedby="any">` via `.showModal()` with `overscroll-behavior: contain`.
6. Phones never download desktop-only imagery (`<picture>` with a blank `<source media="(max-width: 1023px)">`). Operator views (`Pharmacy`, `Diego`, `Doctor`) are `next/dynamic` so patients only download the storefront.
