// input.js — keyboard and mouse input. The whole game is playable from the
// keyboard alone: Enter starts and advances, H asks for a hint, typing goes
// straight into the rhyme box. Clicks on the on-screen buttons do the same.
//
// The listener takes a provider for the current game object, not one
// snapshot of it: starting a round replaces the game object, and the keys
// must always talk to the live one, never a stale copy.

export function bindInput(getGame) {
  document.addEventListener('keydown', (event) => {
    const game = getGame();
    if (event.key === 'Enter' && game.screen === 'title') {
      game.onStart();
      return;
    }
    if (event.key === 'Enter' && (game.screen === 'round' || game.screen === 'over')) {
      game.onNext();
      return;
    }
    if ((event.key === 'h' || event.key === 'H') && game.screen === 'play') {
      const target = event.target;
      if (target && target.tagName === 'INPUT') return; // typing a rhyme that contains H
      game.onHint();
    }
  });
}
