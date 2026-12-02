// state.js — the whole game state and its rules, no DOM in here.
//
// A game is 3 rounds. Each round: one target word to rhyme with, one hostage
// phrase with its letters masked, and 60 seconds. A valid rhyme frees one
// hostage letter, grows the chain and scores 10 points times the chain
// (capped at x5). A wrong word snaps the chain. When every hostage letter is
// free, the player gets one guess at the whole hostage phrase for a +30
// bonus; when the clock runs out, the round ends and the hostage is shown.

import { HOSTAGES, HOSTAGE_BONUS, HINT_COST, ROUNDS_PER_GAME, ROUND_SECONDS, TARGETS } from './words.js';
import { mulberry32, shuffle } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ROUND = 'round';
export const SCREEN_OVER = 'over';

export function cleanWord(raw) {
  return raw.toLowerCase().replace(/[^a-z]/g, '');
}

export function isRhyme(target, word) {
  const clean = cleanWord(word);
  if (clean.length < 3) return false;
  if (clean === target.word.toLowerCase()) return false;
  if (target.rhymes.includes(clean)) return true;
  // The tail rule: any other word ending in the same letters rhymes too.
  return clean.endsWith(target.tail);
}

export function newGame(seed) {
  const rand = mulberry32(seed);
  const targets = shuffle(TARGETS, rand).slice(0, ROUNDS_PER_GAME);
  const hostages = shuffle(HOSTAGES, rand).slice(0, ROUNDS_PER_GAME);
  return {
    seed,
    screen: SCREEN_TITLE,
    roundIndex: 0,
    targets,
    hostages,
    round: null,
    score: 0,
    best: loadBest(),
    rhymesFound: 0,
    roundsWon: 0,
    message: '',
    messageKind: '',
  };
}

export function startRound(game) {
  const target = game.targets[game.roundIndex];
  const hostage = game.hostages[game.roundIndex];
  const letters = hostage.replace(/ /g, '').split('');
  game.round = {
    target,
    hostage,
    revealed: new Array(letters.length).fill(false),
    used: [],
    chain: 0,
    bestChain: 0,
    timeLeft: ROUND_SECONDS,
    roundScore: 0,
    hostageGuessed: false,
    hostageWon: false,
    hintsUsed: 0,
    over: false,
  };
  game.screen = SCREEN_PLAY;
  game.message = `Round ${game.roundIndex + 1}: rhyme with ${target.word}!`;
  game.messageKind = 'info';
}

function lettersLeft(round) {
  return round.revealed.filter((r) => !r).length;
}

export function submitRhyme(game, rawWord) {
  const round = game.round;
  if (!round || round.over || game.screen !== SCREEN_PLAY) return;
  const word = cleanWord(rawWord);
  if (!word) return;
  if (round.used.includes(word)) {
    round.chain = 0;
    game.message = `${word.toUpperCase()} was already used — chain snapped!`;
    game.messageKind = 'bad';
    return;
  }
  if (!isRhyme(round.target, word)) {
    round.chain = 0;
    game.message = `${word.toUpperCase()} does not rhyme with ${round.target.word}. Chain snapped!`;
    game.messageKind = 'bad';
    return;
  }
  round.used.push(word);
  round.chain += 1;
  round.bestChain = Math.max(round.bestChain, round.chain);
  const points = 10 * Math.min(round.chain, 5);
  round.roundScore += points;
  game.score += points;
  game.rhymesFound += 1;
  // Free the leftmost still-hidden hostage letter.
  const next = round.revealed.indexOf(false);
  if (next !== -1) round.revealed[next] = true;
  const freed = lettersLeft(round) === 0;
  game.message = freed
    ? `${word.toUpperCase()}! +${points} — the hostage is fully revealed! Type the hostage phrase for +${HOSTAGE_BONUS}!`
    : `${word.toUpperCase()}! +${points} (chain x${Math.min(round.chain, 5)}) — a hostage letter is free!`;
  game.messageKind = 'good';
}

export function submitHostageGuess(game, rawGuess) {
  const round = game.round;
  if (!round || round.over || game.screen !== SCREEN_PLAY) return;
  const guess = rawGuess.toUpperCase().replace(/[^A-Z ]/g, '').replace(/\s+/g, ' ').trim();
  if (!guess) return;
  round.hostageGuessed = true;
  if (guess === round.hostage) {
    round.hostageWon = true;
    round.roundScore += HOSTAGE_BONUS;
    game.score += HOSTAGE_BONUS;
    game.roundsWon += 1;
    game.message = `HOSTAGE FREED! "${round.hostage}" — +${HOSTAGE_BONUS} bonus!`;
    game.messageKind = 'good';
  } else {
    game.message = `"${guess}" is not the hostage. The hostage stays locked!`;
    game.messageKind = 'bad';
  }
  endRound(game);
}

export function useHint(game) {
  const round = game.round;
  if (!round || round.over || game.screen !== SCREEN_PLAY) return;
  const spare = round.target.rhymes.find((r) => !round.used.includes(r) && r !== round.target.word.toLowerCase());
  if (!spare) {
    game.message = 'No more hints for this word!';
    game.messageKind = 'bad';
    return;
  }
  game.score = Math.max(0, game.score - HINT_COST);
  round.roundScore = Math.max(0, round.roundScore - HINT_COST);
  round.hintsUsed += 1;
  game.message = `Hint (-${HINT_COST}): try "${spare.toUpperCase()}" — type it in to free a letter!`;
  game.messageKind = 'info';
}

export function tick(game, seconds) {
  const round = game.round;
  if (!round || round.over || game.screen !== SCREEN_PLAY) return;
  round.timeLeft = Math.max(0, round.timeLeft - seconds);
  if (round.timeLeft <= 0) endRound(game);
}

export function endRound(game) {
  const round = game.round;
  if (!round || round.over) return;
  round.over = true;
  if (!round.hostageGuessed) {
    game.message = `Time! The hostage was "${round.hostage}".`;
    game.messageKind = 'info';
  }
  game.screen = SCREEN_ROUND;
}

export function nextRound(game) {
  game.roundIndex += 1;
  if (game.roundIndex >= ROUNDS_PER_GAME) {
    game.screen = SCREEN_OVER;
    if (game.score > game.best) {
      game.best = game.score;
      saveBest(game.best);
    }
  } else {
    startRound(game);
  }
}

export function hostageDisplay(round) {
  // Letters show once freed, spaces stay, hidden letters are dashes.
  let out = '';
  let li = 0;
  for (const ch of round.hostage) {
    if (ch === ' ') out += '  ';
    else out += (round.revealed[li] ? ch : '•') + ' ';
    if (ch !== ' ') li += 1;
  }
  return out.trim();
}

export function grade(score) {
  if (score >= 900) return 'RHYME ROYALTY';
  if (score >= 600) return 'RHYME MASTER';
  if (score >= 350) return 'RHYME RANGER';
  if (score >= 150) return 'RHYME ROOKIE';
  return 'RHYME HOSTAGE';
}

function loadBest() {
  try {
    return Number(window.localStorage.getItem('rhyme-ransom-best') || 0) || 0;
  } catch {
    return 0;
  }
}

function saveBest(best) {
  try {
    window.localStorage.setItem('rhyme-ransom-best', String(best));
  } catch {
    // No storage (private mode, file://): the best score just lives for this visit.
  }
}
