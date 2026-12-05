// render.js — everything Chainsmith draws. It reads game state from chain.js
// and paints the three screens; it never changes the rules itself.

import { MAX_CRACKS, linkLetter, minLengthFor, multiplierFor, rankTitle } from "./chain.js";

const $ = (id) => document.getElementById(id);

export function showScreen(name) {
  for (const id of ["screen-start", "screen-play", "screen-end"]) {
    $(id).classList.toggle("hidden", id !== `screen-${name}`);
  }
}

function tilesFor(word) {
  return word
    .split("")
    .map((letter, i) => {
      const last = i === word.length - 1 ? " link-letter" : "";
      return `<span class="tile${last}">${letter.toUpperCase()}</span>`;
    })
    .join("");
}

function chainChips(chain, sparkWords) {
  return chain
    .map((word, i) => {
      const spark = sparkWords.has(word) ? " spark-chip" : "";
      const fresh = i === chain.length - 1 && chain.length > 1 ? " fresh" : "";
      const arrow = i === 0 ? "" : '<span class="chain-arrow">→</span>';
      return `${arrow}<span class="link-chip${spark}${fresh}">${word}</span>`;
    })
    .join("");
}

export function renderPlay(game, sparkWords) {
  $("hud-score").textContent = String(game.score);
  $("hud-links").textContent = String(game.chain.length - 1);
  $("hud-mult").textContent = `×${multiplierFor(game.streak)}`;
  $("hud-cracks").innerHTML = Array.from({ length: MAX_CRACKS }, (_, i) =>
    `<span class="${i < MAX_CRACKS - game.cracks ? "crack-full" : "crack-lost"}">⛓</span>`,
  ).join("");
  $("spark-letter").textContent = game.spark.toUpperCase();
  const current = game.chain[game.chain.length - 1];
  $("current-word").innerHTML = tilesFor(current);
  $("next-letter").textContent = linkLetter(game).toUpperCase();
  const min = minLengthFor(game.chain.length - 1);
  $("min-note").textContent = `· at least ${min} letters`;
  $("chain").innerHTML = chainChips(game.chain, sparkWords);
  $("btn-hint").textContent = `Hint (−25) · ${game.hintsLeft} left`;
  $("btn-hint").disabled = game.hintsLeft <= 0;
}

export function renderFeedback(game) {
  const box = $("feedback");
  if (!game.lastEvent) {
    box.textContent = "";
    box.className = "";
    return;
  }
  box.textContent = game.lastEvent.text;
  box.className =
    game.lastEvent.kind === "crack" ? "bad" : game.lastEvent.kind === "spark" ? "spark" : "good";
}

export function renderTimer(fraction) {
  const bar = $("timer-bar");
  bar.style.width = `${Math.max(0, Math.min(1, fraction)) * 100}%`;
  bar.classList.toggle("low", fraction < 0.25);
}

export function renderEnd(game, sparkWords, best) {
  $("end-rank").textContent = `Rank earned: ${rankTitle(game)}`;
  $("stat-score").textContent = String(game.score);
  $("stat-links").textContent = String(game.chain.length - 1);
  const longest = game.chain.reduce((a, b) => (b.length > a.length ? b : a), game.chain[0]);
  $("stat-longest").textContent = longest;
  $("stat-streak").textContent = String(game.bestStreak);
  $("end-chain").innerHTML = chainChips(game.chain, sparkWords);
  $("end-best").textContent =
    best && best.score > game.score
      ? `Your best forge so far: ${best.score} points, ${best.links} links.`
      : "A new best forge. The smithy remembers it.";
}
