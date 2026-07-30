import { chromium } from "playwright";

const BASE =
  process.argv[2] ??
  "https://tonari-kpvpvorol-vurliums-projects.vercel.app";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.goto(`${BASE}/talk/room?persona=emma&topic=coffee&minutes=5`, {
  waitUntil: "networkidle",
  timeout: 90000,
});
await page.waitForTimeout(6000);

const direct = await page.evaluate(async () => {
  const text =
    document.querySelector(".font-en")?.textContent?.trim() ||
    "Hello there";
  const url = `/api/tts?text=${encodeURIComponent(text.slice(0, 120))}&speed=1`;
  const audio = new Audio(url);
  const events = [];
  audio.addEventListener("canplaythrough", () => events.push("canplaythrough"));
  audio.addEventListener("error", () =>
    events.push(`error:${audio.error?.code ?? "unknown"}`),
  );
  audio.addEventListener("playing", () => events.push("playing"));
  await new Promise((r) => setTimeout(r, 18000));
  let playErr = null;
  try {
    await audio.play();
    events.push("play-called");
  } catch (e) {
    playErr = String(e);
  }
  await new Promise((r) => setTimeout(r, 2000));
  return {
    text: text.slice(0, 120),
    url,
    events,
    playErr,
    paused: audio.paused,
    currentTime: audio.currentTime,
    readyState: audio.readyState,
  };
});

console.log("Direct Audio test:", JSON.stringify(direct, null, 2));

// Click speaker in partner bubble
const speakerBtn = page
  .locator(".rounded-bl-md button, .border-border.bg-surface button")
  .first();
const speakerCount = await speakerBtn.count();
let clickResult = { speakerCount, ttsStatus: null, played: false };

if (speakerCount > 0) {
  const [response] = await Promise.all([
    page.waitForResponse(
      (r) => r.url().includes("/api/tts"),
      { timeout: 30000 },
    ).catch(() => null),
    speakerBtn.click(),
  ]);
  clickResult.ttsStatus = response?.status() ?? null;
  await page.waitForTimeout(3000);
  clickResult.played = await page.evaluate(() => {
    const audios = document.querySelectorAll("audio");
    return audios.length > 0;
  });
}

console.log("Speaker click:", JSON.stringify(clickResult, null, 2));
await browser.close();
