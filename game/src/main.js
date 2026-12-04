// main.js — the controller: owns the game state, the typed guess, and the
// keyboard colours, and asks render.js to draw after every change.
//
// Best score is kept in localStorage, so it survives a reload. The game
// needs no network: every file it loads lives under game/.

import { SCREENS, newGame, submitGuess, useHint, giveUp, nextRound } from './game.js';
import { MAX_GUESSES } from './words.js';
import { render } from './render.js';
import { bindInput, applyShotMode } from './input.js';

const BEST_KEY = 'letterbrew-best-score';

function loadBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY) || '0') || 0;
  } catch {
    return 0;
  }
}

function saveBest(score) {
  try {
    localStorage.setItem(BEST_KEY, String(score));
  } catch {
    // Private mode or no storage: the game still plays, the best is lost.
  }
}

// The controller object render.js and input.js talk to.
const ui = {
  typed: [],
  message: '',
  lastPoints: 0,
  keyState: {}, // letter -> 'correct' | 'present' | 'absent' (best so far)
  start,
  restart,
  toTitle,
  hint,
  giveUp: doGiveUp,
  next,
  pressKey,
};

let game = newGame(seedFromUrl());
game.bestScore = loadBest();

function seedFromUrl() {
  const params = new URLSearchParams(location.search);
  const seed = Number(params.get('seed') || '');
  return Number.isFinite(seed) && seed > 0 ? seed : (Date.now() % 2147483647);
}

function start() {
  game.screen = SCREENS.PLAY;
  draw();
}

function restart() {
  const best = Math.max(game.bestScore, game.score);
  game = newGame((Date.now() % 2147483647) || 1);
  game.bestScore = best;
  game.screen = SCREENS.PLAY;
  resetUi();
  draw();
}

function toTitle() {
  game.screen = SCREENS.TITLE;
  draw();
}

function hint() {
  if (game.screen !== SCREENS.PLAY) return;
  const before = game.score;
  const pos = useHint(game);
  if (pos < 0) {
    ui.message = 'No hints left this round.';
  } else {
    ui.message = `Hint: letter ${pos + 1} is ${game.round.target[pos]}. (${game.round.hintsUsed} used)`;
  }
  void before;
  draw();
}

function doGiveUp() {
  if (game.screen !== SCREENS.PLAY) return;
  if (giveUp(game)) {
    ui.message = '';
    draw();
  }
}

function next() {
  if (game.screen !== SCREENS.PLAY) return;
  if (!nextRound(game)) {
    saveBest(game.score);
    game.bestScore = Math.max(game.bestScore, game.score);
  }
  resetUi();
  draw();
}

function resetUi() {
  ui.typed = [];
  ui.message = '';
  ui.lastPoints = 0;
  ui.keyState = {};
}

function pressKey(key) {
  if (game.screen === SCREENS.TITLE) {
    if (key === 'Enter') start();
    return;
  }
  if (game.screen === SCREENS.END) {
    if (key === 'Enter') restart();
    return;
  }
  const round = game.round;
  if (round.solved || round.failed) {
    if (key === 'Enter') next();
    return;
  }
  if (key === 'Enter') {
    brewTyped();
    return;
  }
  if (key === 'Backspace') {
    ui.typed.pop();
    draw();
    return;
  }
  if (key === 'Escape') {
    doGiveUp();
    return;
  }
  if (key === 'H') {
    hint();
    return;
  }
  if (/^[A-Z]$/.test(key) && ui.typed.length < round.target.length) {
    ui.typed.push(key);
    draw();
  }
}

function brewTyped() {
  const round = game.round;
  const word = ui.typed.join('');
  if (word.length !== round.target.length) {
    ui.message = `The potion word has ${round.target.length} letters — type ${round.target.length - word.length} more.`;
    draw();
    return;
  }
  const before = game.score;
  const result = submitGuess(game, word);
  if (!result.ok) {
    ui.message = result.error;
    draw();
    return;
  }
  ui.lastPoints = game.score - before;
  ui.typed = [];
  if (result.solved) {
    ui.message = '';
  } else if (result.failed) {
    ui.message = '';
  } else {
    const left = MAX_GUESSES - round.guesses.length;
    ui.message = `${left} ${left === 1 ? 'brew' : 'brews'} left.`;
  }
  // Colour the keyboard from the best mark each letter has earned.
  for (const guess of round.guesses) {
    for (let i = 0; i < guess.word.length; i++) {
      const ch = guess.word[i];
      const mark = guess.marks[i];
      const prev = ui.keyState[ch];
      if (mark === 'correct' || (mark === 'present' && prev !== 'correct') || (!prev && mark === 'absent')) {
        ui.keyState[ch] = mark;
      }
    }
  }
  draw();
}

function draw() {
  render(game, ui);
}

// ---- boot -----------------------------------------------------------------

bindInput(ui);
applyShotMode(game, ui, new URLSearchParams(location.search));
draw();
