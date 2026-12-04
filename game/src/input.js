// input.js — keyboard and on-screen keys, plus the screenshot driver.
//
// Physical keys and the on-screen keyboard both feed the same `pressKey`
// handler. The `?shot=` URL mode drives the game into a fixed state so a
// screenshot always shows the same round: start (title), play (a round in
// progress with two guesses on the board) or end (the finished game).

import { SCREENS, newRound, submitGuess, nextRound } from './game.js';

// Wire the controller `ui` (built in main.js) to the document.
export function bindInput(ui) {
  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      ui.pressKey('Enter');
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      ui.pressKey('Backspace');
    } else if (event.key === 'Escape') {
      ui.pressKey('Escape');
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      ui.pressKey(event.key.toUpperCase());
    } else if (event.key.toLowerCase() === 'h') {
      ui.pressKey('H');
    }
  });
}

// Drive the game into the state a screenshot needs. `seed` is read from
// the URL; every shot of one seed shows the same game.
export function applyShotMode(game, ui, params) {
  const shot = params.get('shot');
  if (!shot) return;
  const seed = Number(params.get('seed') || '7');

  if (shot === 'start') {
    game.screen = SCREENS.TITLE;
    return;
  }

  if (shot === 'play') {
    // Jump to a 6-letter round, brew two wrong guesses, and leave the
    // third row half typed, so the board shows feedback in action.
    game.screen = SCREENS.PLAY;
    game.roundIndex = 4;
    game.round = newRoundFor(game, 4);
    const target = game.round.target;
    const letters = game.round.letters;
    // Two believable wrong guesses: the letters shuffled, twice.
    const wrong1 = shuffleLetters(letters, seed).join('');
    const wrong2 = shuffleLetters(letters, seed + 1).join('');
    const g1 = wrong1 === target ? rotate(wrong1) : wrong1;
    const g2 = wrong2 === target || wrong2 === g1 ? rotate(wrong2) : wrong2;
    submitGuess(game, g1);
    if (!game.round.solved) submitGuess(game, g2);
    ui.typed = target.slice(0, 3).split('');
    ui.message = 'Two brews in — the green letters are locked in place.';
    return;
  }

  if (shot === 'end') {
    // Play a whole game on rails: solve every round on the first guess,
    // so the end screen shows a real, high score.
    game.screen = SCREENS.PLAY;
    for (let r = 0; r < 8; r++) {
      submitGuess(game, game.round.target);
      if (r < 7) nextRound(game);
    }
    game.screen = SCREENS.END;
  }
}

function newRoundFor(game, index) {
  // Rebuild the round from the game's own brew list.
  return newRound(game.brews[index]);
}

function shuffleLetters(letters, seed) {
  const copy = letters.slice();
  let a = seed >>> 0;
  for (let i = copy.length - 1; i > 0; i--) {
    a = (a + 0x6d2b79f5) | 0;
    const t = Math.imul(a ^ (a >>> 15), 1 | a);
    const j = ((t ^ (t >>> 14)) >>> 0) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Rotate a word by one letter: a different arrangement, never the target.
function rotate(word) {
  return word.slice(1) + word[0];
}
