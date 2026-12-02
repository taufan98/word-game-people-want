// CHAINWORD — the word game where every word catches the last letter of
// the one before it. State machine, keyboard + mouse input, the 90-second
// clock, and the ?shot= demo states the screenshots are taken from.
import { SEED_WORDS, WORDS } from './words.js';
import { dealRack, refillRack, tilesForWord } from './rack.js';
import { checkWord, scoreWord, TIME_BONUS_SECONDS, WILD_EVERY_LINKS } from './chain.js';
import * as view from './render.js';

const ROUND_SECONDS = 90;
const REDRAW_COST_SECONDS = 5;
const MAX_DEAL_TRIES = 25;

// Is there any dictionary word the rack can spell for the letter the chain
// is waiting for? A rack with no answer is a dead rack, and the game
// never deals one: it redraws until the table has a move.
function hasAnyPlay(need, rack) {
  for (const word of WORDS) {
    if (word[0] !== need.toLowerCase()) continue;
    if (word.length < 3) continue;
    if (tilesForWord(word.toUpperCase(), rack)) return true;
  }
  return false;
}

function ensurePlayableRack(need, rack) {
  for (let tries = 0; tries < MAX_DEAL_TRIES; tries++) {
    if (hasAnyPlay(need, rack)) return rack;
    const fresh = dealRack(rng);
    rack.length = 0;
    rack.push(...fresh);
  }
  return rack;
}

// A small seeded RNG, so ?shot=play&seed=7 always shows the same table.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const params = new URLSearchParams(location.search);
const rng = mulberry32(Number(params.get('seed') ?? 7));

const state = {
  screen: 'start',
  chain: [],
  rack: [],
  typed: '',
  typedTiles: [],
  score: 0,
  timeLeft: ROUND_SECONDS,
  timeMax: ROUND_SECONDS,
  bestChain: 0,
  wordsPlayed: [],
  timer: null,
};

function pickSeedWord() {
  return SEED_WORDS[Math.floor(rng() * SEED_WORDS.length)];
}

function startRound() {
  state.chain = [pickSeedWord()];
  state.rack = dealRack(rng);
  ensurePlayableRack(state.chain[0].slice(-1), state.rack);
  state.typed = '';
  state.typedTiles = [];
  state.score = 0;
  state.timeLeft = ROUND_SECONDS;
  state.timeMax = ROUND_SECONDS;
  state.wordsPlayed = [];
  state.bestChain = 1;
  state.screen = 'play';
  view.showScreen('play');
  draw();
  view.feedback(`Your first word must start with ${state.chain[0].slice(-1)} — the last letter of ${state.chain[0]}.`, 'hint');
  view.announce(`Round started. Chain word is ${state.chain[0]}.`);
  clearInterval(state.timer);
  state.timer = setInterval(tick, 250);
}

function tick() {
  state.timeLeft = Math.max(0, state.timeLeft - 0.25);
  view.renderHud(state);
  if (state.timeLeft <= 0) endRound();
}

function endRound() {
  clearInterval(state.timer);
  state.screen = 'end';
  view.showScreen('end');
  view.renderEnd(state);
  view.announce(`Time up. Final score ${state.score}, best chain ${state.bestChain}.`);
}

function draw() {
  view.renderHud(state);
  view.renderChain(state.chain);
  const used = new Set(state.typedTiles.map((t) => t.id));
  view.renderRack(state.rack, used, state.typed);
  view.renderWordsPlayed(state.wordsPlayed);
}

// A letter typed or a tile clicked: add it to the word being built, if the
// rack can spare the tile (a wild tile stands in for any letter).
function addLetter(ch) {
  const word = state.typed + ch;
  const tiles = tilesForWord(word, state.rack);
  if (!tiles) {
    view.feedback(`No ${ch} left in your rack.`, 'bad');
    return;
  }
  state.typed = word;
  state.typedTiles = tiles;
  view.renderRack(state.rack, new Set(tiles.map((t) => t.id)), state.typed);
}

function undoLetter() {
  if (!state.typed) return;
  state.typed = state.typed.slice(0, -1);
  state.typedTiles = tilesForWord(state.typed, state.rack) ?? [];
  view.renderRack(state.rack, new Set(state.typedTiles.map((t) => t.id)), state.typed);
}

function submitWord() {
  const word = state.typed.toUpperCase();
  if (!word) return;
  const last = state.chain[state.chain.length - 1];
  const check = checkWord(word, last, state.typedTiles);
  if (!check.ok) {
    view.feedback(check.why, 'bad');
    view.announce(check.why);
    return;
  }
  const scored = scoreWord(word, state.chain.length);
  state.score += scored.total;
  state.chain.push(word);
  state.bestChain = Math.max(state.bestChain, state.chain.length);
  state.wordsPlayed.push({ word, points: scored.total });
  // Spend the tiles, refill the rack, and bank the time bonus.
  const usedIds = new Set(state.typedTiles.map((t) => t.id));
  state.rack = state.rack.filter((t) => !usedIds.has(t.id));
  refillRack(state.rack, rng);
  ensurePlayableRack(word.slice(-1), state.rack);
  state.timeLeft = Math.min(state.timeMax, state.timeLeft + TIME_BONUS_SECONDS);
  // Every 5th link earns a wild tile: a ★ that plays as any letter.
  if (state.chain.length % WILD_EVERY_LINKS === 0) {
    state.rack[0] = { letter: '*', id: state.rack[0].id, wild: true };
    view.feedback(`+${scored.total} for ${word}! Chain link ${state.chain.length} — a ★ WILD tile joins your rack.`, 'good');
  } else {
    view.feedback(`+${scored.total} for ${word}! (${scored.base} length${scored.rare ? ` + ${scored.rare} rare letters` : ''}${scored.chainBonus ? ` + ${scored.chainBonus} chain` : ''}) +${TIME_BONUS_SECONDS}s`, 'good');
  }
  state.typed = '';
  state.typedTiles = [];
  view.announce(`${word} accepted, ${scored.total} points. Next word must start with ${word.slice(-1)}.`);
  draw();
}

// Clicking a rack tile types its letter (or, for a wild tile, the letter
// the word still needs — the wild stands in for it).
window.__chainword_pickTile = (id) => {
  if (state.screen !== 'play') return;
  const tile = state.rack.find((t) => t.id === id);
  if (!tile || state.typedTiles.some((t) => t.id === id)) return;
  if (tile.wild) {
    // A wild tile plays as the letter the word needs next: the first letter
    // must be the chain's last letter, later letters complete the word.
    const need = state.typed === '' ? state.chain[state.chain.length - 1].slice(-1) : null;
    if (need) { addLetter(need); return; }
    view.feedback('A ★ wild tile needs a letter to stand in for — type one.', 'hint');
    return;
  }
  addLetter(tile.letter);
};

document.addEventListener('keydown', (e) => {
  if (state.screen === 'start' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); startRound(); return; }
  if (state.screen === 'end' && e.key === 'Enter') { startRound(); return; }
  if (state.screen !== 'play') return;
  if (/^[a-zA-Z]$/.test(e.key)) addLetter(e.key.toUpperCase());
  else if (e.key === 'Backspace') { e.preventDefault(); undoLetter(); }
  else if (e.key === 'Enter') submitWord();
  else if (e.key === 'Escape') { state.typed = ''; state.typedTiles = []; draw(); }
});

document.getElementById('btn-start').addEventListener('click', startRound);
document.getElementById('btn-submit').addEventListener('click', submitWord);
document.getElementById('btn-undo').addEventListener('click', undoLetter);
document.getElementById('btn-clear').addEventListener('click', () => {
  state.typed = ''; state.typedTiles = []; draw();
});
document.getElementById('btn-redraw').addEventListener('click', () => {
  if (state.screen !== 'play') return;
  state.timeLeft = Math.max(0, state.timeLeft - REDRAW_COST_SECONDS);
  state.rack = dealRack(rng);
  ensurePlayableRack(state.chain[state.chain.length - 1].slice(-1), state.rack);
  state.typed = '';
  state.typedTiles = [];
  view.feedback(`Fresh tiles — that cost ${REDRAW_COST_SECONDS}s.`, 'hint');
  draw();
  if (state.timeLeft <= 0) endRound();
});
document.getElementById('btn-again').addEventListener('click', startRound);
document.getElementById('btn-how').addEventListener('click', () => {
  document.getElementById('howto').classList.toggle('open');
});

// ---- Demo states for the screenshots (?shot=start|play|end&seed=N) ----
const shot = params.get('shot');
if (shot === 'play' || shot === 'end') {
  // A table mid-round: a chain already four links long, a rack, a word
  // half-typed, a score on the board — the game as it is actually played.
  state.chain = ['APPLE', 'ELEPHANT', 'TIGER', 'RABBIT'];
  state.rack = [
    { letter: 'T', id: 0, wild: false }, { letter: 'O', id: 1, wild: false },
    { letter: 'A', id: 2, wild: false }, { letter: 'S', id: 3, wild: false },
    { letter: 'T', id: 4, wild: false }, { letter: 'E', id: 5, wild: false },
    { letter: '*', id: 6, wild: true },
  ];
  state.score = 148;
  state.timeLeft = 62;
  state.bestChain = 4;
  state.wordsPlayed = [
    { word: 'ELEPHANT', points: 64 }, { word: 'TIGER', points: 25 }, { word: 'RABBIT', points: 36 },
  ];
  state.typed = 'TOAS';
  state.typedTiles = tilesForWord('TOAS', state.rack) ?? [];
  state.screen = 'play';
  view.showScreen('play');
  draw();
  view.feedback('TOAS… one more letter — TOAST starts with T, the last letter of RABBIT.', 'hint');
  if (shot === 'end') {
    state.timeLeft = 0;
    state.screen = 'end';
    view.showScreen('end');
    view.renderEnd(state);
  }
} else {
  const seed = pickSeedWord();
  view.renderStart(seed);
  view.showScreen('start');
}
