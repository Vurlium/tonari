/**
 * Verify /talk/room renders mic-only (no text input).
 * Usage: node scripts/check-talk-room-ui.mjs [baseUrl]
 */
import { chromium } from "playwright";

const BASE = process.argv[2] ?? "http://localhost:3000";
const URL = `${BASE}/talk/room?persona=emma&topic=test&minutes=5`;

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto(URL, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(3000);

  const micOnly = await page.locator('[data-testid="talk-mic-only"]').count();
  const inputs = await page.locator('input[type="text"]').count();
  const textareas = await page.locator("textarea").count();
  const placeholder = await page
    .locator('input[placeholder*="テキスト入力"]')
    .count();
  const mic = await page.locator('button[aria-label*="長押し"], button[aria-label*="話す"]').count();
  const bodyText = await page.locator("body").innerText();

  console.log(JSON.stringify({
    url: URL,
    micOnlyComposer: micOnly,
    textInputs: inputs,
    textareas,
    textInputPlaceholder: placeholder,
    micButtons: mic,
    hasComposerPlaceholder: bodyText.includes("またはテキスト入力"),
    hasHoldToSpeak: bodyText.includes("長押しで話す"),
  }, null, 2));

  await browser.close();

  if (inputs > 0 || textareas > 0 || placeholder > 0 || bodyText.includes("またはテキスト入力")) {
    console.error("\nFAIL: Talk room still shows a text input.");
    process.exit(1);
  }

  console.log("\nPASS: Talk room is mic-only.");
}

main().catch((err) => {
  console.error("Check failed:", err);
  process.exit(1);
});
