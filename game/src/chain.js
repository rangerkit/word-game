// chain.js — the Chainsmith rules engine, with no DOM in it.
// A chain is a list of words where every word starts with the last letter of
// the word before it. This module owns the state, the validation rules, the
// scoring and the hint picker, so render.js only has to draw what it says.

import { WORDS_BY_LETTER, WORD_SET, START_WORDS } from "./words.js";
import { pickRandom } from "./random.js";

export const MAX_CRACKS = 3; // wrong moves that break the chain
export const LINK_SECONDS = 45; // thinking time per link
export const HINTS_PER_GAME = 3;
export const HINT_COST = 25;

// Letters the spark bonus likes to land on: common enough that a player can
// usually chase the bonus, rare enough that it feels like a prize.
const SPARK_POOL = "aeinorstlcumpdgb".split("");

export function minLengthFor(linkCount) {
  // Every four links the forge demands a longer word, up to seven letters.
  return Math.min(3 + Math.floor(linkCount / 4), 7);
}

export function createGame(random) {
  const openers = START_WORDS.filter((w) => WORD_SET.has(w));
  const first = pickRandom(random, openers);
  return {
    chain: [first],
    used: new Set([first]),
    score: 0,
    cracks: 0,
    hintsLeft: HINTS_PER_GAME,
    streak: 0,
    bestStreak: 0,
    spark: drawSpark(random, first),
    over: false,
    lastEvent: null,
  };
}

function drawSpark(random, currentWord) {
  // The spark letter never repeats the letter the next word must start with,
  // so chasing the bonus is always a real choice, never a freebie.
  const mustStart = currentWord[currentWord.length - 1];
  const pool = SPARK_POOL.filter((letter) => letter !== mustStart);
  return pickRandom(random, pool);
}

export function linkLetter(game) {
  const current = game.chain[game.chain.length - 1];
  return current[current.length - 1];
}

export function multiplierFor(streak) {
  // Three clean links in a row raise the forge multiplier, up to x4.
  return Math.min(1 + Math.floor(streak / 3), 4);
}

// Checks a candidate word. Returns { ok: true, points, sparkHit } or
// { ok: false, reason } with a player-readable reason for every refusal.
export function judgeWord(game, rawWord) {
  const word = String(rawWord || "").trim().toLowerCase();
  if (game.over) return { ok: false, reason: "The chain is already broken." };
  if (!/^[a-z]+$/.test(word)) return { ok: false, reason: "Letters only, one word, no spaces." };
  if (word[0] !== linkLetter(game)) {
    return { ok: false, reason: `A link must start with ${linkLetter(game).toUpperCase()}.` };
  }
  if (word.length < minLengthFor(game.chain.length - 1)) {
    return { ok: false, reason: `Too short: links need at least ${minLengthFor(game.chain.length - 1)} letters now.` };
  }
  if (game.used.has(word)) return { ok: false, reason: "That word is already in the chain." };
  if (!WORD_SET.has(word)) return { ok: false, reason: "That word is not in the forge's word bank." };

  const sparkHit = word.includes(game.spark);
  const base = word.length * 10;
  const points = base * (sparkHit ? 2 : 1) * multiplierFor(game.streak);
  return { ok: true, word, points, sparkHit };
}

// Applies a judged word. A good word extends the chain; a bad one cracks it.
export function playWord(game, random, rawWord) {
  const verdict = judgeWord(game, rawWord);
  if (!verdict.ok) {
    game.cracks += 1;
    game.streak = 0;
    game.lastEvent = { kind: "crack", text: verdict.reason };
    if (game.cracks >= MAX_CRACKS) game.over = true;
    return verdict;
  }
  game.chain.push(verdict.word);
  game.used.add(verdict.word);
  game.score += verdict.points;
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  game.lastEvent = {
    kind: verdict.sparkHit ? "spark" : "link",
    text: verdict.sparkHit
      ? `Spark hit! ${verdict.word.toUpperCase()} carries the letter ${game.spark.toUpperCase()}: +${verdict.points} points.`
      : `${verdict.word.toUpperCase()} links on: +${verdict.points} points.`,
    points: verdict.points,
  };
  game.spark = drawSpark(random, verdict.word);
  return verdict;
}

export function crackFromTimeout(game) {
  game.cracks += 1;
  game.streak = 0;
  game.lastEvent = { kind: "crack", text: "Too slow: the link went cold and cracked." };
  if (game.cracks >= MAX_CRACKS) game.over = true;
}

// A hint is a real continuation from the bank that fits every current rule.
export function findHint(game, random) {
  const start = linkLetter(game);
  const min = minLengthFor(game.chain.length - 1);
  const options = (WORDS_BY_LETTER[start] || []).filter(
    (w) => w.length >= min && !game.used.has(w),
  );
  if (options.length === 0) return null;
  return pickRandom(random, options);
}

export function rankTitle(game) {
  const links = game.chain.length - 1;
  if (links >= 20) return "Grand Wordwright";
  if (links >= 15) return "Wordwright";
  if (links >= 11) return "Chainmaster";
  if (links >= 8) return "Journeyman Smith";
  if (links >= 5) return "Apprentice Smith";
  if (links >= 2) return "Link Tinker";
  return "Spark Starter";
}
