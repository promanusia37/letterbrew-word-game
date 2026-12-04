// render.js — draws Letterbrew into the page (DOM only, no game rules).
//
// Three screens: a title screen that teaches the game (rules, controls and
// the twist, so a screenshot of it says how to play), the play screen with
// the cauldron, the guess grid and the keyboard, and the end screen with
// the score and rank. `render` redraws everything from the game state.

import { MAX_GUESSES, rankFor } from './words.js';
import { POINTS } from './config.js';
import { SCREENS, rackLetters } from './game.js';

const $ = (sel) => document.querySelector(sel);

export function render(game, ui) {
  const app = $('#app');
  if (game.screen === SCREENS.TITLE) app.innerHTML = titleHtml(game);
  else if (game.screen === SCREENS.PLAY) app.innerHTML = playHtml(game, ui);
  else app.innerHTML = endHtml(game);
  wireButtons(game, ui);
  if (game.screen === SCREENS.PLAY) {
    const input = $('#guess-input');
    if (input) input.focus();
  }
}

// ---- title screen: the rules, the controls, the twist -------------------

function titleHtml(game) {
  return `
  <main class="screen title">
    <p class="eyebrow">AN ANAGRAM ALCHEMY GAME</p>
    <h1 class="logo">LETTER<span>BREW</span></h1>
    <p class="tagline">Two words go into the cauldron.<br>One hidden word comes out.</p>

    <section class="howto" aria-label="How to play">
      <h2>How to play</h2>
      <ol>
        <li><b>The twist:</b> you already know <b>every letter</b>. Two ingredient
          words hold exactly the letters of one hidden potion word — the puzzle
          is their <b>order</b>.</li>
        <li>Type a guess using <b>only the cauldron letters</b>, each once.
          Press <kbd>Enter</kbd> to brew it.</li>
        <li>Each letter is judged:
          <span class="chip correct">green</span> right letter, right spot &middot;
          <span class="chip present">amber</span> in the word, wrong spot &middot;
          <span class="chip absent">grey</span> not in the word.</li>
        <li>You get <b>${MAX_GUESSES} guesses</b> per round and <b>8 rounds</b>, from
          4 letters up to 7. Fewer guesses and a longer win streak mean more
          points. Stuck? A <b>hint</b> reveals one letter for ${POINTS.hintCost} points.</li>
      </ol>
      <p class="controls"><b>Controls:</b> type with your keyboard, or tap the
        on-screen keys. <kbd>Backspace</kbd> deletes, <kbd>Enter</kbd> brews,
        <kbd>H</kbd> hints, <kbd>Esc</kbd> gives up the round.</p>
    </section>

    <button id="start-btn" class="big-btn">Start brewing</button>
    <p class="best">Best score yet: <b>${game.bestScore}</b></p>
  </main>`;
}

// ---- play screen ----------------------------------------------------------

function playHtml(game, ui) {
  const round = game.round;
  const n = round.target.length;
  const rows = [];
  for (let r = 0; r < MAX_GUESSES; r++) {
    const guess = round.guesses[r];
    let cells = '';
    for (let c = 0; c < n; c++) {
      let letter = '';
      let cls = 'cell';
      if (guess) {
        letter = guess.word[c];
        cls += ' ' + guess.marks[c];
      } else if (r === round.guesses.length && !round.solved && !round.failed) {
        letter = ui.typed[c] || '';
        if (round.revealed.has(c)) {
          letter = round.target[c];
          cls += ' hinted';
        }
        if (c === ui.typed.length) cls += ' cursor';
      } else if (round.revealed.has(c) && (round.solved || round.failed)) {
        letter = round.target[c];
        cls += ' hinted';
      }
      cells += `<span class="${cls}">${letter}</span>`;
    }
    rows.push(`<div class="row" role="row">${cells}</div>`);
  }

  const rack = rackLetters(round, ui.typed).map((ch) => `<span class="rack-letter">${ch}</span>`).join('');
  const status = round.solved
    ? `<p class="status good">Brewed it! <b>${round.target}</b> &middot; +${ui.lastPoints} points</p>`
    : round.failed
      ? `<p class="status bad">The potion fizzled out. The word was <b>${round.target}</b>.</p>`
      : `<p class="status">${ui.message || 'Arrange the letters. What word hides in the cauldron?'}</p>`;

  const hintLabel = round.hintsUsed >= POINTS.maxHintsPerRound
    ? 'No hints left'
    : `Hint (${POINTS.hintCost} pts, ${POINTS.maxHintsPerRound - round.hintsUsed} left)`;

  return `
  <main class="screen play">
    <header class="hud">
      <span>Round <b>${game.roundIndex + 1}/8</b></span>
      <span>Score <b>${game.score}</b></span>
      <span>Streak <b>${game.streak}</b></span>
    </header>

    <section class="cauldron" aria-label="Ingredients">
      <p class="cauldron-label">INTO THE CAULDRON</p>
      <p class="ingredients"><span class="ingredient">${round.ingredientA}</span>
        <span class="plus">+</span>
        <span class="ingredient">${round.ingredientB}</span></p>
      <p class="cauldron-note">These ${n} letters, in some order, spell the potion word.</p>
      <p class="rack" aria-label="Letters left">${rack}</p>
    </section>

    <section class="grid" aria-label="Guesses">${rows.join('')}</section>
    ${status}

    <div class="actions">
      <button id="hint-btn" class="btn" ${round.solved || round.failed || round.hintsUsed >= POINTS.maxHintsPerRound ? 'disabled' : ''}>${hintLabel}</button>
      ${round.solved || round.failed
        ? `<button id="next-btn" class="btn primary">${game.roundIndex + 1 >= 8 ? 'See my score' : 'Next round'}</button>`
        : `<button id="giveup-btn" class="btn">Give up</button>`}
    </div>

    <div class="keyboard" aria-label="On-screen keyboard">
      ${keyboardHtml(ui)}
    </div>
    <p class="keys-hint">Keyboard: type letters &middot; Enter to brew &middot; Backspace to delete &middot; H for a hint</p>
  </main>`;
}

function keyboardHtml(ui) {
  const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
  return rows.map((row, ri) => {
    const keys = row.split('').map((ch) => {
      const state = ui.keyState[ch] || '';
      return `<button class="key ${state}" data-key="${ch}">${ch}</button>`;
    }).join('');
    const extra = ri === 2
      ? `<button class="key wide" data-key="Backspace">&#9003;</button><button class="key wide enter" data-key="Enter">BREW</button>`
      : '';
    return `<div class="key-row">${keys}${extra}</div>`;
  }).join('');
}

// ---- end screen -----------------------------------------------------------

function endHtml(game) {
  const rank = rankFor(game.score);
  const isBest = game.score > 0 && game.score >= game.bestScore;
  return `
  <main class="screen end">
    <p class="eyebrow">THE CAULDRON COOLS</p>
    <h1 class="logo small">LETTER<span>BREW</span></h1>
    <p class="final-score">${game.score}</p>
    <p class="rank">Rank: <b>${rank}</b>${isBest ? ' &middot; new best!' : ''}</p>
    <p class="tally">Words brewed: <b>${game.solvedCount} / 8</b> &middot;
      best streak: <b>${game.bestStreak}</b> &middot;
      best score ever: <b>${Math.max(game.bestScore, game.score)}</b></p>
    <button id="again-btn" class="big-btn">Brew again</button>
    <button id="title-btn" class="btn">How to play</button>
  </main>`;
}

// ---- wiring ---------------------------------------------------------------

function wireButtons(game, ui) {
  const on = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', fn);
  };
  on('start-btn', () => ui.start());
  on('again-btn', () => ui.restart());
  on('title-btn', () => ui.toTitle());
  on('hint-btn', () => ui.hint());
  on('giveup-btn', () => ui.giveUp());
  on('next-btn', () => ui.next());
  document.querySelectorAll('.key').forEach((el) => {
    el.addEventListener('click', () => ui.pressKey(el.dataset.key));
  });
}
