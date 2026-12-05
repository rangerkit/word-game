// input.js — the player's hands: the guess form, the hint button and the
// start / play-again buttons. It forwards intent to main.js callbacks and
// keeps the text box focused and clean between turns.

export function attachInput({ onWord, onHint, onStart }) {
  const form = document.getElementById("guess-form");
  const input = document.getElementById("guess-input");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = input.value;
    input.value = "";
    input.focus();
    onWord(value);
  });

  document.getElementById("btn-hint").addEventListener("click", () => {
    input.focus();
    onHint();
  });
  document.getElementById("btn-start").addEventListener("click", onStart);
  document.getElementById("btn-again").addEventListener("click", onStart);

  return {
    focus() {
      input.focus();
    },
    setValue(value) {
      input.value = value;
    },
  };
}
