// main.js — Chainsmith's boot and game loop.
// Owns the clock (45 seconds a link), the screen flow, the best-forge record
// in localStorage, and the wiring between chain.js (rules), render.js
// (drawing) and input.js (the player's hands).

import { createGame, playWord, crackFromTimeout, findHint, LINK_SECONDS, HINT_COST } from "./chain.js";
import { createRandom } from "./random.js";
import { showScreen, renderPlay, renderFeedback, renderTimer, renderEnd } from "./render.js";
import { attachInput } from "./input.js";
import { unlockAudio, playLink, playSpark, playCrack } from "./audio.js";
import { applyShotScene } from "./shots.js";

const params = new URLSearchParams(location.search);
const shotScene = params.get("shot");
const seed = Number(params.get("seed") || (Date.now() % 2147483647));
const random = createRandom(seed);

let game = null;
let sparkWords = new Set();
let timeLeft = LINK_SECONDS;
let clock = null;

function loadBest() {
  try {
    return JSON.parse(localStorage.getItem("chainsmith-best") || "null");
  } catch {
    return null;
  }
}

function saveBest() {
  const links = game.chain.length - 1;
  const prev = loadBest();
  if (!prev || game.score > prev.score) {
    try {
      localStorage.setItem("chainsmith-best", JSON.stringify({ score: game.score, links }));
    } catch {
      /* private mode: the forge forgets, the game goes on */
    }
  }
}

function draw() {
  renderPlay(game, sparkWords);
  renderFeedback(game);
}

function stopClock() {
  if (clock) clearInterval(clock);
  clock = null;
}

function startClock() {
  stopClock();
  timeLeft = LINK_SECONDS;
  renderTimer(1);
  clock = setInterval(() => {
    timeLeft -= 0.1;
    renderTimer(timeLeft / LINK_SECONDS);
    if (timeLeft <= 0) {
      crackFromTimeout(game);
      playCrack();
      if (game.over) return endGame();
      timeLeft = LINK_SECONDS;
      draw();
    }
  }, 100);
}

function endGame() {
  stopClock();
  saveBest();
  renderEnd(game, sparkWords, loadBest());
  showScreen("end");
}

function startGame() {
  unlockAudio();
  game = createGame(random);
  sparkWords = new Set();
  showScreen("play");
  draw();
  if (!shotScene) startClock();
  controls.focus();
}

function submitWord(value) {
  if (!game || game.over) return;
  const verdict = playWord(game, random, value);
  if (verdict.ok) {
    if (verdict.sparkHit) {
      sparkWords.add(verdict.word);
      playSpark();
    } else {
      playLink();
    }
    timeLeft = LINK_SECONDS;
  } else {
    playCrack();
  }
  if (game.over) {
    draw();
    return endGame();
  }
  draw();
}

function useHint() {
  if (!game || game.over || game.hintsLeft <= 0) return;
  const hint = findHint(game, random);
  if (!hint) {
    game.lastEvent = { kind: "crack", text: "The forge knows no continuation from here." };
    return draw();
  }
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - HINT_COST);
  controls.setValue(hint);
  game.lastEvent = { kind: "link", text: `The forge whispers: ${hint.toUpperCase()} fits. Press Enter to forge it.` };
  draw();
}

const controls = attachInput({ onWord: submitWord, onHint: useHint, onStart: startGame });

// The best-forge line on the start screen.
const best = loadBest();
if (best) {
  document.getElementById("best-line").textContent =
    `Your best forge so far: ${best.score} points, ${best.links} links.`;
}

// Screenshot mode: build the requested scene instead of waiting for a player.
if (shotScene) {
  game = createGame(random);
  sparkWords = new Set();
  if (shotScene === "start") {
    showScreen("start");
  } else {
    showScreen("play");
    const fraction = applyShotScene(shotScene, game, random, sparkWords);
    if (game.over) {
      renderEnd(game, sparkWords, null);
      showScreen("end");
    } else {
      draw();
      renderTimer(fraction);
    }
  }
}

// A small handle the automated play-test drives (see tools/playtest.mjs):
// it reads the state and submits through the same path a player uses.
window.CHSMITH = {
  get game() {
    return game;
  },
  start: startGame,
  submit: submitWord,
};
