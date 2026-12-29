# AGENTS.md — Farmacias Las Flores Operational Workflow

> Visual, typographic, chromatic, and layout rules live exclusively in [`STYLES.md`](./STYLES.md) and [`ART_DIRECTION.md`](./ART_DIRECTION.md).

## Commands
- `npm run dev` — Start local Next.js dev server on `http://localhost:3460`
- `npm run test:unit` — Run Node native TypeScript unit tests (`tests/*.test.ts`)
- `npm run build` — Run TypeScript check and Next.js production build
- `npm run start` — Serve production build on port `3460`

## Environment & Secrets
- Store `GEMINI_API_KEY` in `.env.local` (gitignored) and in Vercel project environment variables.
- Never commit `.env.local` or print API keys to stdout or client bundles.
- All Gemini calls run strictly server-side under `src/app/api/ai/*` using the multi-model fallback cascade with deterministic local-first fallback so the public preview never breaks.
