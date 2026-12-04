// game.js — the rules of Letterbrew, as pure state (no DOM here).
//
// A game is 8 rounds. Each round shows two ingredient words; their letters
// combined are exactly the letters of one hidden potion word. The player
// types guesses that use those letters and only those letters. Every guess
// is scored letter by letter against the potion word:
//   correct — right letter, right spot (green)
//   present — letter is in the word, wrong spot (amber)
//   absent  — letter is not in the word at all (grey)
// The twist: the player already knows every letter. The puzzle is the order.

import { BREW_POOLS, MAX_GUESSES, ROUNDS_PER_GAME } from './words.js';
import { POINTS, drawWithoutReplacement, makeRng } from './config.js';

export const SCREENS = { TITLE: 'title', PLAY: 'play', END: 'end' };

// One round of play: the brew, the guesses so far, revealed hint spots.
export function newRound(brew) {
  const [a, b, target] = brew;
  return {
    ingredientA: a,
    ingredientB: b,
    target,
    letters: (a + b).split(''),
    guesses: [], // each: { word, marks: ('correct'|'present'|'absent')[] }
    hintsUsed: 0,
    revealed: new Set(), // positions the hint button has shown
    solved: false,
    failed: false,
  };
}

// A fresh game. `seed` picks the brews; one seed always brews the same game.
// Two rounds share one length, so each length draws two different brews.
export function newGame(seed) {
  const rng = makeRng(seed);
  const brews = BREW_POOLS.flatMap((pool) => drawWithoutReplacement(pool, 2, rng));
  return {
    seed,
    brews,
    roundIndex: 0,
    round: newRound(brews[0]),
    score: 0,
    streak: 0,
    bestStreak: 0,
    solvedCount: 0,
    screen: SCREENS.TITLE,
  };
}

// Is `word` a legal guess for this round? It must use the cauldron letters
// and only those letters, each at most as often as it appears.
export function isLegalGuess(round, word) {
  if (word.length !== round.target.length) return false;
  const pool = {};
  for (const ch of round.letters) pool[ch] = (pool[ch] || 0) + 1;
  for (const ch of word) {
    if (!pool[ch]) return false;
    pool[ch]--;
  }
  return true;
}

// Score one guess against the target, Wordle-style: greens first, then
// ambers from the letters that are left, so a doubled letter is never
// marked present twice when the target holds it once.
export function markGuess(target, word) {
  const marks = new Array(word.length).fill('absent');
  const left = {};
  for (let i = 0; i < target.length; i++) {
    if (word[i] === target[i]) marks[i] = 'correct';
    else left[target[i]] = (left[target[i]] || 0) + 1;
  }
  for (let i = 0; i < word.length; i++) {
    if (marks[i] === 'correct') continue;
    if (left[word[i]]) {
      marks[i] = 'present';
      left[word[i]]--;
    }
  }
  return marks;
}

// Points a solved round is worth: base, plus a bonus for each guess left
// unused, plus a streak bonus, minus the hints the player bought.
export function roundPoints(round, guessesUsed, streak) {
  const spare = MAX_GUESSES - guessesUsed;
  return (
    POINTS.roundBase +
    spare * POINTS.perSpareGuess +
    streak * POINTS.streakBonus -
    round.hintsUsed * POINTS.hintCost
  );
}

// Submit a guess. Returns { ok, error } — `error` explains an illegal one.
export function submitGuess(game, word) {
  const round = game.round;
  if (round.solved || round.failed) return { ok: false, error: 'Round is over.' };
  if (!isLegalGuess(round, word)) {
    return { ok: false, error: 'Use only the cauldron letters, each once.' };
  }
  const marks = markGuess(round.target, word);
  round.guesses.push({ word, marks });
  if (word === round.target) {
    round.solved = true;
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    game.solvedCount += 1;
    game.score += roundPoints(round, round.guesses.length, game.streak - 1);
    return { ok: true, solved: true };
  }
  if (round.guesses.length >= MAX_GUESSES) {
    round.failed = true;
    game.streak = 0;
    return { ok: true, solved: false, failed: true };
  }
  return { ok: true, solved: false };
}

// Reveal one unrevealed letter position of the target, for a price.
// Returns the position revealed, or -1 when no hint is left to give.
export function useHint(game) {
  const round = game.round;
  if (round.solved || round.failed) return -1;
  if (round.hintsUsed >= POINTS.maxHintsPerRound) return -1;
  const hidden = [];
  for (let i = 0; i < round.target.length; i++) {
    if (!round.revealed.has(i)) hidden.push(i);
  }
  if (hidden.length === 0) return -1;
  const pos = hidden[Math.floor(Math.random() * hidden.length)];
  round.revealed.add(pos);
  round.hintsUsed += 1;
  return pos;
}

// Give up on this round: the answer is shown, no points, streak resets.
export function giveUp(game) {
  const round = game.round;
  if (round.solved || round.failed) return false;
  round.failed = true;
  game.streak = 0;
  return true;
}

// Move to the next round. Returns false when the game is over.
export function nextRound(game) {
  if (game.roundIndex + 1 >= ROUNDS_PER_GAME) {
    game.screen = SCREENS.END;
    return false;
  }
  game.roundIndex += 1;
  game.round = newRound(game.brews[game.roundIndex]);
  game.screen = SCREENS.PLAY;
  return true;
}

// Letters the player may still type: the cauldron letters, minus the ones
// already placed by the current half-typed guess — shown as the letter rack.
export function rackLetters(round, typed) {
  const pool = {};
  for (const ch of round.letters) pool[ch] = (pool[ch] || 0) + 1;
  for (const ch of typed) pool[ch] = (pool[ch] || 0) - 1;
  const rack = [];
  for (const ch of Object.keys(pool).sort()) {
    for (let i = 0; i < pool[ch]; i++) rack.push(ch);
  }
  return rack;
}
