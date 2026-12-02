// render.js — draws the game into the DOM. One render() call redraws the
// whole screen from state, so what the player sees is always what the state
// says: the target word, the masked hostage, the chain, the clock and the
// feedback line. No game logic lives here.

import { SCREEN_OVER, SCREEN_PLAY, SCREEN_ROUND, SCREEN_TITLE, grade, hostageDisplay } from './state.js';
import { ROUNDS_PER_GAME } from './words.js';

export function buildShell(root) {
  root.innerHTML = `
    <header class="topbar">
      <div class="brand">🔤 RHYME RANSOM</div>
      <div class="topstats"><span id="stat-round"></span><span id="stat-score"></span><span id="stat-best"></span></div>
    </header>
    <main id="screen"></main>
    <footer class="foot">A word game with a hostage situation · no network, no install · type rhymes, free letters</footer>
    <p id="status" role="status" aria-live="polite"></p>`;
  return root.querySelector('#screen');
}

function esc(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function render(game, screen) {  const top = document.querySelector('.topbar');
  top.querySelector('#stat-round').textContent = game.screen === SCREEN_TITLE ? '' : `ROUND ${game.roundIndex + 1}/${ROUNDS_PER_GAME}`;
  top.querySelector('#stat-score').textContent = `SCORE ${game.score}`;
  top.querySelector('#stat-best').textContent = `BEST ${game.best}`;
  if (game.screen === SCREEN_TITLE) renderTitle(game, screen);
  else if (game.screen === SCREEN_PLAY) renderPlay(game, screen);
  else if (game.screen === SCREEN_ROUND) renderRoundEnd(game, screen);
  else renderOver(game, screen);
  const status = document.querySelector('#status');
  if (status) status.textContent = game.message;
}

// Update only the clock in place, once a second: a full re-render here would
// rebuild the rhyme input every second and eat what the player is typing.
export function updateTimer(game) {
  const r = game.round;
  if (!r) return;
  const bar = document.querySelector('.timer-bar');
  const num = document.querySelector('.timer-num');
  if (!bar || !num) return;
  const pct = Math.max(0, Math.round((r.timeLeft / 60) * 100));
  const low = r.timeLeft <= 10;
  bar.classList.toggle('low', low);
  bar.setAttribute('aria-valuenow', String(Math.ceil(r.timeLeft)));
  bar.querySelector('div').style.width = `${pct}%`;
  num.classList.toggle('low', low);
  num.textContent = `${Math.ceil(r.timeLeft)}s`;
}

function renderTitle(game, screen) {
  screen.innerHTML = `
    <section class="card title-card">
      <div class="ransom-note">THE PUNCHLINE HAS BEEN KIDNAPPED!</div>
      <h1>RHYME<br>RANSOM</h1>
      <p class="premise">A kidnapper holds the punchline word hostage and will only
      release it for <strong>rhymes</strong>. Type words that rhyme with the target
      word — every rhyme frees one letter of the hostage.</p>
      <div class="howto">
        <h2>HOW TO PLAY</h2>
        <ol>
          <li><strong>Rhyme the target.</strong> LIGHT? Try NIGHT, RIGHT, BRIGHT… any word that ends in <em>-IGHT</em> counts.</li>
          <li><strong>Free letters.</strong> Each good rhyme frees one letter of the hidden hostage word.</li>
          <li><strong>Chain rhymes</strong> in a row to multiply points: +10, +20, +30… up to ×5. A wrong word snaps the chain.</li>
          <li><strong>Guess the hostage</strong> once all its letters are free: +30 bonus. 60 seconds per round, 3 rounds.</li>
        </ol>
        <p class="controls"><strong>CONTROLS:</strong> type a rhyme + <kbd>Enter</kbd> to send it · <kbd>H</kbd> for a hint (−5) ·
        <kbd>Enter</kbd> to start · mouse works too — click the buttons.</p>
        <p class="twist"><strong>THE TWIST:</strong> the ransom is paid in rhymes, not money — and the clock is the kidnapper.</p>
      </div>
      <button id="btn-start" class="big-btn">▶ &nbsp;START THE RESCUE</button>
      <p class="best-line">${game.best > 0 ? `Your best rescue so far: <strong>${game.best}</strong> points.` : 'No rescue yet. The hostage is waiting.'}</p>
    </section>`;
  screen.querySelector('#btn-start').addEventListener('click', () => game.onStart());
}

function renderPlay(game, screen) {
  const r = game.round;
  const pct = Math.max(0, Math.round((r.timeLeft / 60) * 100));
  const low = r.timeLeft <= 10;
  const hostageFree = r.revealed.every(Boolean);
  const chips = r.used.map((w) => `<span class="chip">${esc(w.toUpperCase())}</span>`).join('') || '<span class="chip empty">no rhymes yet — type one!</span>';
  screen.innerHTML = `
    <section class="card play-card">
      <div class="timer-row">
        <div class="timer-bar ${low ? 'low' : ''}" role="progressbar" aria-valuenow="${Math.ceil(r.timeLeft)}" aria-valuemin="0" aria-valuemax="60"><div style="width:${pct}%"></div></div>
        <div class="timer-num ${low ? 'low' : ''}">${Math.ceil(r.timeLeft)}s</div>
      </div>
      <div class="target-box">
        <div class="target-label">RHYME WITH</div>
        <div class="target-word">${esc(r.target.word)}</div>
        <div class="target-hint">any word ending in <strong>-${esc(r.target.tail.toUpperCase())}</strong> rhymes</div>
      </div>
      <div class="hostage-box">
        <div class="hostage-label">🚨 HOSTAGE WORD — free its letters with rhymes</div>
        <div class="hostage-word">${esc(hostageDisplay(r))}</div>
        <div class="hostage-count">${r.revealed.filter(Boolean).length} / ${r.revealed.length} letters free</div>
      </div>
      <form id="rhyme-form" autocomplete="off">
        <input id="rhyme-input" type="text" placeholder="Type a rhyme for ${esc(r.target.word)}…" maxlength="24" ${hostageFree ? 'disabled' : ''}>
        <button type="submit" class="send-btn" ${hostageFree ? 'disabled' : ''}>SEND RHYME ⏎</button>
        <button type="button" id="btn-hint" class="hint-btn" title="Reveal a rhyme (−5 points)">HINT −5 (H)</button>
      </form>
      <form id="hostage-form" class="${hostageFree ? 'hostage-ready' : 'hostage-locked'}" autocomplete="off">
        <label>${hostageFree ? '🔓 All letters free — name the hostage!' : '🔒 The hostage guess unlocks when every letter is free.'}</label>
        <input id="hostage-input" type="text" placeholder="Type the hostage phrase…" maxlength="32" ${hostageFree ? '' : 'disabled'}>
        <button type="submit" class="guess-btn" ${hostageFree ? '' : 'disabled'}>FREE THE HOSTAGE (+30)</button>
      </form>
      <p id="feedback" class="feedback ${game.messageKind}">${esc(game.message)}</p>
      <div class="used-row"><span class="used-label">YOUR RHYMES:</span> ${chips}</div>
      <div class="chain-row">CHAIN <strong>×${Math.min(r.chain, 5)}</strong> · ROUND SCORE <strong>${r.roundScore}</strong> · BEST CHAIN <strong>×${Math.min(r.bestChain, 5)}</strong></div>
    </section>`;
  const form = screen.querySelector('#rhyme-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    game.onRhyme(screen.querySelector('#rhyme-input').value);
  });
  screen.querySelector('#btn-hint').addEventListener('click', () => game.onHint());
  screen.querySelector('#hostage-form').addEventListener('submit', (e) => {
    e.preventDefault();
    game.onHostageGuess(screen.querySelector('#hostage-input').value);
  });
  const input = screen.querySelector('#rhyme-input');
  if (input && !input.disabled) input.focus();
}

function renderRoundEnd(game, screen) {
  const r = game.round;
  const last = game.roundIndex + 1 >= ROUNDS_PER_GAME;
  screen.innerHTML = `
    <section class="card end-card">
      <div class="ransom-note">${r.hostageWon ? '🎉 HOSTAGE FREED!' : '⏰ TIME UP!'}</div>
      <h2>ROUND ${game.roundIndex + 1} OVER</h2>
      <p class="big-line">The hostage was <strong>${esc(r.hostage)}</strong></p>
      <div class="score-grid">
        <div><span>ROUND SCORE</span><strong>${r.roundScore}</strong></div>
        <div><span>RHYMES FOUND</span><strong>${r.used.length}</strong></div>
        <div><span>BEST CHAIN</span><strong>×${Math.min(r.bestChain, 5)}</strong></div>
        <div><span>TOTAL SCORE</span><strong>${game.score}</strong></div>
      </div>
      <p class="rhymes-line">${r.used.length ? 'Your rhymes: ' + r.used.map((w) => esc(w.toUpperCase())).join(', ') : 'No rhymes this round — the kidnapper laughs.'}</p>
      <button id="btn-next" class="big-btn">${last ? 'SEE THE FINAL SCORE ▶' : 'NEXT ROUND ▶'}</button>
    </section>`;
  screen.querySelector('#btn-next').addEventListener('click', () => game.onNext());
}

function renderOver(game, screen) {
  screen.innerHTML = `
    <section class="card end-card">
      <div class="ransom-note">CASE CLOSED</div>
      <h2>GAME OVER</h2>
      <p class="big-line">Final score: <strong>${game.score}</strong></p>
      <p class="grade">Your rank: <strong>${grade(game.score)}</strong></p>
      <div class="score-grid">
        <div><span>RHYMES FOUND</span><strong>${game.rhymesFound}</strong></div>
        <div><span>HOSTAGES FREED</span><strong>${game.roundsWon} / ${ROUNDS_PER_GAME}</strong></div>
        <div><span>BEST SCORE</span><strong>${game.best}</strong></div>
      </div>
      <p class="premise">The ransom was paid in rhymes. Play again — new target words, new hostages, same kidnapper.</p>
      <button id="btn-again" class="big-btn">↻ &nbsp;PLAY AGAIN</button>
    </section>`;
  screen.querySelector('#btn-again').addEventListener('click', () => game.onRestart());
}
