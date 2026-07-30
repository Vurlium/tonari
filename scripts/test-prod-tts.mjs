import { chromium } from "playwright";

const BASE =
  process.argv[2] ??
  "https://tonari-kpvpvorol-vurliums-projects.vercel.app";

async function main() {
  // 1. Direct API test
  const apiUrl = `${BASE}/api/tts?text=${encodeURIComponent("Hello from test")}&speed=1`;
  const apiRes = await fetch(apiUrl);
  const apiBuf = await apiRes.arrayBuffer();
  console.log("API:", {
    status: apiRes.status,
    contentType: apiRes.headers.get("content-type"),
    bytes: apiBuf.byteLength,
    riff: Buffer.from(apiBuf.slice(0, 4)).toString("utf8"),
  });

  // 2. Browser playback test on talk room
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto(`${BASE}/talk/room?persona=emma&topic=coffee&minutes=5`, {
    waitUntil: "networkidle",
    timeout: 90000,
  });
  await page.waitForTimeout(5000);

  const speaker = page.locator('button:has(svg)').filter({ has: page.locator('svg') }).first();
  const volumeBtn = page.locator('button').filter({ has: page.locator('.lucide-volume-2, [class*="Volume"]') }).first();

  let ttsRequest = null;
  page.on("request", (req) => {
    if (req.url().includes("/api/tts")) ttsRequest = req.url();
  });

  let audioPlayed = false;
  await page.evaluate(() => {
    window.__audioPlayResults = [];
    const orig = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (...args) {
      window.__audioPlayResults.push({ src: this.src?.slice(0, 120), paused: this.paused });
      return orig.apply(this, args);
    };
  });

  const btn = page.locator('button[class*="ghost"]').filter({ has: page.locator('svg') }).first();
  const allButtons = await page.locator('button').all();
  let clicked = false;
  for (const b of allButtons) {
    const html = await b.innerHTML();
    if (html.includes("volume") || html.includes("Volume")) {
      await b.click();
      clicked = true;
      break;
    }
  }

  if (!clicked) {
    // fallback: any small ghost button in chat bubble area
    const chatBtn = page.locator('.rounded-bl-md button, .rounded-2xl button').first();
    if (await chatBtn.count()) {
      await chatBtn.click();
      clicked = true;
    }
  }

  await page.waitForTimeout(8000);

  const playResults = await page.evaluate(() => window.__audioPlayResults ?? []);
  const bodySnippet = await page.locator("body").innerText();
  const hasPartnerMsg = bodySnippet.includes("Emma") || bodySnippet.length > 200;

  console.log("UI:", {
    clicked,
    hasPartnerMsg,
    ttsRequest,
    playResults,
    bodyPreview: bodySnippet.slice(0, 300),
  });

  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
