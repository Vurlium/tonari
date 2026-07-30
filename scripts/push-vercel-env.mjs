/**
 * Push .env.local vars to Vercel (production, preview, development).
 * Usage: node scripts/push-vercel-env.mjs
 */
import { readFileSync, existsSync } from "fs";
import { spawnSync } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const envPath = path.join(root, ".env.local");

if (!existsSync(envPath)) {
  console.error("Missing .env.local");
  process.exit(1);
}

const vars = {};
for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const eq = trimmed.indexOf("=");
  if (eq === -1) continue;
  vars[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
}

// Production site URL for OpenRouter referrer
vars.OPENROUTER_SITE_URL = "https://tonari-three.vercel.app";

const targets = ["production", "preview", "development"];
let ok = 0;
let fail = 0;

for (const [name, value] of Object.entries(vars)) {
  for (const target of targets) {
    const result = spawnSync(
      "npx",
      ["vercel@latest", "env", "add", name, target, "--force"],
      {
        cwd: root,
        input: value,
        encoding: "utf8",
        shell: true,
        stdio: ["pipe", "pipe", "pipe"],
      },
    );
    if (result.status === 0) {
      ok++;
      console.log(`✓ ${name} → ${target}`);
    } else {
      fail++;
      console.error(`✗ ${name} → ${target}: ${result.stderr?.trim() || result.stdout?.trim()}`);
    }
  }
}

console.log(`\nDone: ${ok} set, ${fail} failed`);
process.exit(fail > 0 ? 1 : 0);
