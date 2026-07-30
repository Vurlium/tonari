import type { PracticeSession } from "@/lib/types";

export const TODAY_SESSION: PracticeSession = {
  id: "session-today",
  date: "2026-07-27",
  themeJa: "カフェでの雑談",
  profileLevel: "A2H",
  targetPhonemeSlugs: ["r-l", "th"],
  estimatedMinutes: 5,
  phases: [
    {
      phase: "warmup",
      items: [
        { kind: "shadow", id: "w1", text: "Hey, how's it going?", nativeAudioUrl: "/audio/placeholder.mp3" },
        { kind: "shadow", id: "w2", text: "Not bad, thanks.", nativeAudioUrl: "/audio/placeholder.mp3" },
        { kind: "shadow", id: "w3", text: "Want to grab coffee?", nativeAudioUrl: "/audio/placeholder.mp3" },
      ],
    },
    {
      phase: "drill",
      items: [
        {
          kind: "minimal-pair",
          id: "d1",
          groupSlug: "r-l",
          pairs: [{ a: "right", b: "light", ipaA: "/raɪt/", ipaB: "/laɪt/" }],
        },
        {
          kind: "sentence-rep",
          id: "d2",
          text: "I'd really like to collect it later.",
          targetPhonemeSlugs: ["r-l"],
        },
      ],
    },
    {
      phase: "dialogue",
      items: [
        {
          kind: "dialogue",
          id: "dlg1",
          personaId: "emma",
          script: [],
          userIntentsJa: ["相手の誘いを、丁寧に断ってください"],
        },
      ],
    },
    {
      phase: "naturalness",
      items: [
        {
          kind: "rewrite-pick",
          id: "n1",
          textbook: "I would like to purchase a coffee.",
          options: ["Can I get a coffee?", "I would like to purchase a coffee.", "Please give me coffee."],
          correctIndex: 0,
          reasonJa: "カフェでは Can I get が最も自然です",
        },
      ],
    },
    {
      phase: "wrapup",
      items: [],
    },
  ],
  currentPhaseIndex: 0,
  currentItemIndex: 0,
  results: {},
  deferredItemIds: [],
  completedAt: null,
  silentMode: false,
};

export const SESSION_STORAGE_KEY = "tonari-practice-session";

export const CONVERSATION_HINTS = [
  "Can I get a large latte?",
  "For here, please.",
  "I'm good, thanks.",
];

export const PARTNER_REPLIES = [
  "Sure! What can I get for you?",
  "Got it. Anything else?",
  "No problem. That'll be $5.50.",
];
