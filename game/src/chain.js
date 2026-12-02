// The chain: the heart of the wordplay. Every word a player plays must
// catch the last letter of the word before it, so the chain is one long
// snake of words: APPLE -> ELEPHANT -> TIGER -> RABBIT ...
import { WORDS, LETTER_VALUES } from './words.js';

export const MIN_WORD = 3;
export const TIME_BONUS_SECONDS = 4;
export const WILD_EVERY_LINKS = 5;

// Why a word was refused, in words a player can act on.
export function checkWord(word, lastWord, rackTiles) {
  if (word.length < MIN_WORD) return { ok: false, why: `Too short — words need at least ${MIN_WORD} letters.` };
  const need = lastWord[lastWord.length - 1];
  if (word[0] !== need) return { ok: false, why: `Must start with ${need} — the last letter of ${lastWord}.` };
  if (!WORDS.has(word.toLowerCase())) return { ok: false, why: `"${word}" is not in this game's dictionary.` };
  if (!rackTiles) return { ok: false, why: `No ${word} in your rack — those tiles are not on the table.` };
  return { ok: true };
}

// Score for a word: length squared, plus a bonus for rare letters,
// plus a chain bonus that grows the longer the snake gets.
export function scoreWord(word, chainLength) {
  const base = word.length * word.length;
  let rare = 0;
  for (const ch of word) {
    const v = LETTER_VALUES[ch] ?? 1;
    if (v >= 5) rare += v;
  }
  const chainBonus = chainLength >= 3 ? (chainLength - 2) * 2 : 0;
  return { total: base + rare + chainBonus, base, rare, chainBonus };
}

// The next word the chain is waiting for starts with this letter.
export function neededLetter(lastWord) {
  return lastWord[lastWord.length - 1];
}
