import { chromium } from "playwright";

const URL = process.argv[2] ?? "http://localhost:3000/talk/room?persona=emma&topic=test&minutes=5";
const out = process.argv[3] ?? "talk-room-screenshot.png";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(URL, { waitUntil: "networkidle", timeout: 60000 });
await page.waitForTimeout(3000);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log("Saved", out);
