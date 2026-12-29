import { renderMarkdown } from './markdown.js';
import { makeZip } from './zip.js';
import { startMotion } from './motion.js';

const STORE_KEY = 'handoff-kits:unlocked';
const TEMPLATE_SLOT = '[paste the handoff file template]';

const $ = (id) => document.getElementById(id);
const gate = $('gate');
const kitDialog = $('kit');
const zipButton = $('zip');

let kits = [];
let unlocked = readUnlocked();
let afterUnlock = null; // what the visitor was trying to do when the gate opened
let current = null; // kit shown in the detail view
const texts = new Map(); // file name -> promise of its Markdown

/* ---------- Unlock state ---------- */

// The gate runs on trust. A static site cannot verify a follow, so this only
// remembers that the visitor pressed "I followed, unlock".
function readUnlocked() {
  try { return localStorage.getItem(STORE_KEY) === '1'; } catch { return false; }
}

function unlock() {
  unlocked = true;
  try { localStorage.setItem(STORE_KEY, '1'); } catch { /* storage blocked: unlocked for this visit only */ }
  paintState();
  $('status').textContent = 'All kits are unlocked.';
}

function paintState() {
  document.body.classList.toggle('unlocked', unlocked);
  $('kits-note').textContent = unlocked
    ? 'Unlocked in this browser. Open any kit.'
    : 'Free. Follow @0xkrystalll on X to open them.';
  zipButton.querySelector('.icon').toggleAttribute('hidden', unlocked);
  zipButton.querySelector('span').textContent = unlocked ? 'Download all kits (.zip)' : 'Download all kits';
  for (const state of document.querySelectorAll('.state')) {
    state.querySelector('use').setAttribute('href', unlocked ? '#i-open' : '#i-lock');
    state.lastElementChild.textContent = unlocked ? 'Unlocked' : 'Locked';
  }
}

function requireUnlock(label, action) {
  if (unlocked) return action();
  afterUnlock = action;
  $('gate-kit').textContent = label;
  gate.showModal();
}

$('unlock').addEventListener('click', () => {
  const action = afterUnlock;
  unlock();
  gate.close();
  action?.();
});
gate.addEventListener('close', () => { afterUnlock = null; if (!kitDialog.open) clearHash(); });

// Keep other open tabs in step.
addEventListener('storage', (event) => {
  if (event.key !== STORE_KEY && event.key !== null) return;
  unlocked = readUnlocked();
  paintState();
});

/* ---------- Cards ---------- */

const number = (kit) => String(kits.indexOf(kit) + 1).padStart(2, '0');

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', `#${name}`);
  svg.append(use);
  return svg;
}

function el(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
}

const MODELS = { Astra: 'gpt', Claude: 'claude' };

function model(name) {
  const mark = icon(`l-${MODELS[name]}`);
  mark.setAttribute('class', `logo ${MODELS[name]}`);
  return mark;
}

function card(kit) {
  const open = el('button', '', kit.title);
  open.type = 'button';
  open.addEventListener('click', () => requestKit(kit));
  const both = !MODELS[kit.from]; // kits that work in either direction
  const route = both
    ? el('span', 'route', model('Astra'), el('span', 'wire', el('i')), model('Claude'), el('span', 'sr', 'Works in both directions'))
    : el('span', 'route', model(kit.from), el('span', 'wire', el('i')), model(kit.to), el('span', 'sr', `From ${kit.from} to ${kit.to}`));
  const item = el('li', `card to-${MODELS[kit.to] ?? 'both'}`,
    el('div', 'card-top', icon(`k-${kit.icon}`), el('span', 'num', number(kit))),
    el('h3', '', open),
    el('p', 'desc', kit.description),
    el('div', 'meta', route, el('span', 'state', icon('i-lock'), el('span', '', 'Locked'))));
  item.style.setProperty('--i', kits.indexOf(kit) % 6);
  return item;
}

/* ---------- Search and filter ---------- */

let group = 'All';

function buildChips() {
  const names = ['All', ...new Set(kits.map((kit) => kit.group))];
  $('chips').append(...names.map((name) => {
    const count = name === 'All' ? kits.length : kits.filter((kit) => kit.group === name).length;
    const chip = el('button', '', name, el('span', '', String(count)));
    chip.type = 'button';
    chip.dataset.group = name;
    chip.setAttribute('aria-pressed', String(name === group));
    chip.addEventListener('click', () => { group = name; applyFilter(); });
    return chip;
  }));
}

function applyFilter() {
  const query = $('q').value.trim();
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  let shown = 0;
  kits.forEach((kit, i) => {
    const text = `${number(kit)} ${kit.title} ${kit.description} ${kit.group}`.toLowerCase();
    const match = (group === 'All' || kit.group === group) && words.every((word) => text.includes(word));
    $('grid').children[i].hidden = !match;
    if (match) shown++;
  });
  for (const chip of $('chips').children) chip.setAttribute('aria-pressed', String(chip.dataset.group === group));
  $('empty').hidden = shown > 0;
  $('empty-text').textContent = `No kit matches “${query}”${group === 'All' ? '' : ` in ${group}`}.`;
  $('status').textContent = `${shown} ${shown === 1 ? 'kit' : 'kits'} shown.`;
}

$('q').addEventListener('input', () => {
  if (!kits.length) return;
  applyFilter();
});
$('reset').addEventListener('click', () => {
  group = 'All';
  $('q').value = '';
  applyFilter();
  $('q').focus({ preventScroll: true });
});

/* ---------- Kit files ---------- */

function loadText(kit) {
  if (!texts.has(kit.file)) {
    const request = fetch(`kits/${kit.file}`).then((response) => {
      if (!response.ok) throw new Error(`${kit.file}: ${response.status}`);
      return response.text();
    });
    request.catch(() => texts.delete(kit.file)); // allow a retry
    texts.set(kit.file, request);
  }
  return texts.get(kit.file);
}

function save(blob, name) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers and plain http: fall back to a selection inside the open dialog.
    const area = document.createElement('textarea');
    area.value = text;
    area.className = 'sr';
    const previous = document.activeElement;
    kitDialog.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    previous?.focus();
    return ok;
  }
}

async function copyWithFeedback(button, text) {
  button.dataset.label ??= button.textContent;
  const ok = await copyText(text);
  button.textContent = ok ? 'Copied' : 'Copy failed';
  $('kit-status').textContent = ok ? 'Copied to the clipboard.' : 'Copy failed. Use Download .md instead.';
  clearTimeout(button.timer);
  button.timer = setTimeout(() => {
    button.textContent = button.dataset.label;
    $('kit-status').textContent = '';
  }, 1800);
}

/* ---------- Detail view ---------- */

function requestKit(kit) {
  requireUnlock(`Kit ${number(kit)}: ${kit.title}`, () => openKit(kit));
}

async function openKit(kit) {
  current = kit;
  const view = $('md');
  $('kit-title').textContent = `${number(kit)}  ${kit.title}`;
  view.replaceChildren(el('p', '', 'Loading…'));
  history.replaceState(null, '', `#kit-${number(kit)}`);
  if (!kitDialog.open) kitDialog.showModal();

  try {
    const text = await loadText(kit);
    if (current !== kit) return;
    // The dialog header already shows the title.
    view.innerHTML = renderMarkdown(text.replace(/^# .*\r?\n/, ''));
    wireBlocks(view);
  } catch {
    if (current === kit) view.replaceChildren(el('p', '', 'This kit could not be loaded. Close it and try again.'));
  }
  view.scrollTop = 0;
}

// Give each code block its own copy button. The first prompt asks for the
// template, so copying it puts the template in place.
function wireBlocks(view) {
  const blocks = [...view.querySelectorAll('pre')];
  const template = blocks.find((pre) => pre.textContent.startsWith('# HANDOFF'))?.textContent ?? TEMPLATE_SLOT;
  for (const pre of blocks) {
    const text = pre.textContent;
    const needsTemplate = text.includes(TEMPLATE_SLOT);
    const button = el('button', '', needsTemplate ? 'Copy with template' : 'Copy');
    button.type = 'button';
    button.addEventListener('click', () =>
      copyWithFeedback(button, text.replace(TEMPLATE_SLOT, () => template)));
    const block = el('div', 'block');
    pre.replaceWith(block);
    block.append(el('div', 'block-bar', el('span', '', text.startsWith('# HANDOFF') ? 'HANDOFF.md' : 'Prompt'), button), pre);
  }
}

$('copy').addEventListener('click', async (event) => {
  const button = event.currentTarget;
  try {
    copyWithFeedback(button, await loadText(current));
  } catch {
    $('kit-status').textContent = 'This kit could not be loaded.';
  }
});

$('download').addEventListener('click', async () => {
  const kit = current;
  try {
    save(new Blob([await loadText(kit)], { type: 'text/markdown;charset=utf-8' }), kit.file);
  } catch {
    $('kit-status').textContent = 'This kit could not be loaded.';
  }
});

kitDialog.addEventListener('close', () => { current = null; clearHash(); });

/* ---------- All kits as a zip ---------- */

async function downloadAll() {
  if (zipButton.getAttribute('aria-disabled') === 'true') return;
  zipButton.setAttribute('aria-disabled', 'true');
  $('notice').hidden = true;
  try {
    const contents = await Promise.all(kits.map(loadText));
    save(makeZip(kits.map((kit, i) => ({ name: `handoff-kits/${kit.file}`, text: contents[i] }))), 'handoff-kits.zip');
    $('status').textContent = 'The zip with all kits is downloading.';
  } catch {
    showNotice('The zip could not be created because a kit did not load. Please try again.');
  } finally {
    zipButton.removeAttribute('aria-disabled');
  }
}
zipButton.addEventListener('click', () => {
  if (kits.length) requireUnlock(`All ${kits.length} kits`, downloadAll);
});

/* ---------- Dialog helpers, links to a kit, start ---------- */

for (const dialog of [gate, kitDialog]) {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target.closest('[data-close]')) dialog.close();
  });
}

function clearHash() {
  if (location.hash.startsWith('#kit-')) history.replaceState(null, '', location.pathname + location.search);
}

function openFromHash() {
  const match = location.hash.match(/^#kit-(\d+)$/);
  const kit = match && kits[Number(match[1]) - 1];
  if (kit && !gate.open) requestKit(kit);
}
addEventListener('hashchange', openFromHash);

function showNotice(text) {
  $('notice').textContent = text;
  $('notice').hidden = false;
}

try {
  const response = await fetch('kits/index.json');
  if (!response.ok) throw new Error(response.status);
  kits = await response.json();
  $('grid').append(...kits.map(card));
  buildChips();
  startMotion();
  openFromHash();
} catch {
  startMotion();
  showNotice('The kits could not be loaded. Please reload the page.');
}
paintState();
