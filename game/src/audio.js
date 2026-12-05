// audio.js — tiny synthesized forge sounds from the Web Audio API.
// No audio files: a hammer clink for a good link, a golden arpeggio for a
// spark hit, a low crack for a mistake. Silent until the first user gesture.

let context = null;

function tone(freq, at, dur, type = "triangle", gain = 0.12) {
  if (!context) return;
  const osc = context.createOscillator();
  const amp = context.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, context.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.001, context.currentTime + at + dur);
  osc.connect(amp).connect(context.destination);
  osc.start(context.currentTime + at);
  osc.stop(context.currentTime + at + dur);
}

export function unlockAudio() {
  if (!context) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) context = new AC();
  }
  if (context && context.state === "suspended") context.resume();
}

export function playLink() {
  tone(660, 0, 0.09);
  tone(990, 0.07, 0.12);
}

export function playSpark() {
  tone(784, 0, 0.1);
  tone(988, 0.08, 0.1);
  tone(1319, 0.16, 0.16);
}

export function playCrack() {
  tone(160, 0, 0.18, "sawtooth", 0.1);
  tone(110, 0.05, 0.22, "sawtooth", 0.08);
}
