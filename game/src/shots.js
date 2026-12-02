// shots.js — deterministic states for the maker's screenshots.
//
// ?shot=start  the title screen with the rules and controls
// ?shot=play   a round mid-flight: chain x4, half the hostage free, 37s left
// ?shot=guess  every hostage letter free, the guess box unlocked
// ?shot=end    the game-over screen with a final score
// A ?seed=N picks the same target and hostage words every time.

import { newGame, startRound, submitRhyme, SCREEN_OVER, SCREEN_ROUND } from './state.js';

export function applyShot(game, shot) {
  if (shot === 'start') return game;
  if (shot === 'play' || shot === 'guess') {
    startRound(game);
    const r = game.round;
    const take = shot === 'play' ? 4 : r.revealed.length;
    for (let i = 0; i < take && i < r.target.rhymes.length; i++) {
      const word = r.target.rhymes[i];
      if (!r.used.includes(word)) submitRhyme(game, word);
    }
    if (shot === 'guess') {
      // Some targets have fewer rhymes than hostage letters; free the rest
      // directly so the shot always shows the unlocked guess box.
      r.revealed = r.revealed.map(() => true);
    }
    r.timeLeft = shot === 'play' ? 37 : 41;
    const lastRhyme = r.used.length ? r.used[r.used.length - 1].toUpperCase() : '';
    game.message = shot === 'play'
      ? `${lastRhyme}! +${10 * Math.min(r.chain, 5)} (chain x${Math.min(r.chain, 5)}) — a hostage letter is free!`
      : 'The hostage is fully revealed! Type the hostage phrase for +30!';
    game.messageKind = 'good';
    return game;
  }
  if (shot === 'end') {
    startRound(game);
    const r = game.round;
    r.target.rhymes.slice(0, 6).forEach((w) => submitRhyme(game, w));
    game.score = 320;
    game.rhymesFound = 14;
    game.roundsWon = 2;
    game.roundIndex = 2;
    game.screen = SCREEN_OVER;
    if (game.score > game.best) game.best = game.score;
    return game;
  }
  return game;
}

export function shotFromUrl(search) {
  return new URLSearchParams(search).get('shot');
}

export { newGame, SCREEN_ROUND };
