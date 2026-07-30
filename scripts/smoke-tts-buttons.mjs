#!/usr/bin/env node
/**
 * Smoke test: ネイティブ音声 (speed=1) and ゆっくり (speed=0.75) via /api/tts proxy.
 * Usage: node scripts/smoke-tts-buttons.mjs [baseUrl]
 */
const base = process.argv[2] ?? "http://localhost:3000";
const text = "Can I get a coffee?";

async function fetchTts(label, speed) {
  const url = `${base}/api/tts?${new URLSearchParams({ text, speed: String(speed) })}`;
  const res = await fetch(url);
  const buf = Buffer.from(await res.arrayBuffer());
  const riff = buf.slice(0, 4).toString("ascii");
  return { label, status: res.status, type: res.headers.get("content-type"), size: buf.length, riff };
}

const cases = [
  ["native", 1],
  ["yuukuri", 0.75],
];

console.log(`Testing TTS at ${base}\n`);
let ok = true;

for (const [label, speed] of cases) {
  const r = await fetchTts(label, speed);
  const pass = r.status === 200 && r.type?.includes("audio") && r.riff === "RIFF" && r.size > 1000;
  console.log(`${pass ? "PASS" : "FAIL"} ${label} (speed=${speed}): HTTP ${r.status}, ${r.size} bytes, ${r.type}`);
  if (!pass) ok = false;
}

if (ok) {
  const [normal, slow] = await Promise.all([fetchTts("normal", 1), fetchTts("slow", 0.75)]);
  if (slow.size <= normal.size) {
    console.log(`WARN slow WAV (${slow.size}B) not larger than normal (${normal.size}B) — check TTS speed param`);
  } else {
    console.log(`OK slow WAV longer than normal (${slow.size}B vs ${normal.size}B)`);
  }
}

process.exit(ok ? 0 : 1);
