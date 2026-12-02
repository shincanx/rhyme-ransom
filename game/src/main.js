// main.js — wires the game together: state, rendering, input and the clock.
//
// The game re-renders on every change (a rhyme, a hint, a tick of the clock),
// so the screen always shows the state's own words. The clock ticks once a
// second through tick(); the round ends the moment it hits zero.

import { newGame, startRound, submitRhyme, submitHostageGuess, useHint, nextRound, tick, SCREEN_TITLE, SCREEN_OVER } from './state.js';
import { buildShell, render, updateTimer } from './render.js';
import { bindInput } from './input.js';
import { seedFromUrl } from './random.js';
import { applyShot, shotFromUrl } from './shots.js';

const screen = buildShell(document.querySelector('#app'));
let game = newGame(seedFromUrl(window.location.search));
const shot = shotFromUrl(window.location.search);

// The buttons and keys call back into this one object, so render.js never
// touches state directly.
game.onStart = () => {
  game = freshGame(game.seed);
  startRound(game);
  draw();
};
game.onRhyme = (word) => {
  submitRhyme(game, word);
  draw();
};
game.onHostageGuess = (guess) => {
  submitHostageGuess(game, guess);
  draw();
};
game.onHint = () => {
  useHint(game);
  draw();
};
game.onNext = () => {
  if (game.screen === SCREEN_OVER) {
    game = freshGame(game.seed);
    draw();
    return;
  }
  nextRound(game);
  draw();
};
game.onRestart = () => {
  game = freshGame(Date.now() % 2147483647);
  draw();
};

function freshGame(seed) {
  const g = newGame(seed);
  g.onStart = game.onStart;
  g.onRhyme = game.onRhyme;
  g.onHostageGuess = game.onHostageGuess;
  g.onHint = game.onHint;
  g.onNext = game.onNext;
  g.onRestart = game.onRestart;
  return g;
}

function draw() {
  render(game, screen);
}

bindInput(() => game);

// A screenshot URL (?shot=...) renders one fixed state and never ticks.
if (shot) {
  applyShot(game, shot);
  draw();
} else {
  draw();
  setInterval(() => {
    if (game.screen === 'play') {
      tick(game, 1);
      // The clock updates in place so the rhyme input keeps its text and
      // focus; a full draw happens only when the round ends (screen changes).
      if (game.screen === 'play') updateTimer(game);
      else draw();
    }
  }, 1000);
}
