// playtest.mjs — an automated player for Chainsmith.
// It drives the real page in the headless browser: clicks Start, reads the
// chain state, types genuine continuations from the game's own word bank
// through the real input box, and plays until it has forged a long chain.
// Then it breaks the chain on purpose with three bad words and checks the
// game-over screen tells the whole story. Exits 1 on any failure.
//   node tools/playtest.mjs

import { spawn } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { launchBrowser } from "./cdp.mjs";
import { WORDS_BY_LETTER } from "../game/src/words.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const server = spawn("node", [join(root, "serve.ts"), "--port", "8124"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 800));

const { proc, page } = await launchBrowser(9334);
const failures = [];
const check = (label, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}`);
  if (!ok) failures.push(label);
};

try {
  await page.navigate("http://127.0.0.1:8124/");
  check("game boots with a start screen", await page.evaluate(`!document.getElementById('screen-start').classList.contains('hidden')`));
  check("how-to-play panel is on the start screen", await page.evaluate(`document.querySelector('.howto').textContent.includes('Chase the Spark')`));

  await page.click("#btn-start");
  await page.evaluate("new Promise(r => setTimeout(r, 200))");
  check("play screen shows after Start", await page.evaluate(`!document.getElementById('screen-play').classList.contains('hidden')`));

  // Forge twelve honest links through the real input box.
  for (let move = 0; move < 12; move++) {
    const state = await page.evaluate(`(() => {
      const g = window.CHSMITH.game;
      return { last: g.chain[g.chain.length - 1], used: [...g.used], links: g.chain.length - 1, over: g.over };
    })()`);
    if (state.over) break;
    const letter = state.last[state.last.length - 1];
    const min = Math.min(3 + Math.floor(state.links / 4), 7);
    const word = (WORDS_BY_LETTER[letter] || []).find((w) => w.length >= min && !state.used.includes(w));
    if (!word) throw new Error(`play-test found no continuation from ${state.last}`);
    await page.click("#guess-input");
    await page.typeText(word);
    await page.pressEnter();
    await page.evaluate("new Promise(r => setTimeout(r, 120))");
  }
  const mid = await page.evaluate(`(() => {
    const g = window.CHSMITH.game;
    return { links: g.chain.length - 1, score: g.score, cracks: g.cracks, over: g.over,
             hudLinks: document.getElementById('hud-links').textContent };
  })()`);
  check(`forged a full chain of links (got ${mid.links})`, mid.links >= 12);
  check(`score accumulated (got ${mid.score})`, mid.score > 0);
  check("no cracks from honest words", mid.cracks === 0 && !mid.over);
  check("HUD shows the same link count", mid.hudLinks === String(mid.links));

  // Break the chain with three bad words and confirm the end screen.
  for (let i = 0; i < 3; i++) {
    await page.click("#guess-input");
    await page.typeText("zzzz");
    await page.pressEnter();
    await page.evaluate("new Promise(r => setTimeout(r, 120))");
  }
  const end = await page.evaluate(`(() => ({
    over: window.CHSMITH.game.over,
    endShown: !document.getElementById('screen-end').classList.contains('hidden'),
    rank: document.getElementById('end-rank').textContent,
    recap: document.querySelectorAll('#end-chain .link-chip').length,
    links: window.CHSMITH.game.chain.length - 1,
  }))()`);
  check("three bad words break the chain", end.over === true);
  check("game-over screen shows", end.endShown === true);
  check(`end screen recaps the whole chain (${end.recap} chips)`, end.recap === end.links + 1);
  check(`a rank title is awarded (${end.rank})`, end.rank.includes("Rank earned:"));
} finally {
  proc.kill();
  server.kill();
}

if (failures.length) {
  console.error(`play-test FAILED: ${failures.length} check(s)`);
  process.exit(1);
}
console.log("play-test PASSED: a full game was played start to finish");
