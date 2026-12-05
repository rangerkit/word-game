// Chainsmith's hand-in program (Node 22, standard library only).
// The game itself is the static site in game/; this program copies game/ and
// screenshots/ into the output directory and writes dossier.json there with
// the vendored make.fun dossier library, exactly as the grader will re-run
// it. Locally, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, type DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's caps for a game dossier: the judge's source text is capped at
// 160 KiB, screenshots at 4 files of 256 KiB, game/ at 993 entries / 48 MiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
  console.log("Chainsmith handed in: game/, screenshots/ and dossier.json are in", out);
} catch (err) {
  // buildDossier refuses an entry the gate would refuse; surface its words.
  console.error("Chainsmith hand-in refused:", err instanceof Error ? err.message : err);
  process.exitCode = 1;
}
