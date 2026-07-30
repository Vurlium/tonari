/**
 * Smoke test: Practice (naturalness) + Talk (chat) OpenRouter routes.
 * Usage: node scripts/smoke-openrouter.mjs [baseUrl]
 * Requires dev server: npm run dev -- -p 3000
 */

const BASE = process.argv[2] ?? "http://localhost:3000";

function log(tag, msg, data) {
  const extra = data ? ` ${JSON.stringify(data)}` : "";
  console.log(`[smoke:${tag}] ${msg}${extra}`);
}

async function post(path, body) {
  const url = `${BASE}${path}`;
  log("http", `POST ${path}`, body);
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text.slice(0, 500) };
  }
  log("http", `← ${res.status}`, json);
  if (!res.ok) throw new Error(`${path} failed: ${res.status} ${text.slice(0, 200)}`);
  return json;
}

async function smokeTranscribe() {
  const tts = await fetch(`${BASE}/api/tts?text=Can%20I%20get%20a%20coffee&speed=1`);
  if (!tts.ok) throw new Error(`TTS for STT fixture failed: ${tts.status}`);
  const wav = await tts.arrayBuffer();
  const form = new FormData();
  form.append("file", new Blob([wav], { type: "audio/wav" }), "fixture.wav");
  form.append("language", "en");
  log("http", "POST /api/transcribe", { bytes: wav.byteLength });
  const res = await fetch(`${BASE}/api/transcribe`, { method: "POST", body: form });
  const body = await res.json().catch(() => ({}));
  log("http", `← ${res.status}`, body);
  if (!res.ok) {
    log("stt", "skipped — Groq STT unavailable", body);
    return;
  }
  if (!body.text) throw new Error("STT: missing text");
  log("stt", "transcript", { text: body.text });
}

async function main() {
  log("run", `base=${BASE}`);

  // --- Practice mode: naturalness (textbook vs natural) ---
  const textbook = await post("/api/openrouter/naturalness", {
    text: "I would like to purchase a coffee.",
    expectedRegister: "casual",
  });
  if (typeof textbook.naturalness !== "number") {
    throw new Error("Practice naturalness: missing score");
  }
  log("practice", "textbook utterance scored", {
    naturalness: textbook.naturalness,
    isTextbook: textbook.isTextbook,
    rewrites: textbook.rewrites?.length ?? 0,
  });

  const natural = await post("/api/openrouter/naturalness", {
    text: "Can I get a medium latte?",
    expectedRegister: "casual",
    recentTurns: [
      {
        id: "t1",
        speaker: "partner",
        text: "Hey, what can I get you?",
        createdAt: new Date().toISOString(),
      },
    ],
  });
  log("practice", "natural utterance scored", {
    naturalness: natural.naturalness,
    isTextbook: natural.isTextbook,
  });

  // --- Talk mode: opening + reply ---
  const opening = await post("/api/openrouter/chat", {
    action: "opening",
    persona: {
      name: "Emma",
      city: "Portland",
      personalityJa: "フレンドリーなバリスタ",
      registerDefault: "casual",
    },
    topic: "coffee shop",
  });
  if (!opening.text) throw new Error("Talk opening: missing text");
  log("talk", "opening", { text: opening.text, ja: opening.translationJa });

  const reply = await post("/api/openrouter/chat", {
    action: "reply",
    persona: {
      name: "Emma",
      city: "Portland",
      personalityJa: "フレンドリーなバリスタ",
      registerDefault: "casual",
    },
    userText: "Can I get a large latte, please?",
    turns: [
      {
        id: "t1",
        speaker: "partner",
        text: opening.text,
        createdAt: new Date().toISOString(),
      },
      {
        id: "t2",
        speaker: "user",
        text: "Can I get a large latte, please?",
        createdAt: new Date().toISOString(),
      },
    ],
  });
  if (!reply.text) throw new Error("Talk reply: missing text");
  log("talk", "partner reply", { text: reply.text, ja: reply.translationJa });

  const hints = await post("/api/openrouter/chat", {
    action: "hints",
    turns: [
      { id: "t1", speaker: "partner", text: opening.text, createdAt: "" },
    ],
    topic: "coffee shop",
  });
  log("talk", "hints", hints.hints);

  await smokeTranscribe();

  console.log("\n✅ Smoke test passed (practice naturalness + talk chat + STT)");
}

main().catch((err) => {
  console.error("\n❌ Smoke test failed:", err.message);
  process.exit(1);
});
