# BUILD PROMPT — Tonari (隣)

**A Next.js website that teaches Japanese speakers to speak natural, local-sounding English.**

> **UI/UX is the product.** Every screen, state, and interaction must be real and polished. **Pronunciation scoring and TTS** are wired to live external APIs via Next.js route handlers (see `API_DOCS.md`, `src/app/api/`). **Naturalness evaluation, conversation partner replies, and authentication** remain typed async stubs returning fixture data until LLM/auth backends exist. Do not call OpenAI/Gemini/etc. directly from the client.

---

## 0. How to use this document

Read the whole document before writing code. It is written to be executed without asking follow-up questions — every open decision has already been made and is stated here.

Order of work:

1. Scaffold the project and the design system (Sections 3, 4)
2. Create the type layer and service stubs with fixture data (Sections 9, 10, 11)
3. Build the shared shell and global components (Section 6)
4. Build routes in this order: `/practice/today` → `/home` → `/sounds` → `/scenarios` → `/talk` → `/progress` → `/onboarding` → `/demo` → marketing and settings (Section 7)
5. Verify against the Definition of Done (Section 15)

Build `/practice/today` first. It contains the pronunciation feedback screen, which is the heart of the product; everything else is scaffolding around it. If time is constrained, the pronunciation feedback screen must still be perfect.

**Live APIs already in this repo:** pronunciation evaluate/resolve, TTS, Groq Whisper STT, and OpenRouter chat/naturalness are wired through `src/app/api/*`. Prefer extending those routes over re-stubbing Section 10 procedures that are already live.

Naming: the product is called **Tonari** (隣 — "next door", "the person beside you"). The name must be defined once in `lib/config.ts` as `APP_NAME` and referenced everywhere, never hardcoded, so it can be renamed in one edit. Alternative names, if the owner asks later: Nagare (流れ), Nichijō (日常), Sanma, Rinjin.

---

## 1. Mission and positioning

### The problem

Most Japanese learners of English have already studied grammar and vocabulary for six to ten years. They can read. They can pass tests. But when they speak, two things happen:

1. **They aren't understood**, because Japanese phonology maps English sounds onto a mora-timed katakana grid. "Straight" becomes `su-to-re-i-to`. "Think" becomes "sink". Every syllable gets equal weight, so the sentence has no stress contour, and native speakers lose the thread.
2. **They sound like a textbook.** "I would like to purchase a coffee, please." Grammatically flawless. Nobody says it. It marks the speaker as an outsider in every conversation.

### The mission

Tonari is not an app that teaches English from scratch. It assumes the user already knows the words. Tonari exists to close the gap between *correct* English and *natural* English, so the user can stop being a foreigner performing English and start being a person having a conversation with the people around them.

The emotional target: **"I want to blend in with the people next to me."** Not fluency as a certificate. Fluency as belonging.

### Three product pillars

Every screen must serve one of these three. If a screen serves none, cut it.

| Pillar | Japanese framing | What it means in the UI |
| --- | --- | --- |
| **Pronunciation** | 発音 | Correct the specific sounds that Japanese speakers get wrong, at the individual sound level, with mouth mechanics — not generic phonics |
| **Naturalness** | 自然さ | Every utterance is scored on two separate axes: 通じる (was it understood?) and 自然 (would a local say it this way?). Textbook English is explicitly flagged as a problem, not praised |
| **Daily habit** | 毎日の会話 | Short daily sessions, streaks, and a personal weak-sound profile that decides what gets drilled tomorrow |

### The two-axis idea (important — this is the differentiator)

Existing apps give one score. Tonari always gives two, and they are visually distinct:

- **通じる / Clarity** — could a native speaker understand you without effort? Driven by pronunciation.
- **自然 / Naturalness** — is this what a local would actually say? Driven by word choice, register, rhythm, and idiom.

A user can score 95 on clarity and 40 on naturalness ("I would like to purchase a coffee") — and the UI must make that contrast feel like a discovery, not a failure. Conversely a user can be perfectly natural and unclear. The UI must never collapse these into a single number.

### Tone of voice

- Encouraging but honest. Never sycophantic. Never "Great job!!" for a mediocre attempt.
- Japanese copy is polite but warm — です/ます form, no keigo stiffness, no cutesy anime voice.
- Never shame the user for katakana English. Frame it as a habit the app helps unlearn.
- No mascot. No cartoon owl. This is for adults, many of them working professionals.

### Who this is for / Who this is not for

**For:** Working Japanese professionals and adults abroad who can already read English but freeze when speaking; people who sound textbook-correct; people who need repair phrases when they don't understand.

**Not for:** Beginners learning English from zero; children / speech therapy; pure TOEIC reading/listening prep; multi-language hobbyists; enterprise admin / team analytics (see Section 14 Non-goals).

### Exam positioning (locked)

Tonari is not an exam-prep product. Pricing and marketing may say: speaking practice can help TOEIC/IELTS/TOEFL *speaking* confidence as a side effect. Do not build exam question modules.

### Enterprise positioning (locked)

"Enterprise" in strategy docs means the *audience* (white-collar English at work), not a second SaaS. Do not build manager dashboards, org seats, group challenges, or SSO unless a paid B2B pilot exists. Industry vocab = future Coach/Premium *content packs*, not a new app.

---

## 2. Target user

Design for this person. When a UI decision is ambiguous, ask what she would want.

Marketing audience maps may list exam students, speech-therapy patients, language enthusiasts, or enterprise SaaS buyers — **only Yuki and Kenji drive UI decisions**. Therapy and enthusiasts are out of scope. "Enterprise" maps to Kenji-style work scenarios inside B2C Tonari, not a B2B admin product.

**Primary: Yuki, 29, Tokyo → Seattle**
Software engineer, moved abroad eight months ago for work. TOEIC 850. Reads English docs all day without trouble. In standup she rehearses her sentence three times in her head before speaking, and by the time she's ready the topic has moved on. Her team is friendly but she is not in the jokes. She practices on her phone on the train and in the ten minutes before bed. She does not want a game. She wants to stop feeling like a guest.

**Secondary: Kenji, 42, Osaka**
Sales manager, newly assigned to overseas accounts. Video calls in English weekly. Confident in content, insecure in delivery. Needs business register and phone/video-call practice specifically — delivered as **work scenarios** (standup, client small talk, clarify-on-call, presentation Q&A), not dashboards or certification.

**Tertiary: Mao, 21, Fukuoka**
University student preparing for a year abroad. Wants casual, social, "how do young people actually talk" English. Highest tolerance for gamification.

Design implications:

- **Mobile-first, one-handed, portrait.** Most sessions happen on a train or in bed.
- **Sessions must be interruptible.** Assume the user will be pulled away mid-session. Never lose their place.
- **Speaking out loud is socially expensive.** Provide a visible "silent mode" affordance that switches drills to listening-and-choosing instead of speaking, so a session on a crowded train is still possible.
- **Respect their existing competence.** Never explain what a verb is. Never congratulate them for reading a word.

---

## 3. Tech stack (locked — do not substitute)

| Concern | Choice | Notes |
| --- | --- | --- |
| Framework | **Next.js (latest), App Router** | TypeScript, `src/` directory |
| Language | **TypeScript, strict mode** | No `any` in committed code. No `@ts-ignore` |
| Styling | **Tailwind CSS** | All tokens as CSS variables mapped into the Tailwind theme (Section 4) |
| Components | **shadcn/ui** | Install only the primitives actually used. Restyle to the theme; do not ship default shadcn slate colors |
| Animation | **Framer Motion** | Subtle only. See motion rules in Section 4 |
| Icons | **lucide-react** | |
| Charts | **Recharts** | For `/progress` only |
| Fonts | **next/font** (Google) | Zen Kaku Gothic New, Inter, Zen Old Mincho |
| State | React local state + **React Context** for session, locale, and user profile | No Redux. No Zustand unless a screen genuinely cannot work without it |
| Data | Fixtures in `src/lib/fixtures/` behind typed service stubs in `src/lib/services/` | Section 10 |
| Audio in | **`MediaRecorder` + Web Audio API** — real microphone capture, real live waveform | Live GOP scoring via `/api/pronunciation/evaluate`; fixture fallback when `USE_LIVE_APIS=false` |
| Audio out | **Live TTS via `/api/tts`**, fixture URLs if present, **`SpeechSynthesisUtterance` as last fallback** | Never leave a play button dead; ignore missing `/audio/*` fixture paths |
| Rendering | Client components where interactivity demands it; server components for static shells | |
| Package manager | npm | |

Project layout:

```
src/
  app/                      # routes — see Section 5
  components/
    ui/                     # shadcn primitives (generated)
    layout/                 # AppShell, BottomNav, TopBar, PageHeader
    practice/               # RecordButton, Waveform, SentenceTarget, PhonemeChip,
                            #   PhonemeSheet, ScoreDialPair, RhythmStrip, MinimalPairDrill
    conversation/           # ChatTurn, ChatComposer, PersonaCard, LiveHintBar, TurnFeedbackPopover
    feedback/               # NaturalnessCard, RewriteCard, ScoreDelta, WeakSoundList
    progress/               # StreakRing, MasteryGrid, TrendChart, AchievementBadge
    common/                 # EmptyState, ErrorState, LoadingState, SilentModeToggle, LocaleToggle
  lib/
    config.ts               # APP_NAME, feature flags
    types.ts                # all domain types (Section 9)
    services/               # typed async stubs (Section 10)
    fixtures/               # seed content (Section 11)
    i18n/                   # ja.ts, en.ts, useT()
    audio/                  # useRecorder(), useWaveform(), usePlayback()
    utils.ts
  styles/globals.css
public/audio/               # placeholder audio; may be silent files
```

---

## 4. Design system

### 4.1 Theme concept

**Warm minimal — washi paper meets a modern language studio.**

The base is a warm off-white with the softness of Japanese paper, not the clinical white of a SaaS dashboard. Structure comes from generous whitespace and hairline warm-grey borders, not from heavy cards or drop shadows. A single deep indigo (藍色, the colour of traditional Japanese dyed cloth) carries all primary action. Correction is vermilion (朱色) — the colour of a teacher's brush, firm but not alarming. Achievement is a muted gold.

The feeling: quiet, focused, adult, respectful. Like a well-designed practice room. It should feel like it costs money and takes the user seriously.

### 4.2 Colour tokens

Define these as CSS variables in `globals.css` and map them into `tailwind.config.ts`. Never write a raw hex value in a component.

```css
:root {
  /* surfaces */
  --washi:        #FAF7F2;  /* app background */
  --surface:      #FFFFFF;  /* cards, sheets */
  --surface-sunk: #F3EFE8;  /* inset areas, disabled fills, track backgrounds */
  --border:       #E8E1D8;  /* hairline borders — 1px, always */
  --border-strong:#D6CCBF;

  /* ink */
  --ink:          #1C1B19;  /* primary text */
  --ink-2:        #5C5750;  /* secondary text */
  --ink-3:        #8C857B;  /* tertiary, captions, placeholders */

  /* brand + semantic */
  --indigo:       #2F3E8C;  /* primary action, links, active nav */
  --indigo-600:   #26327A;  /* hover */
  --indigo-50:    #EEF0FA;  /* tinted backgrounds, selected states */

  --vermilion:    #C8553D;  /* corrections, wrong sounds, "unnatural" */
  --vermilion-50: #FBEFEC;

  --gold:         #D9A441;  /* streaks, achievements, XP */
  --gold-50:      #FBF3E2;

  --moss:         #4F7B58;  /* success, mastered sounds, "natural" */
  --moss-50:      #EDF3EE;
}
```

**Score colour scale** (used by phoneme chips, mastery grid, dials — must be consistent everywhere):

| Score | Token | Colour | Meaning |
| --- | --- | --- | --- |
| 85–100 | `score-good` | `--moss` | Native-adjacent |
| 65–84 | `score-ok` | `--gold` | Understandable, not natural |
| 0–64 | `score-poor` | `--vermilion` | Needs work |
| not attempted | `score-none` | `--surface-sunk` with `--ink-3` text | No data |

Never use pure red `#FF0000` or pure green. Never use colour as the only signal — always pair with an icon, label, or shape (colour-blind users, and Japanese users reading in bright train sunlight).

### 4.3 Dark mode

Ship a **warm dark** variant, not a cold slate one. Toggle in `/settings`, defaulting to system preference. Many sessions happen at night in bed.

```css
.dark {
  --washi:        #16150F;
  --surface:      #1F1E18;
  --surface-sunk: #262520;
  --border:       #33312A;
  --border-strong:#453F35;
  --ink:          #F2EEE6;
  --ink-2:        #B5AEA2;
  --ink-3:        #857E72;
  --indigo:       #8B9AE8;   /* lightened for contrast on dark */
  --indigo-50:    #23253C;
  --vermilion:    #E8846C;
  --gold:         #E8BC63;
  --moss:         #7FB08C;
}
```

### 4.4 Typography

```ts
// via next/font/google
Zen Kaku Gothic New  → --font-ja   // all Japanese UI text; weights 400, 500, 700
Inter                → --font-en   // all Latin text, numbers, IPA; weights 400, 500, 600
Zen Old Mincho       → --font-display // large marketing/section headings only; weight 500
```

Rules:

- Body font stack is `var(--font-en), var(--font-ja), sans-serif` so Latin renders in Inter and Japanese falls through to Zen Kaku — this mixed rendering is intentional and looks correct.
- **English target sentences the user must say** are always `--font-en`, at least `text-2xl` on mobile, `font-medium`, with generous `leading-relaxed` and `tracking-normal`. This text is the product; give it room.
- IPA is rendered in Inter with `--ink-2`, `text-sm`, in brackets: `/θɪŋk/`.
- Japanese explanatory copy: `text-sm` or `text-base`, `--ink-2`, `leading-loose` (Japanese needs more line height than English — use `leading-[1.9]`).
- Numbers in scores and stats: `font-en`, `tabular-nums`, `font-semibold`.
- Type scale: `text-xs 12 / text-sm 14 / text-base 16 / text-lg 18 / text-xl 20 / text-2xl 24 / text-3xl 30 / text-4xl 36`. Nothing larger except the landing hero.

### 4.5 Layout, spacing, shape

- Spacing scale: 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64. Nothing else.
- Mobile page padding: `px-5`. Content max width on desktop: `max-w-2xl` for practice and conversation screens (keep the reading column narrow even on a big screen), `max-w-5xl` for dashboard, library, and progress grids.
- Radius: `rounded-xl` (12px) for cards and inputs, `rounded-2xl` (16px) for sheets and modals, `rounded-full` for pills, chips, and the record button.
- Elevation: prefer `border border-[--border]` over shadow. Only two shadows exist: `shadow-sm` for raised cards, and a soft large shadow for bottom sheets and modals. No shadow stacking.
- Bottom nav height `64px` plus `env(safe-area-inset-bottom)`. Every scrollable page ends with `pb-28` so content never hides behind the nav or a floating record button.

### 4.6 Motion rules

Framer Motion, restrained:

- Durations: 150ms micro (button press, chip select), 250ms standard (card enter, sheet slide), 400ms maximum (score reveal). Easing `[0.22, 1, 0.36, 1]`.
- Page transitions: 200ms opacity plus 8px vertical rise. No slide-carousels between routes.
- Bottom sheets: slide up from bottom with a spring, `stiffness: 320, damping: 32`.
- **Score reveal** is the one place to spend animation budget: dials count up from 0 over 600ms, phoneme chips stagger in at 30ms intervals left to right. This is the payoff moment of the whole app.
- **Record button pulse** while listening: 1.6s breathing scale between 1 and 1.04, plus a live amplitude ring driven by real microphone input (Section 8.4). Never a fake pulse when actually recording.
- Wrap everything in `prefers-reduced-motion: reduce` — replace all motion with instant state changes and cross-fades only.

### 4.7 Component inventory

Build these as reusable components. This list is a contract; page specs refer to these names.

**Layout**
- `AppShell` — sticky `TopBar`, scrollable main, fixed `BottomNav`, safe-area aware
- `TopBar` — back or logo on the left, page title centred, avatar plus `LocaleToggle` on the right
- `BottomNav` — 5 tabs, icon plus Japanese label, active tab in indigo with a 2px top rule
- `PageHeader` — H1 plus optional Japanese sub-line plus optional right-side action
- `SessionShell` — used by all in-session screens: thin top progress bar (step N of M), an exit button that opens a "save and quit?" confirm, no bottom nav

**Practice**
- `SentenceTarget` — the English sentence to say, word-segmented, with an optional per-word score underlay and an IPA toggle
- `PhonemeChip` — one sound; shows the IPA glyph, is coloured by score, tappable, has selected and disabled states
- `PhonemeSheet` — bottom sheet with mouth-diagram slot, Japanese tip, native audio at two speeds, the user's own recording, and a minimal-pair drill launcher
- `RhythmStrip` — a horizontal band above the sentence showing stress beats as circles of varying size, plus the user's actual beats below the target beats
- `RecordButton` — 72px circle, primary indigo, states: idle / requesting-permission / listening / processing / disabled; live amplitude ring
- `Waveform` — real-time bars from Web Audio `AnalyserNode` while recording; static rendered waveform for playback
- `ScoreDialPair` — the two-axis result: 通じる and 自然さ side by side, each an arc dial with a number and a one-word verdict
- `MinimalPairDrill` — "which did you hear?" A/B listening plus "now say the one shown" speaking, 4 to 6 items
- `ShadowingPlayer` — plays a native line, then records the user over the same duration, then plays both back interleaved

**Conversation**
- `ChatTurn` — one turn; user turns right-aligned with an inline clarity score badge, partner turns left-aligned with an avatar, an audio replay button, and an expandable transcript-plus-translation
- `ChatComposer` — hold-to-talk primary control, plus a text fallback input, plus a "give me a hint" button
- `PersonaCard` — partner photo placeholder, name, city, accent, speaking speed, patience level
- `LiveHintBar` — collapsible strip above the composer with three suggested phrasings the user could say next, each tappable to reveal audio
- `TurnFeedbackPopover` — tap any of your own turns to see what was off about it

**Feedback**
- `NaturalnessCard` — the two axes, the register tag, and a "textbook" warning when applicable
- `RewriteCard` — "you said" versus "a local would say", with a Japanese one-line reason, a play button, and a save-to-phrases button
- `ScoreDelta` — `+7` style change indicator versus the user's previous average
- `WeakSoundList` — ranked list of the user's problem sounds with mini score bars, linking to `/sounds/[phoneme]`

**Progress**
- `StreakRing` — day count in a ring, gold, with the current week's 7 dots below
- `MasteryGrid` — the full phoneme inventory as a grid of score-coloured tiles (the "periodic table of your mouth")
- `TrendChart` — Recharts line chart, clarity and naturalness as two series over time
- `AchievementBadge` — locked and unlocked states

**Common**
- `EmptyState`, `ErrorState`, `LoadingState` (skeletons, never spinners, except inside the record-processing state)
- `SilentModeToggle` — headphone icon; when on, all speaking prompts become listening-and-choosing prompts
- `LocaleToggle` — `日本語 / EN`
- `MicPermissionGate` — explains why the mic is needed before triggering the browser prompt, and handles the denied state with OS-specific recovery instructions

### 4.8 Accessibility (non-negotiable)

- `<html lang="ja">`, switching to `lang="en"` when the locale toggle is set to English. English learning content is always wrapped in `<span lang="en">` regardless of UI locale, so screen readers pronounce it correctly.
- Minimum tap target 44×44px. The record button is 72px.
- Text contrast at least 4.5:1 in both themes. Verify `--ink-3` on `--washi` and lighten it if it fails.
- Full keyboard operation: Space or Enter to start/stop recording, arrow keys to move between phoneme chips, Escape to close sheets. Visible focus rings — 2px indigo, 2px offset.
- Every audio-only element has a text equivalent. Every visual score has an `aria-label` such as `th の音、スコア 42 点、要練習`.
- Live regions: `aria-live="polite"` announces state changes such as "recording", "analysing", "score 78".
- Never trap the user in a session with no exit.

---

## 5. Information architecture

### 5.1 Route tree

```
src/app/
  layout.tsx                          # fonts, theme provider, locale provider
  (marketing)/
    layout.tsx                        # marketing header + footer, no bottom nav
    page.tsx                          # /                    landing
    pricing/page.tsx                  # /pricing
    about/page.tsx                    # /about               method / why it works
  (auth)/
    layout.tsx                        # centred card, logo only
    login/page.tsx                    # /login
    signup/page.tsx                   # /signup
    forgot/page.tsx                   # /forgot
  demo/page.tsx                       # /demo                guest: one full rep, no account
  onboarding/page.tsx                 # /onboarding          5-step wizard, own layout
  (app)/
    layout.tsx                        # AppShell: TopBar + BottomNav
    home/page.tsx                     # /home                dashboard
    practice/
      today/page.tsx                  # /practice/today      daily session (multi-phase)
      summary/page.tsx                # /practice/summary    session results
    scenarios/
      page.tsx                        # /scenarios           roleplay library
      [slug]/page.tsx                 # /scenarios/cafe-order  brief
      [slug]/room/page.tsx            # /scenarios/cafe-order/room  roleplay
      [slug]/review/page.tsx          # /scenarios/cafe-order/review
    talk/
      page.tsx                        # /talk                persona picker + topic
      room/page.tsx                   # /talk/room           free conversation
      review/page.tsx                 # /talk/review         post-conversation report
    sounds/
      page.tsx                        # /sounds              Sound Lab dashboard
      [phoneme]/page.tsx              # /sounds/r-l          per-sound drill
    phrases/page.tsx                  # /phrases             saved natural expressions
    progress/page.tsx                 # /progress            stats and history
    profile/page.tsx                  # /profile
    settings/page.tsx                 # /settings
  not-found.tsx
```

Every route group gets `loading.tsx` (skeletons) and `error.tsx` (`ErrorState` with retry).

### 5.2 Navigation model

`BottomNav`, five tabs, mobile. On desktop (`lg:`) the same five items become a left sidebar and the bottom nav is hidden.

| Tab | Japanese | Icon | Route |
| --- | --- | --- | --- |
| Home | ホーム | `house` | `/home` |
| Practice | 練習 | `mic` | `/practice/today` |
| Talk | 会話 | `messages-square` | `/talk` |
| Sounds | 発音 | `audio-lines` | `/sounds` |
| Progress | 記録 | `chart-line` | `/progress` |

`/phrases`, `/profile`, and `/settings` are reached from the `TopBar` avatar menu. `/scenarios` is reached from the Talk tab (a segmented control at the top of `/talk` switches between シナリオ and フリートーク) and from `/home`.

In-session routes (`/practice/today`, `/scenarios/[slug]/room`, `/talk/room`, `/demo`) use `SessionShell` and **hide the bottom nav** — the user is in focus mode.

### 5.3 Entry flow

Guest-first. Nothing blocks the demo.

```mermaid
flowchart TD
  landing["/ landing"] --> demo["/demo — one free rep, no signup"]
  landing --> signup["/signup"]
  demo --> wall["Soft wall: save your result?"]
  wall --> signup
  wall --> demo2["Try another sentence"]
  signup --> onboarding["/onboarding — 5 steps"]
  onboarding --> home["/home"]
  home --> today["/practice/today"]
  today --> summary["/practice/summary"]
  summary --> home
```

The soft wall after `/demo` is a bottom sheet, never a full-page block, and it always has a "later" escape that returns the user to another demo sentence. A guest may take up to three demo reps before the wall becomes non-dismissable.

### 5.4 Auth simulation

There is no real auth. `login`, `signup`, and `forgot` are fully designed forms with client-side validation, disabled and loading button states, and inline error display. Submitting any of them calls `auth.signIn()` / `auth.signUp()` stubs which wait 900ms and then `router.push('/onboarding')` (signup) or `/home` (login). Include a visible dev-only note in the page — a small `--ink-3` line reading `モック: 任意の値でログインできます` — so testers know it is not real.

---

## 6. Global patterns every page must implement

Before the page-by-page spec, these rules apply to all pages. Do not skip them; they are most of what separates a real product from a mockup.

### 6.1 Required states

Every page and every data-driven region must handle four states:

1. **Loading** — skeleton shapes matching the final layout, `animate-pulse`, `--surface-sunk` fill. Never a centred spinner for page load.
2. **Empty** — `EmptyState` with a small line-art icon, a one-line Japanese explanation of why it is empty, and exactly one primary action. Example for `/phrases`: 「保存した表現はまだありません」+ 「会話を始める」button.
3. **Error** — `ErrorState` with a plain-Japanese message, a retry button, and no stack traces.
4. **Loaded** — the real thing.

### 6.2 Microphone states (used on every speaking screen)

`MicPermissionGate` and `RecordButton` together must cover all seven:

| State | UI |
| --- | --- |
| Not yet asked | A pre-prompt card explaining why the mic is needed and a 「マイクを許可する」button. Never trigger the browser prompt on page load |
| Requesting | Button disabled, spinner, 「マイクの許可を待っています…」 |
| Granted, idle | Record button in primary indigo, label 「押して話す」 |
| Listening | Button becomes a stop square, live `Waveform`, live amplitude ring, elapsed timer, and a max-duration countdown from 15s |
| Processing | Button disabled with an inline spinner, 「分析中…」, skeleton of the score panel below |
| Denied | `ErrorState` variant with OS-specific recovery text (Chrome desktop, Safari iOS, Android) and a 「テキストで練習する」fallback that switches the drill to a silent variant |
| No speech detected | Inline retry card: 「音声が聞き取れませんでした」with a mic-level meter to help the user check their input |

Also handle: unsupported browser (no `MediaRecorder`), and mic disconnected mid-recording.

### 6.3 Silent mode

`SilentModeToggle` lives in the `TopBar` on all in-session screens and in `/settings`. When on:

- Speaking prompts become **listening prompts** — "which of these is the natural one?" and "which sound did you hear?"
- The record button is replaced by choice buttons
- A persistent thin banner reads 「サイレントモード：声を出さずに練習しています」

Silent-mode sessions still produce scores (from the listening choices) but the summary marks them 「リスニングのみ」 and clarity is shown as unavailable rather than zero.

### 6.4 Interruptibility

Session state lives in a `SessionContext`. Leaving an in-session route triggers a confirm dialog offering 「保存して終了」 or 「続ける」. On return, `/home` shows a **Resume card** at the top: 「途中のセッションがあります — ステップ 3 / 5」. Persistence is mocked in `sessionStorage`; do not build a backend for it.

### 6.5 Bilingual content rule

Japanese is the interface. English is the material. Never mix them into one sentence in the UI chrome.

- UI labels, instructions, explanations, error messages → Japanese (with an EN translation available via `LocaleToggle`)
- Target sentences, partner dialogue, phrases, IPA → always English, always `lang="en"`
- Translations of English content are always **progressive disclosure**: collapsed by default behind a 「訳を見る」 disclosure, so the user is nudged to comprehend first. Never show the Japanese translation of a line side by side by default.

### 6.6 The katakana rule (hard constraint)

**Never render English pronunciation in katakana anywhere in this app.** No 「シンク」 for "think". Use IPA plus mouth-position description plus audio. On the first phoneme sheet a user opens, show a one-time dismissable note:

> カタカナは日本語の音です。英語の音を表せません。ここでは IPA と口の形で覚えます。

The single exception: when *diagnosing* an error, the app may show the katakana-ised form the user actually produced, struck through and in `--vermilion`, next to the correct form — for example `su-to-re-i-to` → `/streɪt/`. This is a contrast device, always visually marked as wrong.

---

## 7. Page-by-page specification

For each page: purpose, layout top to bottom, components used, and states. Build all of them. No dead links anywhere.

### 7.1 `/` — Landing (marketing)

**Purpose:** convince a working Japanese professional that this is different from every app they have already abandoned, and get them into `/demo` in one tap.

All copy in Japanese, with a `LocaleToggle` in the header.

Config: `APP_HEADLINE` = 「通じる英語から、"自然な"英語へ。」 and `APP_SUBLINE` = 「発音と言い回しを直して、隣にいる人と普通に話せるようになる。」 — **must not** duplicate the headline as the sub-line.

Sections, top to bottom:

1. **Hero** — display serif headline from `APP_HEADLINE`. Sub-line from `APP_SUBLINE` (belonging sentence — never copy the headline). Two buttons: primary 「無料で発音を診断する」→ `/demo`, secondary ghost 「仕組みを見る」→ `/about`. Under the CTAs, a short **who-for** line: 「すでに英語は読める人向け。子ども向け・試験の読解対策ではありません。」 Right side (or below on mobile) a static mock of the pronunciation result screen — reuse the real components with fixture data, not an image.
2. **The problem** — three cards: 「読めるのに、話せない」「通じるけど、教科書っぽい」「間違いを誰も直してくれない」. Each with one sentence and a small line illustration.
3. **How it works** — three numbered steps with screenshots built from real components: 話す → 音ごとに採点 → 自然な言い方に直す.
4. **Confidence / repair teaser** — short band explaining that Talk includes 「わからない」→ repair phrases so the user can recover when conversation breaks. Link to `/talk` or `/about`.
5. **The two-axis demo** — an interactive strip: two example sentences ("I would like to purchase a coffee" vs "Can I get a coffee?") each with a live `ScoreDialPair` showing high clarity / low naturalness versus high both. This is the single most persuasive element on the page. Make it good.
6. **Sound Lab teaser** — the `MasteryGrid` with fixture data, headline 「日本語話者がつまずく 18 の音を、ひとつずつ」.
7. **Daily habit** — `StreakRing` plus a line about 5-minute sessions.
8. **Testimonials** — omit invented quotes. Either remove the Voices section, or show an honest 「利用者の声は準備中」 empty state with a `TODO`. Never ship fake reviews as real social proof.
9. **Pricing preview** — three cards linking to `/pricing`.
10. **Final CTA** plus footer (links: 使い方, 料金, 会社概要, プライバシー, 利用規約 — all can be `/about` or `#` with a `TODO`).

Responsive: hero stacks on mobile, section rhythm `py-16 md:py-24`, everything fades in on scroll at 250ms with a small rise (respect reduced motion).

### 7.2 `/demo` — Guest trial

**Purpose:** deliver the app's core value in under 60 seconds with zero commitment.

Flow on one route, managed by local state, three steps with a top progress bar:

1. **Choose a sentence** — three fixture sentences of increasing difficulty, each a card showing the sentence, its IPA, and the sounds it targets. Example targets: `/r/ /l/`, `th`, consonant clusters.
2. **Say it** — `MicPermissionGate`, then the full recording experience of Section 6.2.
3. **Result** — the complete pronunciation feedback screen (Section 8.4), unabridged. Do not water down the guest result; the whole point is to show the real thing.

After the result: `RewriteCard` showing a more natural phrasing, then a bottom sheet soft wall 「この結果を保存しますか?」with 「無料で始める」→ `/signup` and 「別の文で試す」. Third rep makes the sheet non-dismissable.

States: all mic states, plus a browser-unsupported fallback that runs the whole flow with a "simulate a recording" button so the demo never fully dies.

### 7.3 `/onboarding` — 5-step wizard

Own layout, no nav, progress dots at the top, back arrow, "skip for now" on steps 3 to 5.

| Step | Content |
| --- | --- |
| 1. 目標 | Why are you learning? Cards: 仕事で使う / 海外に住んでいる / 留学準備 / 友達を作りたい / 旅行. Multi-select, minimum one. This sets the default scenario mix |
| 2. レベル | Two paths: self-report (A2 to C1 with plain Japanese descriptions of what each means in conversation, not CEFR jargon) or 「発音テストで測る」which runs two quick reps and shows a provisional weak-sound profile |
| 3. 興味 | Topic chips for conversation content: テック, ビジネス, 料理, 旅行, スポーツ, 音楽, ゲーム, 育児, 医療, 日常. Multi-select |
| 4. マイクテスト | Live level meter, 「Hello, nice to meet you.」read-aloud, immediate tiny score to prove the mic works. Includes the denied-permission path with a skip |
| 5. 習慣 | Daily goal (3 / 5 / 10 分), reminder time picker, weekday selection. Ends with a summary card: 「あなたの弱点: /r/ /l/, th, 語強勢」and a primary 「はじめる」→ `/home` |

State: all wizard state in local React state; on finish call `profile.completeOnboarding()` stub. Validation blocks Next until each required step is satisfied, with inline hints rather than error toasts.

### 7.4 `/home` — Dashboard

**Purpose:** answer "what do I do right now" in under two seconds.

Layout top to bottom:

1. **Greeting row** — 「こんばんは、ゆきさん」time-aware, plus `StreakRing` (compact) on the right.
2. **Resume card** — only when an unfinished session exists (Section 6.4). Indigo-tinted, primary action 「続ける」.
3. **Today's practice card** — the hero of the page. Shows the session's 5 phases as small labelled pips, estimated minutes, today's theme (「今日のテーマ: カフェでの雑談」), the two target sounds, and a large 「今日の練習をはじめる」button → `/practice/today`. When already completed today: a moss-tinted completed variant showing today's scores with a secondary 「もう一度」.
4. **Two-axis snapshot** — this week's average clarity and naturalness as a compact `ScoreDialPair` with `ScoreDelta` versus last week.
5. **Weak sounds** — `WeakSoundList`, top three, each row tappable → `/sounds/[phoneme]`, plus 「すべて見る」→ `/sounds`.
6. **Continue a scenario** — horizontal scroll of 3 to 4 `PersonaCard`-sized scenario cards: in-progress first, then recommended based on onboarding goals. → `/scenarios/[slug]`.
7. **Phrase of the day** — one `RewriteCard`-style card teaching one natural expression, with audio and save.
8. **Weekly goal strip** — 「今週 4 / 5 日」 progress bar.

States: first-time user (no history) shows an onboarding-flavoured variant where the two-axis snapshot and weak sounds are replaced with 「最初の練習をすると、ここに弱点が表示されます」 empty states. Loading uses skeletons in the same layout.

### 7.5 `/practice/today` — Daily session

The core loop. Full spec of the flow is in Section 8.1; this entry covers structure.

Uses `SessionShell`: top progress bar with 5 segments, current phase label, exit button, `SilentModeToggle`. No bottom nav. Phase is local state, not separate routes, so state survives phase transitions; reflect the phase in the URL as a shallow query param (`?phase=drill`) so back-button behaviour is sane.

Phases: ウォームアップ → 発音ドリル → 会話 → 自然さチェック → まとめ.

Between phases show a 1.2s interstitial: the phase name, its one-line purpose, and its estimated time. Skippable by tap.

States: mid-phase mic errors must not lose progress; a failed rep can always be skipped with 「あとで」which marks the item for tomorrow's session.

### 7.6 `/practice/summary` — Session results

1. Headline with the session grade — not a letter, a sentence: 「今日は th が大きく改善しました」.
2. `ScoreDialPair` for the session, with `ScoreDelta` versus the user's rolling average, animated on mount.
3. Per-sound breakdown: the sounds practised, before and after mini-bars.
4. `RewriteCard` list — every phrasing correction from this session, each savable.
5. XP earned plus streak update, with the gold streak animation firing once.
6. 「明日の予定」preview: what tomorrow's session will drill, based on today's weak items.
7. Actions: 「ホームに戻る」primary, 「弱点を追加練習」secondary → `/sounds/[worst-phoneme]`.

### 7.7 `/scenarios` — Roleplay library

Top: segmented control 「シナリオ | フリートーク」 (this route and `/talk`).

Then: search field, and filter chips in three groups — 場面 (仕事 / 日常 / 外食 / 医療 / 手続き / 社交), レジスター (カジュアル / 丁寧 / ビジネス), レベル (やさしい / ふつう / むずかしい). Filters are client-side over fixtures and must actually work.

Body: responsive card grid, 1 column mobile / 2 tablet / 3 desktop. Each card: illustration placeholder, title in Japanese with the English situation name beneath, 3 meta pills (level, register, minutes), a completion ring if attempted, and the two or three target sounds. Card tap → `/scenarios/[slug]`.

Sections: 「あなたにおすすめ」(from onboarding goals) at the top, then 「続きから」, then 「すべて」.

States: empty search result with a 「フィルターをリセット」action; loading skeleton grid.

### 7.8 `/scenarios/[slug]` — Scenario brief

A briefing screen, deliberately calm, so the user enters the roleplay prepared rather than ambushed.

1. Hero band with the scenario title, situation line, and meta pills.
2. **あなたの目標** — 2 to 3 concrete goals: "order a drink without being asked to repeat", "say no to an upsell politely".
3. **相手** — `PersonaCard` for the roleplay partner: name, city, accent, speed, patience.
4. **使える表現** — 5 to 6 key phrases, each with audio, IPA for the tricky part, and a Japanese gloss behind a 「訳を見る」disclosure.
5. **注意する音** — the target phonemes as `PhonemeChip`s, each opening `PhonemeSheet`.
6. **難易度設定** — speed (ゆっくり / ふつう / 速い) and hints (常に表示 / 詰まったときだけ / なし). These persist into the room.
7. Primary 「会話をはじめる」→ `/scenarios/[slug]/room`, secondary 「表現だけ練習する」which runs the key phrases as a pronunciation drill.

### 7.9 `/scenarios/[slug]/room` — Roleplay conversation

`SessionShell`. Full flow in Section 8.2.

Layout: sticky mini-header with the partner's name, the current goal, and a turn counter (`3 / 8`). Scrollable `ChatTurn` list. Sticky bottom: `LiveHintBar` (collapsed by default when hints are set to "when stuck") plus `ChatComposer`.

`ChatTurn` details: partner turns appear with a typing indicator, then the text with an auto-playing audio bar and a replay-slower button. User turns show the transcript, a small clarity badge, and a subtle vermilion underline under any word with a low phoneme score — tapping opens `TurnFeedbackPopover`.

Feedback timing: **do not interrupt the conversation with full feedback.** Inline signals only (badge, underline). The full report comes at the end. This is a stated design rule — flow matters more than immediate correction.

End condition: goals met, turn cap reached, or the user taps 「会話を終える」 → `/scenarios/[slug]/review`.

States: mic denied → text-input mode with a banner; partner "thinking" skeleton; a stuck state where after 12s of user silence the `LiveHintBar` auto-expands.

### 7.10 `/scenarios/[slug]/review` and `/talk/review` — Conversation report

Same component, different data source.

1. Goals checklist — met / partially / not met, with the evidence turn quoted.
2. `ScoreDialPair` for the whole conversation.
3. **自然さのハイライト** — up to 5 `RewriteCard`s ranked by impact, each with a Japanese one-line "why", audio, and save-to-phrases.
4. **発音のハイライト** — the 3 sounds that cost the most clarity, with the exact words where they failed, each linking to `/sounds/[phoneme]`.
5. **リズム** — one `RhythmStrip` example from the conversation, showing flat delivery versus native stress.
6. Full transcript in a collapsible, with per-turn scores and audio replay.
7. Actions: 「もう一度この場面を」, 「弱点を練習」, 「ホーム」.

### 7.11 `/talk` — Free-talk setup

Segmented control shared with `/scenarios`.

1. **相手を選ぶ** — `PersonaCard` grid (4 to 5 personas from fixtures) with accent, speed, and personality. Selected state in indigo.
2. **話題** — topic chips seeded from onboarding interests, plus 「おまかせ」 and a free-text 「自分で決める」 input.
3. **設定** — speed, hint level, correction style (会話中は指摘しない / 軽く指摘する), target length (3 / 5 / 10 分).
4. Primary 「話しはじめる」→ `/talk/room`.
5. Below: 「これまでの会話」list of past sessions with dates and score chips → their reviews.

### 7.12 `/talk/room` — Free conversation

Same shell and composer as the scenario room, minus goals. Adds a session timer against the chosen length, a 「話題を変える」button that injects a new topic, and an 「わからない」button — the standout feature here: tapping it shows how to say "sorry, could you say that more slowly?" and similar repair phrases in English, which is exactly the survival skill the target user lacks. → `/talk/review` on end.

### 7.13 `/sounds` — Sound Lab

**Purpose:** make the user's mouth legible to them. This is the app's most distinctive non-session screen.

1. Header with an overall pronunciation score and a one-line Japanese summary of the biggest issue.
2. `MasteryGrid` — all 18 phoneme groups from Section 11.1 as tiles, coloured by score, showing the IPA glyph large and the Japanese nickname small (`/r/ vs /l/` → 「ラ行の壁」). Grid, not a list; it should read like a periodic table.
3. Filter tabs: すべて / 苦手 / 練習中 / 習得済み / 未診断.
4. Grouped sections beneath: 子音, 母音, リズムと強勢. Rhythm items (word stress, linking, sentence intonation) are first-class tiles, not an afterthought — for this audience they matter as much as segments.
5. Tile tap → `/sounds/[phoneme]`. Long-press or hover shows a preview popover with a minimal pair and audio.

States: 未診断 tiles are `score-none` and show a 「診断する」action; a fully-undiagnosed user sees a prominent 「発音診断を受ける」card at the top.

### 7.14 `/sounds/[phoneme]` — Sound drill

Per-sound deep dive. Tabs or stacked sections:

1. **この音とは** — the IPA glyph large, an English audio example, and a Japanese explanation of *why Japanese speakers miss it* (for `/r/ /l/`: 日本語の「ら」は舌先が上顎を弾く音で、英語の /r/ にも /l/ にも一致しません).
2. **口の形** — mouth cross-section diagram slot (use a labelled placeholder `<figure>` with a `TODO: illustration`; do not skip the slot), plus 3 numbered instructions: tongue, lips, voicing.
3. **聞き分け** — `MinimalPairDrill` in listening mode, 6 pairs, immediate correct/incorrect feedback with the ability to replay both.
4. **言い分け** — the same pairs in speaking mode with per-attempt scores.
5. **文の中で** — 3 sentences containing the sound at different positions (initial, medial, final), each a full pronunciation rep.
6. **進捗** — a `TrendChart` for just this sound, plus attempt count and a mastery bar.

Score progression must be visible: the header score updates optimistically after drills within the session.

### 7.15 `/phrases` — Saved expressions

A collection of every natural phrasing the user saved. Search plus filters (register, scenario, saved date). Each row: the English phrase, an audio button, the situation it came from, and a 「練習する」action that runs it as a pronunciation rep. Grouped by 場面. Swipe or menu to delete. Empty state as specified in Section 6.1.

Include a 「まとめて練習」button that runs 5 saved phrases as a mini-session — this is the review mechanic surfaced.

### 7.16 `/progress` — Stats and history

1. `StreakRing` large, with the current month as a calendar heatmap of practice minutes.
2. `TrendChart` — clarity and naturalness over 30 / 90 days, two series, toggleable, with the two-axis distinction preserved in the legend.
3. **話した時間** — total speaking minutes, weekly bars. Speaking time is the honest metric for this product; feature it.
4. `MasteryGrid` compact, with a before/after toggle showing the first-week snapshot versus now.
5. **伸びた音 / まだ苦手な音** — two ranked lists with deltas.
6. **セッション履歴** — reverse-chronological list: date, type (daily / scenario / free talk), duration, both scores, → its review page.
7. `AchievementBadge` grid — locked and unlocked. Achievements are about behaviour and honesty, not vanity: 「7日連続」「th を 50 回練習」「初めて言い直しをせずに会話を終えた」「教科書っぽい表現を 10 回直した」.

Empty state for a new user: a single card explaining what will appear here after three sessions.

### 7.17 `/profile`

Avatar (initials fallback), display name, home city, target city, level, join date, and a public-ish summary card showing streak, total speaking minutes, and mastered sounds. Editable fields open a bottom sheet with a form; saving calls a stub. Also lists goals and interests from onboarding, editable as the same chip pickers.

### 7.18 `/settings`

Grouped list rows:

- **練習** — daily goal, reminder time, weekday selection, silent mode default, hint level, correction style
- **音声** — input device selector (enumerate real devices via `navigator.mediaDevices.enumerateDevices()`), an input level test, playback speed default, autoplay partner audio
- **表示** — locale (日本語 / English), theme (システム / ライト / ダーク), text size, show IPA by default, show translations by default
- **アクセシビリティ** — reduce motion, high contrast, captions always on
- **アカウント** — email (masked), password change, subscription with a link to `/pricing`, data export, delete account with a destructive confirm dialog
- **情報** — version, terms, privacy, licences

Every toggle must be functional against local state and visibly persist within the session.

### 7.19 `/pricing`

Three tiers, monthly/annual toggle with an annual discount badge, JPY pricing.

| Tier | Price | Positioning |
| --- | --- | --- |
| 無料 | ¥0 | 1 session/day, pronunciation scoring, 3 scenarios |
| スタンダード | ¥1,480/月 | Unlimited sessions, all scenarios, free talk, full Sound Lab, progress history |
| コーチ | ¥4,800/月 | Adds monthly human coach review, custom scenarios, workplace vocabulary packs |

Below: a feature comparison table, then an FAQ accordion (5 to 6 questions in Japanese covering data privacy of voice recordings, cancellation, whether it works for TOEIC, and whether a mic is required). CTA buttons route to `/signup`.

**TOEIC / exam FAQ (locked soft wording):** 「読解・リスニングの試験対策アプリではありません。口が動く練習は、スピーキング試験の自信にもつながることがあります。」 Do not claim Tonari is exam prep; do not hard-reject speaking-section side benefits.

### 7.20 `/about` — Method

A short, credible explanation of *why* the approach works: mora-timing versus stress-timing, the katakana interference problem, why comprehensible-but-unnatural is a real barrier, and how the two-axis scoring maps to it. Diagrams built from real components. This page exists because the target user is educated and skeptical, and it converts.

Must also include: (1) a short **belonging** paragraph on 隣 — blending in with the people next to you, not collecting certificates; (2) a short **repair / confidence** paragraph on recovering when you don't understand (「わからない」→ repair phrases in Talk).

### 7.21 `/login`, `/signup`, `/forgot`, `not-found`

Centred card, logo, email plus password fields with show/hide, inline validation in Japanese, disabled-until-valid submit with a loading state, OAuth buttons (Google, Apple) that are visually complete and call a stub, and cross-links. `not-found` gets a warm, on-brand 404 with a route back to `/home` and `/`.

---

## 8. Signature flows

Four flows carry the product. Build them with more care than anything else.

### 8.1 Flow A — Daily practice session (`/practice/today`)

Target duration 5 minutes, 5 phases. The session is assembled by `session.buildTodaySession()` (Section 10) from the user's weak-sound profile plus today's theme.

```mermaid
flowchart TD
  start["Enter /practice/today"] --> build["session.buildTodaySession()<br/>picks 2 weak sounds + 1 theme"]
  build --> p1["Phase 1 ウォームアップ<br/>3 shadowing lines"]
  p1 --> p2["Phase 2 発音ドリル<br/>2 target sounds, minimal pairs + sentences"]
  p2 --> p3["Phase 3 会話<br/>6-turn mini dialogue on today's theme"]
  p3 --> p4["Phase 4 自然さチェック<br/>textbook vs local rewrite drills"]
  p4 --> p5["Phase 5 まとめ"]
  p5 --> sum["/practice/summary"]
  p2 -.->|"rep fails or user taps あとで"| defer["Item deferred to tomorrow"]
  p1 -.->|exit| save["Save progress, return /home with Resume card"]
```

**Phase 1 — ウォームアップ (about 45s).** Three short lines via `ShadowingPlayer`. For each: native audio plays automatically, then the record button arms itself, the user echoes, then both recordings play back interleaved so the user hears the difference themselves before any score appears. No scoring UI in this phase at all — it is a warm-up, and scoring here would make the user tense. Only a small 「聞き比べる」replay control.

**Phase 2 — 発音ドリル (about 90s).** For each of the two target sounds: a compact intro strip (IPA, one-line Japanese tip, audio), then `MinimalPairDrill` (4 items, listening), then two full pronunciation reps of sentences containing the sound. Each rep produces the full feedback screen of Section 8.4 in a compact inline variant — dials plus phoneme chips, no rhythm strip.

**Phase 3 — 会話 (about 2 min).** A 6-turn scripted mini-dialogue on today's theme, in the same `ChatTurn` UI as the scenario room but with the partner's lines fixed and the user's turns prompted by an intent rather than a script: the prompt reads 「相手の誘いを、丁寧に断ってください」 and the user must produce their own sentence. Inline signals only, no interruption.

**Phase 4 — 自然さチェック (about 45s).** Three items. Each shows a textbook sentence the user might say and two or three alternatives; the user picks the one a local would use, gets a one-line Japanese explanation of the register difference, then says the natural version out loud for a clarity score. This phase is where the "merge with local" promise is taught explicitly.

**Phase 5 — まとめ (about 20s).** Animated roll-up leading into `/practice/summary`: sounds practised, phrases learned, XP, streak.

Rules:

- The user can always skip an item with 「あとで」. Skipped items are marked deferred and appear in tomorrow's preview on the summary screen.
- A phase never blocks on a failed mic attempt.
- Silent mode replaces phases 1 and 2's speaking reps with listening discrimination and phase 4 keeps only its choice half.

### 8.2 Flow B — Scenario roleplay (`/scenarios/[slug]/room`)

```mermaid
flowchart TD
  brief["/scenarios/[slug] brief<br/>goals, persona, key phrases, difficulty"] --> room["Room opens"]
  room --> partner["Partner opens the conversation<br/>typing indicator then audio + text"]
  partner --> user["User holds to talk"]
  user --> rec["Real MediaRecorder capture"]
  rec --> stub["conversation.sendTurn() stub<br/>returns transcript + scores + partner reply"]
  stub --> inline["Inline signals only:<br/>clarity badge + vermilion underline"]
  inline --> goalcheck{"Goals met or<br/>turn cap reached?"}
  goalcheck -->|no| partner
  goalcheck -->|yes| review["/scenarios/[slug]/review"]
  user -.->|silent 12s| hints["LiveHintBar auto-expands"]
  user -.->|"taps わからない"| repair["Repair-phrase sheet:<br/>'Sorry, could you say that again slower?'"]
```

Details that matter:

- **The partner speaks first**, always. Being asked to open a conversation cold is the highest-anxiety moment for this user; remove it.
- **Goal chips in the header** update from grey to moss as each goal is achieved, giving progress without interrupting.
- **The underline is the only in-conversation correction.** Words with a phoneme score below 65 get a vermilion wavy underline. Tapping opens `TurnFeedbackPopover` with the offending sound and a 「あとで練習」button. No modal, no sound, no score animation mid-conversation.
- **Hint levels** from the brief are respected: 常に表示 keeps `LiveHintBar` expanded, 詰まったときだけ auto-expands after 12s of silence, なし only shows it on explicit tap.
- **Text fallback** always available in `ChatComposer`, so a user on a train or with a denied mic can still complete the scenario. Text turns get a naturalness score but clarity is marked unavailable.
- **Turn cap** is 8 to 12 depending on scenario level; a 「会話を終える」button is always visible in the header menu.

### 8.3 Flow C — Free talk (`/talk/room`)

Same mechanics as Flow B with these differences:

- No goals, no script. `PersonaCard` selection and topic drive the partner's behaviour (documented in the stub's procedure, not implemented).
- A session timer counts toward the chosen length, with a gentle 「あと1分」cue rather than a hard cut.
- 「話題を変える」injects a new topic mid-conversation.
- 「わからない」is prominent, not hidden: it opens a sheet of English repair phrases ("Sorry, I didn't catch that", "Could you say that more slowly?", "What does ___ mean?") with audio, and the user can say one immediately to continue the conversation. Teaching repair strategies is a core part of blending in and must not be buried.
- The review adds a 「会話が途切れた回数」metric and a note on which repair phrases the user used.

### 8.4 Flow D — The pronunciation feedback screen (the signature screen)

This screen appears in `/demo`, in phases 2 and 4 of the daily session, in `/sounds/[phoneme]`, and from `/phrases`. Build it once as a `PronunciationResult` component with a `variant: 'full' | 'compact'` prop.

**Before recording**

```
┌───────────────────────────────────────────┐
│  今日の音: /θ/                    [IPA ⊙] │   ← target strip: sound, IPA toggle
│                                           │
│  ● ○ ● ○                                  │   ← RhythmStrip (target beats only)
│                                           │
│    I think that's a great idea.           │   ← SentenceTarget, text-2xl, font-en
│    /aɪ θɪŋk ðæts ə ɡreɪt aɪˈdiə/          │   ← IPA line, --ink-2, toggleable
│                                           │
│  ▸ ネイティブ音声  ▸ ゆっくり               │   ← two playback speeds
│  ▾ 訳を見る                                │   ← collapsed translation
│                                           │
│              ( ● 押して話す )              │   ← RecordButton, 72px
└───────────────────────────────────────────┘
```

**While recording:** the record button becomes a stop control with a live amplitude ring driven by a real `AnalyserNode`; `Waveform` renders live bars beneath the sentence; an elapsed timer and a 15s countdown appear; the sentence stays visible and unchanged (never hide the target while the user is speaking).

**Processing:** button disabled with 「分析中…」, and the result panel below renders as a skeleton in the exact shape of the final result, so the reveal is a fill rather than a jump. Stub delay 1200 to 1800ms.

**Result** — top to bottom:

1. **`ScoreDialPair`** — two arc dials side by side.
   - Left: 通じる, with a one-word verdict (よく通じる / 通じる / 伝わりにくい)
   - Right: 自然さ, with a verdict (自然 / やや不自然 / 教科書っぽい)
   - Both count up from 0 over 600ms. `ScoreDelta` chips beside each versus the user's average for this sound.
   - If naturalness is low while clarity is high, show a single highlighted line: 「発音は伝わっています。言い方をもっと自然にできます。」 This contrast is the product's core insight — surface it every time it occurs.

2. **`RhythmStrip`** — two rows of beats. The top row is the native stress pattern (large circle = stressed, small = unstressed); the bottom row is the user's actual pattern. Mismatches are outlined in vermilion. A caption names the specific problem, drawn from a fixed set: 「すべての音を同じ長さで発音しています(モーラ拍)」/「強勢の位置が違います: idea は 2 音節目」/「機能語を弱く言えていません」. For this audience, rhythm feedback is as important as segmental feedback — never omit this block in the full variant.

3. **`SentenceTarget` with results** — the sentence again, now annotated:
   - Each word carries a thin score bar beneath it.
   - Under each word, its sounds as `PhonemeChip`s, colour-coded by the score scale.
   - Words scoring below 65 get the word itself in vermilion.
   - When the user produced a katakana-ised form, show it inline struck through in vermilion beneath the word: `su-to-re-i-to` with `/streɪt/` beside it (Section 6.6 exception).
   - Chips stagger in at 30ms intervals, left to right.

4. **Playback comparison row** — three controls: 「自分の録音」, 「ネイティブ」, 「交互に再生」 (plays native, then user, then native). The interleaved playback is the single most instructive control on the screen; give it equal visual weight.

5. **Top issues list** — at most three rows, ranked by how much each cost clarity. Each row: the IPA glyph, the word it failed in, the score, and a chevron opening `PhonemeSheet`.

6. **`RewriteCard`** (only when naturalness is below 80) — 「あなた: I would like to purchase a coffee.」 / 「現地の人: Can I get a coffee?」 with a one-line Japanese reason (「purchase は店では使いません。get が普通です。」), a register tag, audio, and a save-to-phrases button.

7. **Actions** — 「もう一度」primary, 「この音を練習」secondary → `/sounds/[phoneme]`, 「次へ」to advance in a session.

**`PhonemeSheet`** (bottom sheet, opened from any `PhonemeChip`):

```
┌───────────────────────────────────────────┐
│  ──                                       │   ← drag handle
│  /θ/            スコア 42  要練習           │
│                                           │
│  [ mouth cross-section diagram slot ]     │   ← <figure>, TODO: illustration
│                                           │
│  舌先を上下の歯で軽くはさんで、息を出します。   │
│  日本語の「サ」とは違い、舌が歯に触れます。      │
│                                           │
│  ① 舌先を歯の間に  ② 息だけを出す  ③ 声は使わない │
│                                           │
│  ▸ ネイティブ  ▸ ゆっくり  ▸ 自分の録音        │
│                                           │
│  聞き分け: think / sink                    │   ← MinimalPairDrill launcher
│                                           │
│  [ この音をじっくり練習する → /sounds/th ]    │
└───────────────────────────────────────────┘
```

The mouth diagram is a required layout slot even before art exists: render a bordered `--surface-sunk` figure at a 4:3 ratio with a centred `TODO: /θ/ の口の断面図` label and an `aria-label` describing the tongue position in text. Do not silently omit it.

**Compact variant** (used inside sessions): `ScoreDialPair` plus the annotated sentence plus one top issue plus 「次へ」. No rhythm strip, no rewrite card, no playback row beyond a single replay.

---

## 9. Data model

Put all of this in `src/lib/types.ts`. Components must consume these types, never inline shapes. Getting this layer right is what makes the mocked app swappable for a real backend later.

```ts
// ─── primitives ────────────────────────────────────────────────────────────

/** 0-100. Two axes are always kept separate; never average them into one. */
export type Score = number;

export type ScoreBand = 'good' | 'ok' | 'poor' | 'none';

export type Level = 'A2' | 'B1' | 'B2' | 'C1';

export type Register = 'casual' | 'polite' | 'business' | 'slang';

export type Locale = 'ja' | 'en';

export type Accent = 'us-west' | 'us-east' | 'uk' | 'au' | 'ca';

// ─── phonemes ──────────────────────────────────────────────────────────────

export type PhonemeCategory = 'consonant' | 'vowel' | 'prosody';

/** One of the 18 difficulty groups Japanese speakers struggle with. */
export interface PhonemeGroup {
  slug: string;                 // 'r-l', 'th', 'word-stress'
  ipa: string[];                // ['ɹ', 'l']
  displayIpa: string;           // '/r/ vs /l/'
  nicknameJa: string;           // 'ラ行の壁'
  category: PhonemeCategory;
  /** Why Japanese speakers miss it. Japanese copy, 1-2 sentences. */
  whyHardJa: string;
  /** Ordered articulation instructions, Japanese, max 3. */
  articulationJa: string[];
  minimalPairs: MinimalPair[];
  exampleWords: string[];
  /** Sentences targeting the sound in initial / medial / final position. */
  exampleSentences: string[];
  diagramSlot: string;          // asset key; may not exist yet
}

export interface MinimalPair {
  a: string;                    // 'right'
  b: string;                    // 'light'
  ipaA: string;
  ipaB: string;
  audioA?: string;
  audioB?: string;
}

/** The user's standing on one phoneme group. */
export interface PhonemeMastery {
  slug: string;
  score: Score | null;          // null = 未診断
  attempts: number;
  lastPracticedAt: string | null;   // ISO
  trend: { date: string; score: Score }[];
  status: 'untested' | 'weak' | 'practicing' | 'mastered';
}

// ─── pronunciation analysis ────────────────────────────────────────────────

export interface UtteranceInput {
  targetText: string;
  audio: Blob | null;           // null when silent mode or text fallback
  targetPhonemeSlugs?: string[];
  contextId?: string;           // session / scenario / drill id
}

export interface PhonemeScore {
  ipa: string;                  // 'θ'
  groupSlug: string;            // 'th'
  score: Score;
  band: ScoreBand;
  /** What the learner actually produced, IPA. Used for the contrast display. */
  producedAs?: string;          // 's'
  /** Katakana-ised form to show struck through. Diagnostic use only. */
  producedKatakanaised?: string; // 'シンク'
  tipJa?: string;
}

export interface WordScore {
  word: string;
  ipa: string;
  score: Score;
  band: ScoreBand;
  phonemes: PhonemeScore[];
  /** Character offsets into targetText, for annotation. */
  start: number;
  end: number;
}

export interface StressBeat {
  syllable: string;
  /** 0 unstressed, 1 secondary, 2 primary. */
  stress: 0 | 1 | 2;
  /** Milliseconds; used to visualise mora-timing (all beats equal = flat). */
  durationMs: number;
}

export interface RhythmReport {
  targetBeats: StressBeat[];
  producedBeats: StressBeat[];
  score: Score;
  /** Fixed set so the UI can localise and icon them. */
  issues: ('flat-mora-timing' | 'wrong-stress-position' | 'no-function-word-reduction'
        | 'inserted-vowel' | 'no-linking' | 'flat-intonation')[];
  captionJa: string;
}

export interface PronunciationReport {
  id: string;
  targetText: string;
  transcript: string;           // what ASR heard
  clarity: Score;               // 通じる
  words: WordScore[];
  rhythm: RhythmReport;
  /** Ranked worst-first, max 3, for the top-issues list. */
  topIssues: PhonemeScore[];
  userAudioUrl: string | null;
  nativeAudioUrl: string | null;
  durationMs: number;
  createdAt: string;
}

// ─── naturalness ───────────────────────────────────────────────────────────

export interface NaturalnessReport {
  naturalness: Score;           // 自然さ
  /** True when grammatically fine but nobody talks like that. */
  isTextbook: boolean;
  detectedRegister: Register;
  expectedRegister: Register;
  rewrites: Rewrite[];
}

export interface Rewrite {
  id: string;
  original: string;             // 'I would like to purchase a coffee.'
  natural: string;              // 'Can I get a coffee?'
  reasonJa: string;             // 'purchase は店では使いません。'
  register: Register;
  /** How much this change matters, drives ranking in the review. */
  impact: 'high' | 'medium' | 'low';
  audioUrl?: string;
}

/** The two axes together. Every utterance produces one of these. */
export interface UtteranceResult {
  pronunciation: PronunciationReport;
  naturalness: NaturalnessReport;
}

// ─── conversation ──────────────────────────────────────────────────────────

export interface Persona {
  id: string;
  name: string;
  city: string;
  accent: Accent;
  /** 1 slow and patient … 5 fast and native-paced. */
  speed: 1 | 2 | 3 | 4 | 5;
  patience: 1 | 2 | 3 | 4 | 5;
  personalityJa: string;
  avatar: string;
  registerDefault: Register;
}

export type Speaker = 'user' | 'partner';

export interface ConversationTurn {
  id: string;
  speaker: Speaker;
  text: string;
  translationJa?: string;       // hidden behind a disclosure
  audioUrl?: string;
  /** Only on user turns. Undefined for text-fallback turns. */
  pronunciation?: PronunciationReport;
  naturalness?: NaturalnessReport;
  createdAt: string;
}

export interface ScenarioGoal {
  id: string;
  labelJa: string;
  status: 'pending' | 'partial' | 'met';
  /** Turn id that satisfied it, for the review's evidence quote. */
  evidenceTurnId?: string;
}

export interface Scenario {
  slug: string;
  titleJa: string;
  situationEn: string;          // 'Ordering at a busy coffee shop'
  category: 'work' | 'daily' | 'dining' | 'medical' | 'admin' | 'social' | 'travel';
  register: Register;
  level: Level;
  minutes: number;
  personaId: string;
  goals: Omit<ScenarioGoal, 'status' | 'evidenceTurnId'>[];
  keyPhrases: KeyPhrase[];
  targetPhonemeSlugs: string[];
  turnCap: number;
  illustration: string;
}

export interface KeyPhrase {
  en: string;
  glossJa: string;
  ipaHint?: string;
  audioUrl?: string;
  register: Register;
}

export interface ConversationSession {
  id: string;
  kind: 'scenario' | 'free-talk' | 'daily-dialogue';
  scenarioSlug?: string;
  personaId: string;
  topic?: string;
  turns: ConversationTurn[];
  goals: ScenarioGoal[];
  settings: {
    speed: 1 | 2 | 3 | 4 | 5;
    hints: 'always' | 'when-stuck' | 'never';
    corrections: 'silent' | 'inline';
    targetMinutes?: number;
  };
  startedAt: string;
  endedAt: string | null;
  repairPhrasesUsed: string[];
  breakdownCount: number;       // times the conversation stalled
}

// ─── daily session ─────────────────────────────────────────────────────────

export type SessionPhase = 'warmup' | 'drill' | 'dialogue' | 'naturalness' | 'wrapup';

export type PracticeItem =
  | { kind: 'shadow';       id: string; text: string; nativeAudioUrl: string }
  | { kind: 'minimal-pair'; id: string; groupSlug: string; pairs: MinimalPair[] }
  | { kind: 'sentence-rep'; id: string; text: string; targetPhonemeSlugs: string[] }
  | { kind: 'dialogue';     id: string; personaId: string; script: ConversationTurn[];
                            userIntentsJa: string[] }
  | { kind: 'rewrite-pick'; id: string; textbook: string; options: string[];
                            correctIndex: number; reasonJa: string };

export interface PracticeSession {
  id: string;
  date: string;                 // YYYY-MM-DD
  themeJa: string;              // '今日のテーマ: カフェでの雑談'
  targetPhonemeSlugs: string[]; // exactly 2
  estimatedMinutes: number;
  phases: { phase: SessionPhase; items: PracticeItem[] }[];
  /** Progress state, lives in SessionContext. */
  currentPhaseIndex: number;
  currentItemIndex: number;
  results: Record<string, UtteranceResult | { skipped: true }>;
  deferredItemIds: string[];
  completedAt: string | null;
  silentMode: boolean;
}

export interface SessionSummary {
  sessionId: string;
  kind: 'daily' | 'scenario' | 'free-talk';
  clarity: Score;
  naturalness: Score;
  clarityDelta: number;
  naturalnessDelta: number;
  headlineJa: string;           // '今日は th が大きく改善しました'
  soundsPracticed: { slug: string; before: Score | null; after: Score }[];
  rewrites: Rewrite[];
  speakingSeconds: number;
  xpEarned: number;
  streakAfter: number;
  tomorrowPreviewJa: string;
}

// ─── user ──────────────────────────────────────────────────────────────────

export type Goal = 'work' | 'living-abroad' | 'study-abroad' | 'friends' | 'travel';

export interface UserProfile {
  id: string;
  displayName: string;
  isGuest: boolean;
  homeCity: string;
  targetCity: string;
  level: Level;
  goals: Goal[];
  interests: string[];
  dailyGoalMinutes: 3 | 5 | 10;
  reminderTime: string | null;  // 'HH:mm'
  practiceWeekdays: number[];   // 0-6
  locale: Locale;
  theme: 'system' | 'light' | 'dark';
  silentModeDefault: boolean;
  showIpaByDefault: boolean;
  showTranslationsByDefault: boolean;
  plan: 'free' | 'standard' | 'coach';
  joinedAt: string;
  onboardingCompleted: boolean;
}

export interface ProgressStats {
  streakDays: number;
  longestStreak: number;
  practicedDates: string[];     // for the heatmap
  totalSpeakingSeconds: number;
  weeklySpeakingSeconds: number[];
  clarityTrend: { date: string; score: Score }[];
  naturalnessTrend: { date: string; score: Score }[];
  mastery: PhonemeMastery[];
  masteryFirstWeek: PhonemeMastery[];   // for the before/after toggle
  achievements: Achievement[];
  history: SessionSummary[];
}

export interface Achievement {
  id: string;
  titleJa: string;
  descriptionJa: string;
  icon: string;
  unlockedAt: string | null;
  progress?: { current: number; target: number };
}

export interface SavedPhrase {
  id: string;
  en: string;
  glossJa: string;
  register: Register;
  sourceJa: string;             // 'カフェでの注文 で保存'
  audioUrl?: string;
  savedAt: string;
  practiceCount: number;
}

// ─── errors ────────────────────────────────────────────────────────────────

export type MicErrorCode =
  | 'permission-denied'
  | 'no-device'
  | 'device-lost'
  | 'unsupported-browser'
  | 'no-speech-detected'
  | 'too-short'
  | 'too-loud';

export interface AppError {
  code: MicErrorCode | 'network' | 'unknown';
  messageJa: string;
  recoverable: boolean;
}
```

---

## 10. Service stubs and their documented procedures

Every stub lives in `src/lib/services/`, is `async`, returns fixture data after a realistic delay, and carries a comment block documenting the real procedure. **Do not implement the procedures.** The comment is the deliverable — it tells whoever wires the backend exactly what shape the seam is.

Shared helper:

```ts
// src/lib/services/_mock.ts
/** Simulates network + inference latency so loading states are exercised. */
export const delay = (min = 700, max = 1500) =>
  new Promise<void>(r => setTimeout(r, min + Math.random() * (max - min)));

/** Flip in lib/config.ts to exercise every error path in the UI. */
export const MOCK_FAILURE_RATE = 0;
```

Wire `MOCK_FAILURE_RATE` into every stub so a reviewer can set it to `0.3` and confirm error states actually render. Also expose a dev-only panel (bottom-right, only when `process.env.NODE_ENV === 'development'`) with switches for: force mic denied, force low naturalness, force high clarity, force empty states, force error, slow network.

### 10.1 `pronunciation.ts`

```ts
export async function analyzeUtterance(input: UtteranceInput): Promise<PronunciationReport>
```

**Procedure (not implemented):**

1. Capture audio client-side as webm/opus via `MediaRecorder`; downsample to 16 kHz mono PCM.
2. Upload to the scoring endpoint with the target text attached — this is *reference-based* scoring, not open ASR, which is what makes per-phoneme accuracy possible.
3. Server runs ASR to get the actual transcript, then **forced alignment** of the audio against the expected phoneme sequence of the target text (an acoustic model plus a pronunciation lexicon, e.g. a Kaldi/MFA-style aligner or a wav2vec2 CTC model with phoneme labels).
4. For each aligned phoneme compute **Goodness of Pronunciation**: the log posterior of the expected phoneme divided by the best-scoring competing phoneme over the same frames. Map to 0-100 with a per-phoneme calibration curve, because a Japanese speaker's `/θ/` and `/p/` are not equally hard and raw GOP is not comparable across sounds.
5. When the best competing phoneme is a known L1 substitution (`θ→s`, `ɹ→ɾ`, `v→b`, `f→h`), record it as `producedAs` and derive `producedKatakanaised` for the contrast display.
6. Extract prosody: syllable boundaries from the alignment, per-syllable duration and energy, plus F0 contour. Detect `flat-mora-timing` (low variance in syllable duration), `wrong-stress-position` (peak energy on the wrong syllable), `inserted-vowel` (a vowel segment inside an expected consonant cluster), `no-function-word-reduction`, `no-linking`, `flat-intonation` (low F0 range).
7. Aggregate word scores from phoneme scores weighted by duration; aggregate `clarity` from word scores weighted by information content (content words count more than function words, because that is what actually breaks comprehension).
8. Persist the report, then update the user's `PhonemeMastery` via an exponentially weighted moving average so one bad rep does not tank a mastered sound.
9. Feed the updated weak profile into `srs.ts` for scheduling.

```mermaid
flowchart LR
  mic["MediaRecorder<br/>webm/opus"] --> pcm["16kHz mono PCM"]
  pcm --> up["POST audio + targetText"]
  up --> asr["ASR → transcript"]
  up --> align["Forced alignment<br/>vs expected phonemes"]
  align --> gop["GOP per phoneme<br/>+ per-sound calibration"]
  align --> pros["Prosody:<br/>duration, energy, F0"]
  gop --> sub["Detect L1 substitutions<br/>θ→s, ɹ→ɾ, v→b, f→h"]
  gop --> word["Word scores<br/>duration-weighted"]
  pros --> rhythm["RhythmReport + issues"]
  word --> clarity["clarity, content-word weighted"]
  clarity --> report["PronunciationReport"]
  rhythm --> report
  sub --> report
  report --> mastery["Update PhonemeMastery (EWMA)"]
  mastery --> srs["srs.nextReviewItems()"]
```

Other exports, same treatment:

```ts
export async function getMastery(): Promise<PhonemeMastery[]>
export async function getPhonemeGroup(slug: string): Promise<PhonemeGroup>
export async function runDiagnostic(reps: UtteranceInput[]): Promise<PhonemeMastery[]>
```

`runDiagnostic` procedure: pick a minimal sentence set whose phoneme coverage spans all 18 groups in the fewest utterances (a set-cover problem solved offline, not at runtime), score each, then produce a provisional mastery profile with wide confidence intervals flagged as 暫定 in the UI.

### 10.2 `naturalness.ts`

```ts
export async function evaluateNaturalness(
  text: string,
  context: { scenarioSlug?: string; expectedRegister: Register; recentTurns?: ConversationTurn[] }
): Promise<NaturalnessReport>
```

**Procedure (not implemented):**

1. Send the utterance plus conversational context plus the target register to an LLM with a rubric prompt that scores **only** naturalness — explicitly instructed to ignore pronunciation and to not reward grammatical correctness.
2. The rubric has four sub-criteria: lexical choice (would a local pick these words?), register fit (is the formality right for this situation?), idiomaticity and collocation, and length/directness (Japanese-influenced English is often over-hedged and over-long).
3. Detect the textbook pattern via a checklist: full forms where contractions are normal, `would like to` in casual contexts, absent discourse markers, no fillers or backchannels, over-explicit subjects and pronouns, over-polite formulas in casual settings.
4. Generate one to three rewrites, each with a one-sentence Japanese reason and an impact rating. Constrain the LLM to keep the user's intent identical and to change no more than necessary — a rewrite that says something different is a failure, not a correction.
5. Cache by hash of (text, register, scenario) so repeated identical utterances do not re-bill.
6. Optionally cross-check the rewrite's frequency against a corpus so the app does not teach a phrase that is itself rare.

The mock returns different results based on simple keyword detection over the fixture set (`purchase`, `would like to`, `I am fine thank you and you`) so the two-axis contrast is demonstrable in a live demo without any API.

### 10.3 `conversation.ts`

```ts
export async function startSession(
  init: { kind: ConversationSession['kind']; personaId: string;
          scenarioSlug?: string; topic?: string;
          settings: ConversationSession['settings'] }
): Promise<ConversationSession>

export async function sendTurn(
  sessionId: string,
  input: { audio: Blob | null; text?: string }
): Promise<{ userTurn: ConversationTurn; partnerTurn: ConversationTurn;
             goals: ScenarioGoal[]; shouldEnd: boolean }>

export async function getHints(sessionId: string): Promise<string[]>
export async function endSession(sessionId: string): Promise<SessionSummary>
```

**`sendTurn` procedure (not implemented):**

1. Stream the audio to STT for the transcript. Run `analyzeUtterance` in parallel against the transcript as the target text — for free conversation the target is what the user *meant* to say, so alignment uses the ASR transcript itself and clarity becomes a confidence-derived measure rather than a reference-based one. Flag this difference: scenario key-phrase reps are reference-scored and trustworthy; free-talk clarity is an estimate.
2. Call `evaluateNaturalness` with the recent turns as context.
3. Generate the partner's reply with an LLM system prompt carrying: the persona (name, city, accent, personality), a **vocabulary and speed ceiling derived from the user's level** so the partner never overshoots, the scenario goals and which remain unmet, an instruction to stay in character and never break into teacher mode, and an instruction to steer gently toward unmet goals.
4. Evaluate goal satisfaction with a small classifier or a structured LLM call per unmet goal, returning met / partial / not-met plus the evidence turn.
5. Synthesise the reply with TTS in the persona's accent, at a rate mapped from `settings.speed`. Cache audio by hash of (text, voice, rate).
6. Decide `shouldEnd`: all goals met, turn cap reached, or target minutes exceeded.
7. Return the user turn with inline signals and the partner turn with audio. Full feedback is deliberately withheld until `endSession` — the conversation must not be interrupted.

```mermaid
sequenceDiagram
  participant U as User
  participant C as Client
  participant S as sendTurn (stub today)
  participant A as ASR + scoring
  participant L as LLM partner
  participant T as TTS
  U->>C: Hold to talk, release
  C->>S: audio blob
  S->>A: STT + pronunciation scoring
  S->>S: evaluateNaturalness(transcript, context)
  S->>L: persona + level ceiling + unmet goals + history
  L-->>S: reply text
  S->>T: synthesise in persona accent + rate
  T-->>S: audio url
  S-->>C: userTurn (scores) + partnerTurn (text, audio) + goals
  C->>U: inline badge + underline only, no interruption
```

**`getHints` procedure:** given the conversation state and the user's level, generate three candidate next utterances at increasing naturalness — one safe, one natural, one native-casual — each short enough to say from memory.

### 10.4 `session.ts`

```ts
export async function buildTodaySession(): Promise<PracticeSession>
export async function submitItem(sessionId: string, itemId: string,
                                 result: UtteranceResult | { skipped: true }): Promise<void>
export async function completeSession(sessionId: string): Promise<SessionSummary>
export async function getResumableSession(): Promise<PracticeSession | null>
```

**`buildTodaySession` procedure (not implemented):**

1. Read the mastery profile and pull the two highest-priority sounds from `srs.nextReviewItems()` — priority balances low score, days since practice, and total attempts, so the user is not drilled on the same sound forever.
2. Pick today's theme from the user's goals and interests, avoiding the last five themes used.
3. Select items whose content covers the two target sounds *and* fits the theme, so pronunciation drilling and conversational content reinforce each other rather than feeling like two apps.
4. Prepend any items deferred from yesterday.
5. Cap total estimated time at the user's `dailyGoalMinutes`, trimming from the end of each phase rather than dropping a phase entirely — every session should touch all five phases.
6. In silent mode, substitute listening variants for every speaking item at selection time, not at render time.

### 10.5 `srs.ts`

```ts
export async function nextReviewItems(limit: number):
  Promise<{ phonemeSlugs: string[]; phraseIds: string[] }>
export async function recordReview(itemId: string, score: Score): Promise<void>
```

**Procedure (not implemented):** a modified SM-2 / FSRS scheduler over two item pools, phonemes and saved phrases. Interval growth is driven by the score band rather than a binary pass/fail: `good` multiplies the interval, `ok` holds it, `poor` resets it to one day. Phonemes additionally carry an interference weight — practising `/θ/` partially reinforces `/ð/`, and `/r/` and `/l/` must be scheduled together because discrimination, not production, is the actual bottleneck. Cap daily new items so a session never feels punitive.

### 10.6 `progress.ts`

```ts
export async function getStats(range: '7d' | '30d' | '90d' | 'all'): Promise<ProgressStats>
export async function getSummary(sessionId: string): Promise<SessionSummary>
```

**Procedure:** aggregate from stored session results. Streak counts a day as practised at 60+ seconds of speaking or one completed session, evaluated in the user's local timezone, with a one-day grace token per week so a single missed day does not destroy a long streak (the target user is a working adult; brutal streak mechanics cause churn). XP is a function of speaking seconds and score improvement, never of raw session count, so it cannot be farmed by opening and closing sessions.

### 10.7 `phrases.ts`, `scenarios.ts`, `auth.ts`, `profile.ts`

```ts
// phrases.ts
export async function listPhrases(filter?: { register?: Register; q?: string }): Promise<SavedPhrase[]>
export async function savePhrase(rewrite: Rewrite, sourceJa: string): Promise<SavedPhrase>
export async function deletePhrase(id: string): Promise<void>

// scenarios.ts
export async function listScenarios(filter?: {
  category?: Scenario['category']; register?: Register; level?: Level; q?: string
}): Promise<Scenario[]>
export async function getScenario(slug: string): Promise<Scenario>
export async function getRecommended(): Promise<Scenario[]>   // from goals + interests

// auth.ts  — mock only, never real
export async function signIn(email: string, password: string): Promise<UserProfile>
export async function signUp(email: string, password: string): Promise<UserProfile>
export async function signOut(): Promise<void>

// profile.ts
export async function getProfile(): Promise<UserProfile>
export async function updateProfile(patch: Partial<UserProfile>): Promise<UserProfile>
export async function completeOnboarding(data: Partial<UserProfile>): Promise<UserProfile>
```

Scenario and phrase filtering must be genuinely implemented against the fixtures — these are UI behaviours, not backend behaviours, and a filter chip that does nothing makes the whole build feel fake.

---

## 11. Fixture content

Put these in `src/lib/fixtures/`: `phonemes.ts`, `scenarios.ts`, `personas.ts`, `sentences.ts`, `reports.ts`, `user.ts`, `progress.ts`, `phrases.ts`.

The content below is real, correct, and specific to Japanese-speaker interference. Use it as written. It is what makes the mockup credible when it is demonstrated to a stakeholder — placeholder lorem text would destroy the entire premise.

### 11.1 The 18 phoneme groups (`phonemes.ts`)

| # | slug | displayIpa | nicknameJa | category | Minimal pairs | Why hard (JA, condense into `whyHardJa`) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `r-l` | /r/ vs /l/ | ラ行の壁 | consonant | right/light, rice/lice, collect/correct, pray/play | 日本語の「ら」は舌先で上顎を弾く音。英語の /r/(舌を丸めて触れない)とも /l/(舌先を歯茎につける)とも別の音 |
| 2 | `th` | /θ/ /ð/ | 歯を使う音 | consonant | think/sink, thin/sin, they/day, breathe/breeze | 日本語に舌を歯で挟む音がなく、/s/ や /z/ /d/ に置き換わる |
| 3 | `v-b` | /v/ vs /b/ | 唇を噛む音 | consonant | vest/best, van/ban, vote/boat, curve/curb | 日本語の「バ」は両唇音。/v/ は下唇と上歯で作る摩擦音 |
| 4 | `f-h` | /f/ vs /h/ | フの落とし穴 | consonant | food/hood, fair/hair, feel/heel | 日本語の「ふ」は両唇で息を出す音。/f/ は下唇と上歯 |
| 5 | `s-sh` | /s/ vs /ʃ/ | シとスィ | consonant | seat/sheet, see/she, sip/ship, sock/shock | 日本語では /si/ が自動的に「し」になるため see が she に寄る |
| 6 | `z-dz` | /z/ vs /dz/ | ザの濁り | consonant | zoo/(d)zoo, easy, cousin, pizza | 語頭の「ざ」が破擦音になり、/z/ の摩擦が濁点付き「ヂ」になる |
| 7 | `n-ng` | /n/ /ŋ/ /ん/ | 鼻に抜ける音 | consonant | sin/sing, thin/thing, ban/bang | 日本語の「ん」は後続音で変化する曖昧な音。語末の /n/ と /ŋ/ を区別しない |
| 8 | `dark-l` | /l/ (coda) | 語末のル | consonant | call, feel, little, people, milk | 語末の /l/ に母音を足して「コール」にしてしまう。舌先は歯茎に残す |
| 9 | `w-u` | /w/ + /uː/ | ウとワの境目 | consonant | would/wood, we/wee, woman/women | 日本語の「わ」以外に /w/ がなく、would が「ウッド」になる |
| 10 | `ae` | /æ/ vs /ʌ/ vs /ɑ/ | アが3つある | vowel | cat/cut/cot, bad/bud, hat/hut/hot | 日本語の「あ」1つに英語の3母音が集約される |
| 11 | `i-vowels` | /ɪ/ vs /iː/ | イの長さ | vowel | sit/seat, fit/feet, ship/sheep, live/leave | 日本語は長短だけの区別。英語は音質そのものが違う |
| 12 | `u-vowels` | /ʊ/ vs /uː/ | ウの長さ | vowel | full/fool, pull/pool, could/cooed | 同上。加えて日本語の「う」は唇を丸めない |
| 13 | `schwa` | /ə/ | 弱い母音 | vowel | about, banana, computer, support | すべての母音をはっきり発音するため、弱化すべき音が強く残り、リズムが崩れる |
| 14 | `er` | /ɚ/ /ɝ/ | 曖昧なアー | vowel | her, water, computer, bird, teacher | 「アー」で代用され、舌の丸めがない |
| 15 | `clusters` | consonant clusters | 母音を足さない | prosody | street, strength, texts, asked, crisps | 子音連続に母音を挿入する(straight → su-to-re-i-to)。音節数が増えて別語に聞こえる |
| 16 | `final-consonants` | word-final stops | 語末に母音を足さない | prosody | cat, bag, hot, big, stop | 語末の破裂音に母音が付く(cat → catto)。破裂を止めるだけでよい |
| 17 | `word-stress` | word stress | 語のアクセント | prosody | vegetable, comfortable, hotel, McDonald's, career | 日本語は高低アクセント。英語の強勢(長さ+強さ+音質)が平坦になる |
| 18 | `rhythm` | stress timing + linking | 文のリズム | prosody | "not at all", "what do you", "I'd like to" | モーラ拍でどの音も等間隔になり、内容語の強調と機能語の弱化・連結が起きない |

For each group also write `articulationJa` (max 3 numbered steps), `exampleWords` (5), and `exampleSentences` (3, targeting initial / medial / final position). Example for `th`:

```ts
{
  slug: 'th',
  ipa: ['θ', 'ð'],
  displayIpa: '/θ/ /ð/',
  nicknameJa: '歯を使う音',
  category: 'consonant',
  whyHardJa: '日本語には舌を歯で挟んで出す音がありません。そのため think が sink、they が day のように置き換わります。',
  articulationJa: [
    '舌先を上下の歯で軽くはさむ',
    '息だけを細く出す(/θ/)',
    '同じ形で声を加える(/ð/)',
  ],
  exampleWords: ['think', 'three', 'birthday', 'mouth', 'the'],
  exampleSentences: [
    "I think that's a great idea.",
    "There are three of them.",
    "Thanks for everything, both of you.",
  ],
  minimalPairs: [
    { a: 'think', b: 'sink', ipaA: '/θɪŋk/', ipaB: '/sɪŋk/' },
    { a: 'thin',  b: 'sin',  ipaA: '/θɪn/',  ipaB: '/sɪn/'  },
    { a: 'they',  b: 'day',  ipaA: '/ðeɪ/',  ipaB: '/deɪ/'  },
    { a: 'mouth', b: 'mouse',ipaA: '/maʊθ/', ipaB: '/maʊs/' },
  ],
  diagramSlot: 'mouth/th',
}
```

### 11.2 Personas (`personas.ts`)

| id | Name | City | Accent | Speed | Patience | personalityJa |
| --- | --- | --- | --- | --- | --- | --- |
| `emma` | Emma | Seattle, US | `us-west` | 4 | 3 | 気さくで早口。省略や略語をよく使う。カジュアルな会話に慣れたい人向け |
| `liam` | Liam | London, UK | `uk` | 3 | 4 | 落ち着いた話し方。皮肉まじりのユーモア。イギリス英語に慣れたい人向け |
| `aisha` | Aisha | Toronto, CA | `ca` | 2 | 5 | ゆっくり、はっきり話す。聞き返しても嫌がらない。初めての人におすすめ |
| `daniel` | Daniel | New York, US | `us-east` | 5 | 2 | 仕事の場面向け。要点を急ぐ。会議やプレゼンの練習に |
| `mia` | Mia | Melbourne, AU | `au` | 3 | 4 | 世間話が得意。趣味の話題を広げてくれる |

Avatars are initials-in-a-circle placeholders in indigo tints — do not use stock photos.

### 11.3 Scenarios (`scenarios.ts`) — 14+ work/abroad entries

Keep the original 14. Also require these **work/abroad** scenarios (add if missing; mark 1–2 `featured: true` so home/scenarios surfaces them for Kenji/Yuki):

| slug | titleJa | situationEn | category | register | level | min | persona |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `cafe-order` | カフェで注文する | Ordering at a busy coffee shop | dining | casual | A2 | 3 | emma |
| `neighbor-chat` | 近所の人と立ち話 | Chatting with a neighbour about bin day | daily | casual | A2 | 4 | mia |
| `standup-update` | スタンドアップで進捗を伝える | Giving a daily standup update | work | business | B1 | 4 | daniel |
| `client-small-talk` | 取引先との短い雑談 | Pre-meeting small talk with a client | work | polite | B1 | 4 | daniel |
| `video-call-clarify` | オンライン会議で聞き返す | Repair and clarification on a video call | work | polite | B1 | 5 | aisha |
| `presentation-qa` | 発表後の質問に答える | Answering short Q&A after a presentation | work | business | B2 | 5 | daniel |
| `office-cafe` | オフィス近くのカフェ | Casual work-adjacent chat near the office | work | casual | B1 | 4 | emma |
| `office-smalltalk` | 給湯室の雑談 | Small talk in the office kitchen | work | casual | B1 | 4 | emma |
| `one-on-one` | 上司との1on1 | A 1-on-1 with your manager | work | polite | B2 | 6 | daniel |
| `dinner-with-friends` | 友達との食事 | Dinner with friends, splitting the bill | social | casual | B1 | 5 | mia |
| `party-mingle` | ホームパーティー | Mingling at a housewarming party | social | casual | B2 | 6 | emma |
| `doctor-visit` | クリニックで症状を伝える | Describing symptoms at a clinic | medical | polite | B1 | 5 | aisha |
| `apartment-viewing` | 内見で質問する | Asking questions at an apartment viewing | admin | polite | B1 | 5 | liam |
| `phone-appointment` | 電話で予約する | Booking an appointment by phone | admin | polite | B2 | 4 | aisha |
| `support-complaint` | サポートに苦情を言う | Politely escalating a billing problem | admin | polite | B2 | 6 | liam |
| `client-call` | 客先とのビデオ会議 | Presenting to a client on a video call | work | business | C1 | 8 | daniel |
| `job-interview` | 面接を受ける | A job interview, behavioural questions | work | business | C1 | 8 | liam |
| `meetup-networking` | 勉強会で名刺交換 | Networking at a tech meetup | social | casual | B2 | 5 | emma |

`phone-appointment` is marked ハードモード in the UI: no visual cues, audio only. `neighbor-chat` should be surfaced prominently — it is the purest expression of "merge with local". Work scenarios (`standup-update`, `client-small-talk`, `video-call-clarify`, `presentation-qa`, `office-cafe`) must include at least one repair phrase in `keyPhrases` where conversation can break.

Example full entry:

```ts
{
  slug: 'cafe-order',
  titleJa: 'カフェで注文する',
  situationEn: 'Ordering at a busy coffee shop',
  category: 'dining', register: 'casual', level: 'A2', minutes: 3,
  personaId: 'emma', turnCap: 8,
  goals: [
    { id: 'g1', labelJa: '聞き返されずに注文を伝える' },
    { id: 'g2', labelJa: 'サイズとカスタマイズを自分から言う' },
    { id: 'g3', labelJa: '追加の勧めを自然に断る' },
  ],
  keyPhrases: [
    { en: "Can I get a large latte?",        glossJa: '注文の定番。I would like より自然', register: 'casual' },
    { en: "For here, please.",               glossJa: '店内で。to go が持ち帰り',          register: 'casual' },
    { en: "Could you make it oat milk?",     glossJa: '変更のお願い',                     register: 'polite', ipaHint: '/oʊt/' },
    { en: "I'm good, thanks.",               glossJa: '勧めを断る一番自然な言い方',        register: 'casual' },
    { en: "Sorry, could you say that again?",glossJa: '聞き取れなかったとき',              register: 'casual' },
  ],
  targetPhonemeSlugs: ['r-l', 'ae', 'final-consonants'],
  illustration: 'scenarios/cafe',
}
```

### 11.4 Practice sentences (`sentences.ts`)

At least 30 sentences, each tagged with the phoneme groups it targets, so the daily session builder has real material. They must sound like things an adult actually says — no "This is a pen."

Examples:

- `r-l` — "I'd really like to collect it later." / "The light on the right is broken."
- `th` — "I think that's worth another look." / "Thanks, I'll think about it."
- `clusters` — "I walked straight past the street entrance." / "She asked for the texts."
- `word-stress` — "The hotel was surprisingly comfortable." / "It's a career decision, not a job."
- `rhythm` — "Not at all, go ahead." / "What do you want to do about it?"
- `schwa` — "I support the idea in general." / "The computer needs about an hour."
- `final-consonants` — "Stop, that's a big bag." / "It's hot, let's sit outside."

### 11.5 Mock reports (`reports.ts`)

Hand-craft at least four `UtteranceResult` fixtures so every branch of the feedback UI is demonstrable:

1. **High clarity, low naturalness** — target `"I would like to purchase a coffee."`, clarity 91, naturalness 38, `isTextbook: true`, rewrite to `"Can I get a coffee?"`. This is the flagship fixture used on the landing page and in the demo; make it perfect.
2. **Low clarity, high naturalness** — target `"Can I get a large latte?"`, clarity 54, naturalness 88, with `r-l` at 41 and `ae` at 58, `producedAs: 'ɾ'`, `producedKatakanaised: 'ラージ'`, rhythm issue `flat-mora-timing`.
3. **Cluster failure** — target `"I walked straight to the street."`, clarity 62, `clusters` at 35, `producedKatakanaised: 'ストレイト'`, rhythm issues `inserted-vowel` and `flat-mora-timing`.
4. **Strong result** — target `"I think that's a great idea."`, clarity 89, naturalness 84, one minor `th` issue at 71, so the good-state UI (moss dials, congratulatory but non-sycophantic headline) is also exercised.

Each fixture needs a complete `words[]` array with per-word `phonemes[]`, character offsets, and a full `RhythmReport` with both target and produced beats — the `RhythmStrip` cannot be built without real beat data.

### 11.6 User and progress fixtures

Two user fixtures, switchable from the dev panel:

- **`newUser`** — `onboardingCompleted: false`, empty mastery, no history. Used to verify every empty state.
- **`activeUser`** — Yuki from Section 2: 23-day streak, 41 sessions, mastery filled in with a believable spread (mastered: `f-h`, `n-ng`, `u-vowels`; practicing: `th`, `word-stress`, `final-consonants`; weak: `r-l` at 41, `clusters` at 38, `rhythm` at 44; untested: `z-dz`, `dark-l`), 90 days of trend data showing gradual improvement with realistic day-to-day noise, 6 unlocked achievements out of 14, 12 saved phrases, and 20 session summaries.

Trend data must not be a clean upward line — generate it with plateaus and dips, because a suspiciously perfect chart reads as fake and undermines the demo.

### 11.7 Saved phrases (`phrases.ts`)

Twelve entries in `activeUser`, each a genuine textbook-to-natural upgrade with its Japanese reason:

| en | glossJa | register | source |
| --- | --- | --- | --- |
| "Can I get a coffee?" | purchase / would like to より自然 | casual | カフェで注文する |
| "I'm good, thanks." | 勧めを断るときの定番 | casual | カフェで注文する |
| "Sounds good to me." | I agree の会話版 | casual | 朝会で進捗を話す |
| "Let me get back to you on that." | 即答を避ける丁寧な言い方 | business | 客先とのビデオ会議 |
| "I didn't quite catch that." | 聞き返しの自然な表現 | polite | 電話で予約する |
| "Long day?" | 相手を気遣う一言の雑談 | casual | 給湯室の雑談 |
| "Do you want to grab lunch?" | Shall we have lunch? より自然 | casual | 友達との食事 |
| "It's been one of those weeks." | 忙しさを軽く伝える定型 | casual | 近所の人と立ち話 |
| "I'll take care of it." | I will do it より頼もしい | business | 上司との1on1 |
| "Just so I'm clear —" | 確認を切り出す前置き | business | 客先とのビデオ会議 |
| "No worries at all." | 謝られたときの返し | casual | ホームパーティー |
| "Could you walk me through it?" | 説明を求める丁寧な言い方 | polite | 内見で質問する |

### 11.8 Repair phrases (used by 「わからない」)

Not optional — this is a headline feature of free talk.

```
"Sorry, I didn't catch that."
"Could you say that a bit more slowly?"
"What does ___ mean?"
"Do you mean ___?"
"Sorry, one second — let me think."
"How do you say ___ in English?"
"Is it OK if I say it again?"
```

Each with a Japanese gloss and audio. Present them as tappable cards the user can say immediately to continue the conversation.

---

## 12. Internationalisation

Simple and typed, no i18n library.

```ts
// src/lib/i18n/ja.ts
export const ja = {
  nav: { home: 'ホーム', practice: '練習', talk: '会話', sounds: '発音', progress: '記録' },
  practice: { start: '今日の練習をはじめる', pressToSpeak: '押して話す',
              analyzing: '分析中…', again: 'もう一度', next: '次へ', later: 'あとで' },
  scores:  { clarity: '通じる', naturalness: '自然さ',
             clarityGood: 'よく通じる', clarityOk: '通じる', clarityPoor: '伝わりにくい',
             naturalGood: '自然', naturalOk: 'やや不自然', naturalPoor: '教科書っぽい' },
  // …
} as const;

// src/lib/i18n/en.ts — same keys, English values
export const en: typeof ja = { /* … */ };
```

`useT()` reads locale from context and returns the dictionary. **Zero hardcoded user-facing strings in components.** TypeScript must enforce that `en` has every key `ja` has.

Note: 通じる and 自然さ translate as "Clarity" and "Naturalness" in the English dictionary — keep the two-axis vocabulary consistent in both languages.

---

## 13. Mobile and platform constraints

- Test at 375×667 (iPhone SE) first. If it works there, it works.
- `viewport` with `viewport-fit=cover`; use `env(safe-area-inset-*)` for the bottom nav and any fixed record button.
- iOS Safari specifics: `MediaRecorder` support is recent and quirky — feature-detect and fall back to the "simulate a recording" path rather than showing a broken button. Audio playback requires a user gesture; never autoplay on mount without one, and on the scenario room's first partner turn show a 「音声を再生」button instead of silently failing.
- No `100vh`; use `100dvh`.
- Prevent double-tap zoom on the record button (`touch-action: manipulation`).
- Hold-to-talk must handle pointer cancel, page blur, and the phone locking mid-recording without leaving the UI stuck in the listening state.
- Desktop: keyboard shortcuts on practice screens — Space to record, R to replay native, Y to replay your own, Enter for next. Show a small shortcut legend on hover.

---

## 14. Non-goals — do NOT build these

Explicit scope fence. Doing any of these is a failure, not a bonus.

- **No real authentication.** No NextAuth, no Supabase, no session cookies, no password hashing. `auth.ts` stubs only.
- **No database, no ORM, no migrations.** Client persistence is `localStorage` / `sessionStorage` only. Server **proxy** API routes for pronunciation, TTS, STT, and OpenRouter are allowed (see below); do not invent a general-purpose backend.
- **Pronunciation & TTS:** Live GOP evaluation and TTS are proxied through `src/app/api/pronunciation/*` and `src/app/api/tts`. Configure `PRONUNCIATION_API_URL` and `TTS_API_URL` in `.env.local` (server-only). Client falls back to fixtures when `USE_LIVE_APIS=false` or the API is unreachable. Browser `SpeechSynthesis` remains the TTS fallback when the route handler fails.
- **STT / conversation LLM:** Groq Whisper and OpenRouter are proxied server-side when keys exist. Do not call those providers from the browser. Do not add competing STT/TTS vendor SDKs.
- **Still stubbed where not wired:** auth, payments. Prefer extending existing live services over re-mocking them.
- **No payments.** `/pricing` CTAs route to `/signup`. No Stripe.
- **No analytics, telemetry, cookie banners, or third-party scripts.**
- **No i18n library, no Redux, no tRPC, no state machine library, no CSS-in-JS.**
- **No mascot, no cartoon illustrations, no confetti.** One restrained streak animation is the ceiling.
- **No katakana pronunciation guides** (Section 6.6). This is the single most important content constraint in the document.
- **No fake testimonials or invented statistics presented as real.** Omit the section or show an honest empty/"coming soon" state with a `TODO`. Never invent quotes as social proof.
- **Do not collapse clarity and naturalness into one score** anywhere, including on the landing page and in list rows.
- **Do not skip layout slots** for missing assets (mouth diagrams, scenario illustrations, avatars). Render a labelled placeholder of the correct dimensions.
- **No separate enterprise / B2B admin product** (team dashboard, SSO, org billing, group challenges). Professional *audience* is served inside B2C Tonari via work scenarios.
- **No speech-therapy / children’s / SLP portal features.**
- **No multi-language learning platform expansion** (Tonari is JP→English belonging).
- **No full IELTS/TOEFL/TOEIC question-bank modules.** Soft speaking-side-effect copy only.

---

## 15. Definition of done

Self-verify against every line before declaring the build complete.

### Build and code health

- [ ] `npm run build` completes with no errors and no warnings
- [ ] `npx tsc --noEmit` is clean; strict mode on; no `any`, no `@ts-ignore`
- [ ] `npm run lint` is clean
- [ ] No console errors or warnings during a full click-through of every route
- [ ] No raw hex colours in components; all colour via theme tokens
- [ ] No hardcoded user-facing strings; everything through `useT()`
- [ ] `en` dictionary is type-checked complete against `ja`
- [ ] A `README.md` exists explaining how to run it, what is mocked, where the stubs are, and how to use the dev panel

### Routes

- [ ] All 24 routes from Section 5.1 exist and render
- [ ] Zero dead links and zero dead buttons anywhere; every interactive element does something visible
- [ ] `loading.tsx` and `error.tsx` exist per route group and are exercised (the dev panel can force them)
- [ ] `not-found.tsx` is on-brand
- [ ] Bottom nav highlights the correct tab on every route; in-session routes correctly hide it
- [ ] Browser back and forward behave sanely, including mid-session

### The four required states

- [ ] Every data-driven region has loading (skeleton), empty, error, and loaded states
- [ ] `newUser` fixture renders every empty state correctly with no crashes and no `NaN`, no `undefined`, no `Invalid Date`
- [ ] `MOCK_FAILURE_RATE = 0.3` produces graceful error UI everywhere, never a white screen

### Microphone and audio

- [ ] Real `MediaRecorder` capture works; recorded audio is playable back
- [ ] Live waveform is driven by real `AnalyserNode` amplitude, not a canned animation
- [ ] All seven mic states from Section 6.2 are reachable and visually complete
- [ ] Permission is never requested on page load, only on explicit user action
- [ ] Denied permission offers a text or silent fallback that still completes the flow
- [ ] Recording survives pointer cancel, tab blur, and a 15s timeout without sticking
- [ ] Unsupported browser falls back to a simulated recording so no flow dead-ends
- [ ] Every audio button plays something — a fixture file or `SpeechSynthesis`. No silent dead buttons

### The signature screen

- [ ] `ScoreDialPair` shows two independent axes with separate verdicts, animating on reveal
- [ ] The high-clarity / low-naturalness contrast message appears when that condition holds
- [ ] Phoneme chips are colour-coded on the Section 4.2 scale, staggered in, tappable, keyboard-navigable
- [ ] `PhonemeSheet` opens with the diagram slot, Japanese tip, three articulation steps, two-speed native audio, the user's recording, and a minimal-pair launcher
- [ ] `RhythmStrip` renders target and produced beats with a named issue caption
- [ ] Interleaved native/user/native playback works
- [ ] Katakana-ised production is shown struck through in vermilion, and nowhere else in the app is katakana used for pronunciation
- [ ] `RewriteCard` appears when naturalness is under 80 and can save to `/phrases`
- [ ] Both `full` and `compact` variants are used in the places Section 8.4 specifies

### Flows

- [ ] The daily session runs end to end through all 5 phases into `/practice/summary`
- [ ] Items can be skipped with 「あとで」and appear in the tomorrow preview
- [ ] Exiting mid-session shows the confirm dialog and produces a Resume card on `/home`
- [ ] Silent mode converts speaking items to listening items across the whole session
- [ ] Scenario roleplay: partner speaks first, goals update live, inline-only correction during the conversation, full report at the end
- [ ] `LiveHintBar` respects all three hint settings including the 12s auto-expand
- [ ] Free talk: timer, topic change, and the 「わからない」repair-phrase sheet all work
- [ ] Guest can complete `/demo` with no account, and the soft wall behaves as specified across three reps

### Content credibility

- [ ] All 18 phoneme groups exist with correct IPA, real minimal pairs, and Japanese explanations of the L1 interference
- [ ] All 14 scenarios exist with goals, key phrases, and target sounds
- [ ] All 5 personas exist with distinct speed, accent, and personality
- [ ] At least 30 tagged practice sentences, all of them things an adult would actually say
- [ ] All 4 mock reports exist with complete word, phoneme, and rhythm data
- [ ] Trend data has plateaus and dips, not a straight line
- [ ] Scenario and phrase filters and search genuinely filter the fixtures

### Design and accessibility

- [ ] Light and warm-dark themes both complete; no cold slate anywhere; no default shadcn colours left
- [ ] Contrast at least 4.5:1 for all text in both themes, `--ink-3` included
- [ ] Fonts: Zen Kaku Gothic New for Japanese, Inter for Latin and IPA, display serif for headings only
- [ ] English target sentences are at least `text-2xl` on mobile with generous line height
- [ ] Japanese body copy uses looser line height than the English default
- [ ] Layout verified at 375, 768, 1024, and 1440px; no horizontal scroll at any width
- [ ] Nothing is hidden behind the bottom nav or the safe area
- [ ] Tap targets at least 44px; record button 72px
- [ ] Full keyboard operation with visible focus rings; sheets close on Escape
- [ ] `aria-live` announces recording and score state changes; scores have descriptive `aria-labels`
- [ ] `prefers-reduced-motion` removes all motion
- [ ] `lang` attributes correct: `ja` on the document, `en` on all English learning content

### Scope discipline

- [ ] Pronunciation scoring and reference TTS use live APIs (or fixture fallback); naturalness/conversation remain stubbed; no LLM API keys in the repo
- [ ] All Section 10 procedures are documented in comments and unimplemented
- [ ] Every non-goal in Section 14 respected

---

## 16. Final instruction

Build this as if it will be demonstrated tomorrow to a Japanese product team who will decide whether to fund it. Every screen they tap must respond. Nothing may look like a placeholder unless it is explicitly labelled as one. The pronunciation feedback screen must make a fluent-but-frustrated engineer say 「これ、欲しかった」.

The intelligence is fake. The product must not feel fake.
