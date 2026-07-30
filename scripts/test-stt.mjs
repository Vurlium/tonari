import { readFileSync } from "fs";

readFileSync(".env.local", "utf8")
  .split("\n")
  .forEach((l) => {
    const m = l.match(/^OPENROUTER_API_KEY=(.+)/);
    if (m) process.env.OPENROUTER_API_KEY = m[1].trim();
  });

const key = process.env.OPENROUTER_API_KEY;

async function getWavBase64() {
  const tts = await fetch(
    "http://localhost:3000/api/tts?text=Can%20I%20get%20a%20coffee&speed=1",
  );
  const buf = Buffer.from(await tts.arrayBuffer());
  return buf.toString("base64");
}

async function testDedicatedStt(model, b64) {
  const r = await fetch("https://openrouter.ai/api/v1/audio/transcriptions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://localhost:3000",
      "X-Title": "Tonari",
    },
    body: JSON.stringify({
      model,
      input_audio: { data: b64, format: "wav" },
      language: "en",
    }),
  });
  console.log("STT", model, r.status, (await r.text()).slice(0, 400));
}

async function testChatAudio(model, b64) {
  const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://localhost:3000",
      "X-Title": "Tonari",
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Transcribe this English speech exactly. Reply with ONLY the transcript, no punctuation unless spoken.",
            },
            {
              type: "input_audio",
              input_audio: { data: b64, format: "wav" },
            },
          ],
        },
      ],
      temperature: 0,
    }),
  });
  const j = await r.json().catch(() => ({}));
  console.log(
    "CHAT-AUDIO",
    model,
    r.status,
    j.choices?.[0]?.message?.content ?? JSON.stringify(j).slice(0, 400),
  );
}

const b64 = await getWavBase64();
await testDedicatedStt("openai/gpt-4o-mini-transcribe", b64);
await testDedicatedStt("qwen/qwen3-asr-flash-2026-02-10", b64);
await testChatAudio(
  "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
  b64,
);
