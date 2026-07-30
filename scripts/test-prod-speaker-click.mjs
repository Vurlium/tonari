import { chromium } from "playwright";

const BASE = process.argv[2] ?? "https://tonari-three.vercel.app";
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();

const requests = [];
page.on("request", (r) => {
  if (r.url().includes("/api/tts")) requests.push(r.url());
});

await page.goto(`${BASE}/talk/room?persona=emma&topic=coffee&minutes=5`, {
  waitUntil: "networkidle",
  timeout: 90000,
});
await page.waitForTimeout(10000);

const clickResult = await page.evaluate(async () => {
  const btn = document.querySelector(".rounded-bl-md button");
  if (!btn) return { error: "no btn" };
  btn.click();
  return { clicked: true, text: document.querySelector(".rounded-bl-md .font-en")?.textContent?.slice(0, 60) };
});

await page.waitForTimeout(25000);

console.log(JSON.stringify({ clickResult, ttsRequests: requests, pass: requests.length > 0 }, null, 2));
await browser.close();
process.exit(requests.length > 0 ? 0 : 1);
