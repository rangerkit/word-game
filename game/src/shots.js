// shots.js — deterministic scenes for the maker's screenshots.
// The screenshotter opens index.html?shot=play&seed=7 (see shots.json) and
// this module plays a scripted, seeded game so the picture shows a real
// round in progress: real words, real score, real feedback, every time.

import { playWord, findHint } from "./chain.js";

// Plays `count` honest links by asking the hint picker for continuations.
function playHonestLinks(game, random, count, sparkWords) {
  for (let i = 0; i < count; i++) {
    const hint = findHint(game, random);
    if (!hint) break;
    const verdict = playWord(game, random, hint);
    if (verdict.ok && verdict.sparkHit) sparkWords.add(verdict.word);
  }
}

export function applyShotScene(scene, game, random, sparkWords) {
  if (scene === "play") {
    playHonestLinks(game, random, 6, sparkWords);
    game.lastEvent = {
      kind: "spark",
      text: "Spark hit! The chain is heating up: every third clean link raises the multiplier.",
    };
    return 0.62; // timer bar position for the picture
  }
  if (scene === "chain") {
    playHonestLinks(game, random, 11, sparkWords);
    game.lastEvent = {
      kind: "link",
      text: "Eleven links forged. The minimum word length has climbed to 5 letters.",
    };
    return 0.38;
  }
  if (scene === "end") {
    playHonestLinks(game, random, 9, sparkWords);
    // Three honest mistakes break the chain for the game-over picture.
    while (!game.over) playWord(game, random, "zzzz");
    game.lastEvent = { kind: "crack", text: "That word is not in the forge's word bank." };
    return 0;
  }
  return 1;
}
