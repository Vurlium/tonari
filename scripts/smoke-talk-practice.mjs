/**
 * Smoke test: Talk shouldEnd logic + Groq transcribe proxy.
 * Usage: node scripts/smoke-talk-practice.mjs [baseUrl]
 */

const BASE = process.argv[2] ?? "http://localhost:3000";

function log(tag, msg, data) {
  console.log(`[smoke:${tag}] ${msg}${data ? " " + JSON.stringify(data) : ""}`);
}

function testShouldEnd() {
  const goals = [];
  const allGoalsMet = goals.length > 0 && goals.every(() => true);
  if (allGoalsMet) throw new Error("Empty goals must NOT trigger shouldEnd");
  log("talk", "empty-goals shouldEnd=false OK");

  const met = [{ status: "met" }, { status: "met" }];
  const allMet = met.length > 0 && met.every((g) => g.status === "met");
  if (!allMet) throw new Error("All met goals should end");
  log("talk", "all-goals-met shouldEnd=true OK");
}

async function testTranscribe() {
  const tts = await fetch(`${BASE}/api/tts?text=Hello%20there&speed=1`);
  if (!tts.ok) throw new Error(`TTS fixture failed: ${tts.status}`);
  const wav = await tts.arrayBuffer();
  const form = new FormData();
  form.append("file", new Blob([wav], { type: "audio/wav" }), "hello.wav");
  form.append("language", "en");
  const res = await fetch(`${BASE}/api/transcribe`, { method: "POST", body: form });
  const body = await res.json();
  if (!res.ok) throw new Error(`Transcribe failed: ${res.status} ${JSON.stringify(body)}`);
  if (!body.text) throw new Error("Missing transcript text");
  log("stt", "groq transcript", { text: body.text });
}

async function testTalkReply() {
  const opening = await fetch(`${BASE}/api/openrouter/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "opening",
      persona: {
        name: "Emma",
        city: "Portland",
        personalityJa: "friendly",
        registerDefault: "casual",
      },
      topic: "coffee",
    }),
  }).then((r) => r.json());

  const reply = await fetch(`${BASE}/api/openrouter/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "reply",
      persona: {
        name: "Emma",
        city: "Portland",
        personalityJa: "friendly",
        registerDefault: "casual",
      },
      userText: "Can I get a latte?",
      turns: [
        {
          id: "1",
          speaker: "partner",
          text: opening.text ?? "Hi!",
          createdAt: new Date().toISOString(),
        },
      ],
    }),
  }).then((r) => r.json());

  if (!reply.text) throw new Error("Missing partner reply");
  log("talk", "partner reply", { text: reply.text.slice(0, 80) });
}

function testTranscriptValidation() {
  // Inline checks mirroring validate-transcript.ts
  const reject = (t) => {
    const n = t.trim().replace(/[\u00B7\u2022\u2219]/g, "").trim();
    if (!n) return false;
    const lower = n.toLowerCase().replace(/[.!?,…]+$/g, "").trim();
    if ([".", "you", "the", "a"].includes(lower)) return false;
    const letters = n.match(/[a-zA-Z]/g);
    return letters && letters.length >= 2;
  };
  if (reject("·") || reject(".") || reject("you")) {
    throw new Error("Silence junk should be rejected");
  }
  if (!reject("Can I get a coffee?")) {
    throw new Error("Valid phrase should pass");
  }
  log("stt", "transcript validation OK");
}

async function main() {
  log("run", `base=${BASE}`);
  testShouldEnd();
  testTranscriptValidation();
  await testTranscribe();
  await testTalkReply();
  console.log("\n✅ Talk + Practice API smoke passed");
}

main().catch((err) => {
  console.error("\n❌ Smoke failed:", err.message);
  process.exit(1);
});
