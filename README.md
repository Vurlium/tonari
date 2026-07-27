# Tonari (隣)

A Next.js UI prototype that helps Japanese speakers move from *correct* English to *natural*, local-sounding English. Pronunciation feedback uses real microphone capture; scoring and AI conversation are mocked via typed service stubs.

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## What is real vs mocked

| Real | Mocked (fixture data) |
| --- | --- |
| All pages, navigation, states | Speech scoring / phoneme analysis |
| `MediaRecorder` + live waveform | AI conversation partner |
| Theme, locale, silent mode | Auth, payments, database |
| Client-side filters & search | Progress persistence (sessionStorage only) |

## Project structure

```
src/
  app/              # Next.js App Router pages
  components/       # UI, layout, practice, conversation
  lib/
    fixtures/       # Seed content (18 phoneme groups, 14 scenarios, etc.)
    services/       # Typed async stubs — wire real backend here
    i18n/           # ja/en dictionaries
    audio/          # useRecorder, usePlayback hooks
  providers/        # Re-exports app-wide React context
```

## Key routes

- `/` — Landing
- `/demo` — Guest pronunciation trial (no account)
- `/practice/today` — Daily 5-phase session (signature flow)
- `/sounds` — Sound Lab (18 Japanese-speaker interference patterns)
- `/scenarios` — Roleplay library
- `/talk` — Free conversation

## Dev panel

In development, a panel appears bottom-right with toggles for: force mic denied, empty states, errors, slow network, and switching between `newUser` / `activeUser` fixtures.

Configure mock failure rate in `src/lib/config.ts`:

```ts
export const MOCK_FAILURE_RATE = 0; // set to 0.3 to test error UI
```

## Deploy to Vercel

1. Push to GitHub
2. Import repo at [vercel.com](https://vercel.com)
3. Framework preset: **Next.js** — defaults are fine
4. Deploy

## Spec

Full build specification: [BUILD_PROMPT.md](./BUILD_PROMPT.md)
