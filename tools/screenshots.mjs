// screenshots.mjs — takes Chainsmith's screenshots for the entry.
// Serves game/ locally, opens each scene from shots.json in the headless
// browser at 1280x800 and writes real JPEG renders into screenshots/.
//   node tools/screenshots.mjs

import { spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { launchBrowser } from "./cdp.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const shots = JSON.parse(readFileSync(join(root, "shots.json"), "utf8"));

const server = spawn("node", [join(root, "serve.ts"), "--port", "8123"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 800));

const { proc, page } = await launchBrowser(9333);
try {
  for (const shot of shots) {
    await page.navigate(`http://127.0.0.1:8123/${shot.query}`);
    await page.evaluate("new Promise(r => setTimeout(r, 500))");
    const jpeg = await page.screenshotJpeg(78);
    const path = join(root, "screenshots", shot.name);
    writeFileSync(path, jpeg);
    console.log(`${shot.name}: ${jpeg.length} bytes`);
    if (jpeg.length > 262144) throw new Error(`${shot.name} is over the 256 KiB cap`);
  }
} finally {
  proc.kill();
  server.kill();
}
console.log("screenshots done");
