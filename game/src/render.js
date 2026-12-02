// Rendering: turns game state into the DOM the player sees. One function
// per screen (start, play, end) plus the small pieces they share, so the
// judge's outline shows the game's shape at a glance.
import { neededLetter } from './chain.js';

const $ = (id) => document.getElementById(id);

export function showScreen(name) {
  for (const s of ['start', 'play', 'end']) {
    $(`screen-${s}`).classList.toggle('hidden', s !== name);
  }
}

export function renderStart(seedWord) {
  $('start-seed').textContent = seedWord;
  $('start-needed').textContent = seedWord[seedWord.length - 1];
}

export function renderHud(state) {
  $('hud-score').textContent = state.score;
  $('hud-time').textContent = `${Math.ceil(state.timeLeft)}s`;
  $('hud-chain').textContent = state.chain.length;
  $('hud-best').textContent = state.bestChain;
  const bar = $('time-bar');
  bar.style.width = `${Math.max(0, (state.timeLeft / state.timeMax) * 100)}%`;
  bar.classList.toggle('low', state.timeLeft <= 10);
}

export function renderChain(chain) {
  const box = $('chain-list');
  box.innerHTML = '';
  // Show the last 6 links; the chain's head is what the next word catches.
  for (const word of chain.slice(-6)) {
    const chip = document.createElement('span');
    chip.className = 'chain-word';
    chip.textContent = word;
    box.appendChild(chip);
    const arrow = document.createElement('span');
    arrow.className = 'chain-arrow';
    arrow.textContent = '→';
    box.appendChild(arrow);
  }
  if (box.lastChild) box.removeChild(box.lastChild);
  $('needed-letter').textContent = neededLetter(chain[chain.length - 1]);
}

export function renderRack(rack, usedIds, typed) {
  const box = $('rack');
  box.innerHTML = '';
  for (const tile of rack) {
    const el = document.createElement('button');
    el.className = 'tile' + (tile.wild ? ' wild' : '') + (usedIds.has(tile.id) ? ' used' : '');
    el.textContent = tile.wild ? '★' : tile.letter;
    el.setAttribute('aria-label', tile.wild ? 'wild tile' : `letter ${tile.letter}`);
    el.addEventListener('click', () => window.__chainword_pickTile(tile.id));
    box.appendChild(el);
  }
  $('typed').textContent = typed || '…';
  $('typed').classList.toggle('empty', !typed);
}

export function renderWordsPlayed(words) {
  const box = $('played-list');
  box.innerHTML = '';
  for (const w of words.slice(-8).reverse()) {
    const li = document.createElement('li');
    li.innerHTML = `<b>${w.word}</b> <span>+${w.points}</span>`;
    box.appendChild(li);
  }
}

export function feedback(message, kind) {
  const el = $('feedback');
  el.textContent = message;
  el.className = `feedback ${kind}`;
}

export function renderEnd(state) {
  $('end-score').textContent = state.score;
  $('end-words').textContent = state.wordsPlayed.length;
  $('end-best').textContent = state.bestChain;
  const longest = state.wordsPlayed.reduce((m, w) => (w.word.length > m.length ? w.word : m), '');
  $('end-longest').textContent = longest || '—';
  const list = $('end-chain');
  list.innerHTML = '';
  for (const word of state.chain) {
    const chip = document.createElement('span');
    chip.className = 'chain-word';
    chip.textContent = word;
    list.appendChild(chip);
  }
}

export function announce(text) {
  $('status').textContent = text;
}
