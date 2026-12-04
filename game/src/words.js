// words.js — the word list for Letterbrew.
//
// Every round is one "brew": two ingredient words whose letters, combined,
// are exactly the letters of one hidden potion word. The player knows ALL
// the letters from the start — the puzzle is their order. Each entry is
// [ingredient A, ingredient B, potion word]; the letters of A + B always
// rearrange to the potion word (verified by scripts/verify-words.mjs).

export const ROUNDS_PER_GAME = 8;
export const MAX_GUESSES = 6;

// 4-letter brews (rounds 1-2)
const FOUR = [
  ['UP', 'ON', 'UPON'],
  ['GO', 'AT', 'GOAT'],
  ['AT', 'OM', 'ATOM'],
  ['TEA', 'M', 'MEAT'],
  ['DOG', 'S', 'DOGS'],
  ['TOP', 'S', 'STOP'],
  ['ART', 'S', 'STAR'],
  ['EAT', 'R', 'RATE'],
  ['CAR', 'E', 'CARE'],
  ['SEA', 'T', 'SEAT'],
  ['CAT', 'S', 'CATS'],
  ['HAT', 'E', 'HEAT'],
  ['FIR', 'E', 'FIRE'],
  ['WIN', 'D', 'WIND'],
  ['MOO', 'N', 'MOON'],
  ['LIO', 'N', 'LION'],
  ['BEA', 'R', 'BEAR'],
  ['WOL', 'F', 'WOLF'],
  ['FIS', 'H', 'FISH'],
  ['BIR', 'D', 'BIRD'],
];

// 5-letter brews (rounds 3-4)
const FIVE = [
  ['EAR', 'TH', 'HEART'],
  ['LIVE', 'S', 'LIVES'],
  ['CARE', 'T', 'TRACE'],
  ['CARE', 'L', 'CLEAR'],
  ['PART', 'Y', 'PARTY'],
  ['SNAK', 'E', 'SNAKE'],
  ['HORS', 'E', 'HORSE'],
  ['TIG', 'ER', 'TIGER'],
  ['EAG', 'LE', 'EAGLE'],
  ['SHAR', 'K', 'SHARK'],
  ['WHAL', 'E', 'WHALE'],
  ['MOUS', 'E', 'MOUSE'],
  ['HON', 'EY', 'HONEY'],
  ['SUG', 'AR', 'SUGAR'],
  ['BREA', 'D', 'BREAD'],
  ['APP', 'LE', 'APPLE'],
  ['GRAP', 'E', 'GRAPE'],
  ['LEM', 'ON', 'LEMON'],
  ['MEL', 'ON', 'MELON'],
  ['PEAC', 'H', 'PEACH'],
  ['MANG', 'O', 'MANGO'],
  ['BERR', 'Y', 'BERRY'],
  ['OCE', 'AN', 'OCEAN'],
  ['RIV', 'ER', 'RIVER'],
];

// 6-letter brews (rounds 5-6)
const SIX = [
  ['LIST', 'EN', 'SILENT'],
  ['MAST', 'ER', 'MASTER'],
  ['STREA', 'M', 'STREAM'],
  ['GARD', 'EN', 'GARDEN'],
  ['PLAN', 'ET', 'PLANET'],
  ['ORAN', 'GE', 'ORANGE'],
  ['SILV', 'ER', 'SILVER'],
  ['WIN', 'TER', 'WINTER'],
  ['SUM', 'MER', 'SUMMER'],
  ['SPR', 'ING', 'SPRING'],
  ['CAST', 'LE', 'CASTLE'],
  ['BRID', 'GE', 'BRIDGE'],
  ['MARK', 'ET', 'MARKET'],
  ['POCK', 'ET', 'POCKET'],
  ['ROCK', 'ET', 'ROCKET'],
  ['JACK', 'ET', 'JACKET'],
  ['BASK', 'ET', 'BASKET'],
  ['TRAV', 'EL', 'TRAVEL'],
  ['GOLD', 'EN', 'GOLDEN'],
  ['COPP', 'ER', 'COPPER'],
  ['LET', 'TER', 'LETTER'],
  ['BET', 'TER', 'BETTER'],
  ['MOTH', 'ER', 'MOTHER'],
  ['FATH', 'ER', 'FATHER'],
  ['SIST', 'ER', 'SISTER'],
  ['FRI', 'END', 'FRIEND'],
  ['SCH', 'OOL', 'SCHOOL'],
  ['BAN', 'ANA', 'BANANA'],
  ['PURP', 'LE', 'PURPLE'],
  ['YEL', 'LOW', 'YELLOW'],
  ['CHERR', 'Y', 'CHERRY'],
  ['FOR', 'EST', 'FOREST'],
  ['ISL', 'AND', 'ISLAND'],
  ['DES', 'ERT', 'DESERT'],
  ['MEAD', 'OW', 'MEADOW'],
  ['MEL', 'ODY', 'MELODY'],
  ['FLOW', 'ER', 'FLOWER'],
];

// 7-letter brews (rounds 7-8)
const SEVEN = [
  ['PAINT', 'ER', 'PAINTER'],
  ['BROTH', 'ER', 'BROTHER'],
  ['CAPT', 'AIN', 'CAPTAIN'],
  ['DIAM', 'OND', 'DIAMOND'],
  ['VOLC', 'ANO', 'VOLCANO'],
  ['JOURN', 'EY', 'JOURNEY'],
  ['MYST', 'ERY', 'MYSTERY'],
  ['HARM', 'ONY', 'HARMONY'],
  ['PICT', 'URE', 'PICTURE'],
  ['LANT', 'ERN', 'LANTERN'],
  ['WHISP', 'ER', 'WHISPER'],
  ['THUND', 'ER', 'THUNDER'],
  ['RAIN', 'BOW', 'RAINBOW'],
  ['DOLP', 'HIN', 'DOLPHIN'],
];

// Rounds of one game, in order: two 4-letter, two 5-letter, two 6-letter,
// two 7-letter brews. Each pool is drawn twice per game (two distinct
// brews), so a game never repeats a word.
export const BREW_POOLS = [FOUR, FIVE, SIX, SEVEN];

// Rank titles for the end screen, by final score.
export const RANKS = [
  [0, 'Puddle Stirrer'],
  [300, 'Apprentice Brewer'],
  [550, 'Journeyman Wordsmith'],
  [750, 'Master of the Cauldron'],
  [950, 'Grand Alchemist'],
];

export function rankFor(score) {
  let title = RANKS[0][1];
  for (const [min, name] of RANKS) if (score >= min) title = name;
  return title;
}
