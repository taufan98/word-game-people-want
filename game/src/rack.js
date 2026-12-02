// The letter rack: the 7 tiles the player builds each word from.
// Tiles are drawn with Scrabble-ish frequencies, so common letters show up
// often and rare letters (Q, Z, X, J) feel like a lucky pull.
import { LETTER_VALUES } from './words.js';

export const RACK_SIZE = 7;

// A bag of letters weighted by how often they appear in English.
const BAG =
  'AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRRSSSSTTTTTTUUUUVVWWXYYZ';

export function drawLetter(rng) {
  return BAG[Math.floor(rng() * BAG.length)];
}

export function dealRack(rng) {
  const rack = [];
  for (let i = 0; i < RACK_SIZE; i++) rack.push({ letter: drawLetter(rng), id: i, wild: false });
  return rack;
}

export function refillRack(rack, rng) {
  let nextId = rack.reduce((m, t) => Math.max(m, t.id), -1) + 1;
  while (rack.length < RACK_SIZE) {
    rack.push({ letter: drawLetter(rng), id: nextId++, wild: false });
  }
  return rack;
}

// Which rack tiles does `word` use, in order? A wild tile (letter '*')
// stands in for any letter the rack is missing. Returns the tiles used,
// or null when the rack cannot spell the word.
export function tilesForWord(word, rack) {
  const free = [...rack];
  const used = [];
  for (const ch of word) {
    let at = free.findIndex((t) => t.letter === ch);
    if (at === -1) at = free.findIndex((t) => t.wild);
    if (at === -1) return null;
    used.push(free[at]);
    free.splice(at, 1);
  }
  return used;
}

// What the rack shows for a wild tile that is standing in for a letter.
export function wildFace(tile, asLetter) {
  return tile.wild ? `${asLetter}★` : tile.letter;
}

export function letterValue(letter) {
  return LETTER_VALUES[letter] ?? 1;
}
