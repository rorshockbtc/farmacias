# STYLES.md — Accént 3.0 Brand Adapter Contract (`farmacias-las-flores` · Ruta de las Flores)

> **Style Control Plane (`STYLES.md` vs. `AGENTS.md`)**: Operational agent rules live in `AGENTS.md`. All visual, typographic, chromatic, structural, and motion rules for **Farmacias Las Flores** live here, in [`ART_DIRECTION.md`](./ART_DIRECTION.md), and in [`src/app/globals.css`](./src/app/globals.css).
> Canonical Spec: https://design.pipes.pink · Studio: https://colonhyphenbracket.pink

---

## 1. Color — painted Ataco walls, coffee, marigold and jacaranda (softened)

Local and warm, never corporate; calm enough for someone who feels sick. Most of every screen is warm cream and white.

| Token | Hex | Role |
|---|---|---|
| `--a-bg` | `#FCFAF6` | Warm cream canvas |
| `--a-surface` | `#F6F1E8` | Sand strip, segmented controls |
| `--a-accent-wash` | `#EAF4F0` | Soft turquoise section (symptom assistant) |
| `--a-well` | `#FFFFFF` | Cards, inputs, header |
| `--a-ink` / `--a-muted` | `#2A2420` / `#6B6058` | Cocoa text (14.7:1 / 5.9:1) |
| `--a-accent*` | `#0F766E` (hover `#0B5F59`, text `#0D6B64`, soft `#E3F2EF`) | **Turquesa colonial — the only action color** (5.47:1 with white) |
| `--a-clay*` | `#B8492B` (text `#A8422A`, soft `#FBEAE2`) | **Barro / terracotta — brand mark, editorial accent, "I don't feel well"** |
| `--a-yellow*` | `#F2B33D` (soft `#FDF1D6`, ink `#7A5200`) | **Marigold — highlights, cart count, "hard to find"**; always with dark ink |
| `--a-lilac*` | `#5E4A9A` / `#EFEBF8` | **Jacaranda — sleep and anxiety** |
| `--a-leaf*` | `#3F7A2E` (text `#3A722A`, soft `#EEF5E6`) | **Huerta green — in stock, delivery, success** |
| `--a-danger*` | `#B42318` / `#FEF1EF` | Red-flag medical warnings only |
| Footer | `#2B211C` | Espresso (Ruta de las Flores is coffee country) |
| Heat scale | `#F2B33D → #F5A524 → #E4572E` | Public-health heat map only |

**Semantic rule of thumb**: *cocoa ink = selected state* · *turquoise = do something* · *green = available / it worked* · *marigold = notice this* · *terracotta = warmth and brand* · *red = see a doctor*.

- No corporate blue, no rose or mauve.
- Bloom petals use soft tints only: coral `#F7C6B5`, marigold `#FBDDA0`, turquoise `#BFE3DC`, jacaranda `#D9CFF0`; light leaks peach `#FCD9C4` + turquoise `#CDEBE4`. Pure `#FA299E` is reserved exclusively for the Colon Hyphen Bracket `<Smile color="#FA299E" />` mark in `SiteFooter.tsx`.
- The WhatsApp preview (`WhatsAppSimDialog.tsx`) intentionally uses WhatsApp's own teal `#008069`, chat wallpaper `#EFEAE2` and read-receipt blue `#53BDEB` so people recognise it instantly.

## 2. Typography — two variable files

- **Display**: `Bricolage Grotesque` (variable, optical sizing, `600`, `letter-spacing: -0.02em`) via `.font-display`.
- **UI & body**: `Plus Jakarta Sans` (variable, `16px` base, `tabular-nums` via `.font-num`).
- No serif display, no italics, no monospace, no all-caps eyebrows. `.font-editorial` is kept as an alias to the sans so legacy markup never renders faux italics.

## 3. Motion — tropical Ruta de las Flores flora & vines ("bloom once, then be still")

- `BloomField` / `PassionFlower` / `HibiscusBloom` / `BougainvilleaCluster` / `PlumeriaBloom` / `FlowerMark` (`src/components/BloomField.tsx`): authentic tropical Central American flora (Passiflora corona, ruffled hibiscus, 3-bract veranera, Flor de Mayo pinwheel) anchored to subtly spreading botanical vine stems and curling tendrils (`stroke-dashoffset` with `pathLength="1"`). After ~3.2s **nothing moves** — no infinite loops beside content (WCAG 2.2.2, and kind to nauseous users).
- All motion is opt-in under `@media (prefers-reduced-motion: no-preference)` and uses compositor/stroke properties. Reduced motion shows the fully-bloomed static vines and flowers.
- SVG petals rotate with `transform-box: view-box`; keep the viewBox at `0 0 100 100` with flowers centred at `50,50`.
- Horizontal chip rows use `.chip-scroller` (Asterisk tablist technique): scroll-driven edge fades with registered `--fade-start/--fade-end`. Keep the explicit `animation-duration: auto` — the minifier otherwise writes `0s` and pins the fades on.

## 4. Layout & IA invariants (`390×844` mandatory gate)

1. **Task-first customer hero**: three tappable task rows — *I don't feel well* → `#diagnostico`, *Find a medicine* → `#catalogo`, *Can't find it?* → Special Order dialog. No B2B pricing (partner fees) on patient screens.
2. **≥ 13px text floor**, `16px+` body on phones, **≥ 44×44px** targets.
3. **No nested card soup**; product lists are hairline-divided rows with honest category icon tiles (no re-used shelf photos as product thumbnails).
4. **Zero horizontal overflow** (`max-width: 100vw; overflow-x: clip` on `html, body`, root shell).
5. Native `<dialog closedby="any">` via `.showModal()` with `overscroll-behavior: contain`.
6. Phones never download desktop-only imagery (`<picture>` with a blank `<source media="(max-width: 1023px)">`). Operator views (`Pharmacy`, `Diego`, `Doctor`) are `next/dynamic` so patients only download the storefront.
