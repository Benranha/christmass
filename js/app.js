import { SnowGlobe, SNOW_TYPES, BASES } from './globe.js';
import { SCENES, FREESTYLE_ORDER } from './scenes.js';
import { MESSAGES, adventGlobe, adventInfo, sceneForDay } from './advent.js';
import qrcode from './vendor/qrcode.mjs';

/* ---------- o que fica liberado sem instalar ---------- */

const FREE = {
  models: ['boneco', 'arvore'],
  snow: ['neve', 'dourada'],
  base: ['madeira', 'vermelho'],
};

const SNOW_ORDER = ['neve', 'dourada', 'colorida', 'estrelas', 'coracoes'];
const BASE_ORDER = ['madeira', 'vermelho', 'dourado', 'prata', 'azul'];

const $ = (s) => document.querySelector(s);

/* ---------- ambiente ---------- */

const ua = navigator.userAgent;
const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroid = /Android/i.test(ua);
const isTouch = matchMedia('(pointer: coarse)').matches;

function isInstalled() {
  return (
    matchMedia('(display-mode: standalone)').matches ||
    matchMedia('(display-mode: fullscreen)').matches ||
    matchMedia('(display-mode: minimal-ui)').matches ||
    navigator.standalone === true
  );
}

const unlocked = isInstalled();

const store = {
  get(k, d) {
    try { const v = localStorage.getItem('globo:' + k); return v == null ? d : JSON.parse(v); } catch { return d; }
  },
  set(k, v) {
    try { localStorage.setItem('globo:' + k, JSON.stringify(v)); } catch { /* sem armazenamento */ }
  },
};

/* ---------- estado ---------- */

const params = new URLSearchParams(location.search);
const dayOverride = parseInt(params.get('dia'), 10) || null;
const advent = adventInfo(new Date(), dayOverride);

const state = {
  mode: store.get('mode', 'advento'),
  model: store.get('model', 'boneco'),
  snow: store.get('snow', 'neve'),
  base: store.get('base', 'madeira'),
  viewDay: advent.today || null,
};

// parâmetros vindos de um link compartilhado
if (['advento', 'freestyle'].includes(params.get('modo'))) state.mode = params.get('modo');
if (SCENES[params.get('globo')] && !SCENES[params.get('globo')].hidden) state.model = params.get('globo');
if (SNOW_TYPES[params.get('neve')] && !SNOW_TYPES[params.get('neve')].hidden) state.snow = params.get('neve');
if (BASES[params.get('base')]) state.base = params.get('base');

const canUse = {
  model: (id) => unlocked || FREE.models.includes(id),
  snow: (id) => unlocked || FREE.snow.includes(id),
  base: (id) => unlocked || FREE.base.includes(id),
  day: (d) => d <= advent.today && (unlocked || d === advent.today),
};

if (!canUse.model(state.model)) state.model = 'boneco';
if (!canUse.snow(state.snow)) state.snow = 'neve';
if (!canUse.base(state.base)) state.base = 'madeira';

/* ---------- globo ---------- */

const globe = new SnowGlobe($('#globe'));
let lastBuzz = 0;
globe.onShake = (mag) => {
  hideHint();
  const now = performance.now();
  if (mag > 0.9 && navigator.vibrate && now - lastBuzz > 400) {
    lastBuzz = now;
    try { navigator.vibrate(12); } catch { /* ok */ }
  }
};

function applyGlobe({ kick = false } = {}) {
  if (state.mode === 'advento') {
    if (state.viewDay) {
      globe.set(adventGlobe(state.viewDay));
    } else {
      globe.set({ scene: 'boneco', snow: 'neve', base: 'vermelho', plaque: 'EM BREVE', special: false });
    }
  } else {
    globe.set({
      scene: state.model,
      snow: state.snow,
      base: state.base,
      plaque: SCENES[state.model].name.toUpperCase(),
      special: false,
    });
  }
  if (kick) globe.shake(Math.random() - 0.5, -1, 0.9, true);
}

/* ---------- modos ---------- */

function setMode(mode) {
  state.mode = mode;
  store.set('mode', mode);
  document.querySelectorAll('.modes button').forEach((b) => {
    b.setAttribute('aria-selected', String(b.dataset.mode === mode));
  });
  $('#panelAdvento').hidden = mode !== 'advento';
  $('#panelFree').hidden = mode !== 'freestyle';
  if (mode === 'advento') renderAdventCard();
  else renderFreestyle();
  applyGlobe({ kick: true });
}

document.querySelectorAll('.modes button').forEach((b) => {
  b.addEventListener('click', () => { if (state.mode !== b.dataset.mode) setMode(b.dataset.mode); });
});

/* ---------- Advento ---------- */

function renderAdventCard(flip = false) {
  const card = $('#adventCard');
  const d = state.viewDay;
  if (!d) {
    $('#adventMeta').textContent = `Faltam ${advent.daysToAdvent} ${advent.daysToAdvent === 1 ? 'dia' : 'dias'}`;
    $('#adventTitle').textContent = 'O Advento está chegando';
    $('#adventText').textContent = 'O calendário abre em 1º de dezembro, com uma mensagem nova e um globo diferente a cada dia até o Natal.';
  } else {
    const msg = MESSAGES[d];
    let meta = `${d} de dezembro`;
    if (d < 25) {
      const left = 25 - d;
      meta += ` · faltam ${left} ${left === 1 ? 'dia' : 'dias'} para o Natal`;
    }
    if (d !== advent.today) meta += ' · revendo';
    $('#adventMeta').textContent = meta;
    $('#adventTitle').textContent = msg.title;
    $('#adventText').textContent = msg.text;
    const seen = store.get('opened', []);
    if (!seen.includes(d)) store.set('opened', [...seen, d]);
  }
  card.classList.remove('flip');
  if (flip) {
    void card.offsetWidth;
    card.classList.add('flip');
  }
  $('#btnCalendar').textContent = d && d !== advent.today && advent.today
    ? 'Voltar para hoje'
    : 'Abrir o calendário';
}

$('#btnCalendar').addEventListener('click', () => {
  if (state.viewDay && advent.today && state.viewDay !== advent.today) {
    openDay(advent.today);
    return;
  }
  openCalendar();
});

function openDay(d) {
  state.viewDay = d;
  renderAdventCard(true);
  applyGlobe({ kick: true });
}

function openCalendar() {
  const wrap = $('#doors');
  wrap.textContent = '';
  const seen = store.get('opened', []);
  if (advent.phase === 'espera') {
    $('#calendarNote').textContent = `As portinhas começam a abrir em 1º de dezembro. Faltam ${advent.daysToAdvent} dias.`;
  } else if (unlocked) {
    $('#calendarNote').textContent = 'Toque numa portinha para abrir. Os dias que já passaram ficam guardados aqui.';
  } else {
    $('#calendarNote').textContent = 'No navegador só abre a portinha de hoje. Baixe o app para rever os outros dias.';
  }
  for (let d = 1; d <= 25; d++) {
    const b = document.createElement('button');
    b.className = 'door';
    const future = d > advent.today;
    const scene = SCENES[sceneForDay(d)];
    if (d === 25) {
      b.classList.add('xmas');
      b.innerHTML = `<span>🌟 25 · Natal</span><small>${future ? 'o globo especial' : 'Feliz Natal!'}</small>`;
    } else {
      b.innerHTML = `<span>${d}</span><small>${future ? '🎁' : scene.emoji}</small>`;
    }
    if (future) b.classList.add('future');
    else if (!canUse.day(d)) b.classList.add('locked');
    if (d === advent.today) b.classList.add('today');
    if (seen.includes(d) && !future) b.classList.add('opened');
    if (d === state.viewDay) b.classList.add('viewing');
    b.setAttribute('aria-label', future ? `Dia ${d}, ainda fechado` : `Dia ${d}`);
    b.addEventListener('click', () => {
      if (future) {
        const n = advent.phase === 'espera' ? advent.daysToAdvent + d - 1 : d - advent.today;
        toast(`Essa portinha abre em ${n} ${n === 1 ? 'dia' : 'dias'} 🤫`);
        return;
      }
      if (!canUse.day(d)) {
        $('#dlgCalendar').close();
        openInstall(`Baixe o app para rever o dia ${d} e todo o calendário do Advento.`);
        return;
      }
      $('#dlgCalendar').close();
      openDay(d);
    });
    wrap.appendChild(b);
  }
  $('#dlgCalendar').showModal();
}

/* ---------- Freestyle ---------- */

function chip({ pressed, locked, html, cls = '', label }) {
  const b = document.createElement('button');
  b.className = `chip ${cls}${locked ? ' locked' : ''}`;
  b.setAttribute('aria-pressed', String(pressed));
  if (label) b.setAttribute('aria-label', label + (locked ? ' (bloqueado)' : ''));
  b.innerHTML = html;
  return b;
}

function renderFreestyle() {
  const models = $('#modelChips');
  models.textContent = '';
  for (const id of FREESTYLE_ORDER) {
    const s = SCENES[id];
    const locked = !canUse.model(id);
    const b = chip({
      pressed: id === state.model,
      locked,
      cls: 'model',
      label: s.name,
      html: `<span class="em">${s.emoji}</span><span>${s.name}</span>`,
    });
    b.addEventListener('click', () => {
      if (locked) return openInstall(`Baixe o app para liberar o globo "${s.name}" e todos os outros.`);
      state.model = id;
      store.set('model', id);
      renderFreestyle();
      applyGlobe({ kick: true });
    });
    models.appendChild(b);
  }

  const snows = $('#snowChips');
  snows.textContent = '';
  for (const id of SNOW_ORDER) {
    const s = SNOW_TYPES[id];
    const locked = !canUse.snow(id);
    const b = chip({ pressed: id === state.snow, locked, label: s.name, html: `${s.emoji} ${s.name}` });
    b.addEventListener('click', () => {
      if (locked) return openInstall(`Baixe o app para liberar a neve "${s.name}".`);
      state.snow = id;
      store.set('snow', id);
      renderFreestyle();
      applyGlobe({ kick: true });
    });
    snows.appendChild(b);
  }

  const bases = $('#baseChips');
  bases.textContent = '';
  for (const id of BASE_ORDER) {
    const s = BASES[id];
    const locked = !canUse.base(id);
    const b = chip({
      pressed: id === state.base,
      locked,
      label: `Base ${s.name}`,
      html: `<span class="swatch" style="background:linear-gradient(135deg,${s.stops[1]},${s.stops[2]})"></span>${s.name}`,
    });
    b.addEventListener('click', () => {
      if (locked) return openInstall(`Baixe o app para liberar a base "${s.name}".`);
      state.base = id;
      store.set('base', id);
      renderFreestyle();
      applyGlobe();
    });
    bases.appendChild(b);
  }
}

/* ---------- instalar ---------- */

let deferredPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  if ($('#dlgInstall').open) renderInstallAction();
});

window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  if ($('#dlgInstall').open) $('#dlgInstall').close();
  toast('App instalado! Abra o Globo de Neve pela tela inicial para liberar tudo 🎉', 5000);
});

const IOS_SHARE_ICON = '<svg class="ios-share" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';

function renderInstallAction() {
  const box = $('#installAction');
  box.textContent = '';
  if (deferredPrompt) {
    const b = document.createElement('button');
    b.className = 'btn btn-primary';
    b.textContent = '⬇ Baixar o app';
    b.addEventListener('click', async () => {
      const p = deferredPrompt;
      deferredPrompt = null;
      p.prompt();
      try {
        const { outcome } = await p.userChoice;
        if (outcome === 'accepted') $('#dlgInstall').close();
      } catch { /* ok */ }
      renderInstallAction();
    });
    box.appendChild(b);
    return;
  }
  const ol = document.createElement('ol');
  ol.className = 'steps';
  if (isIOS) {
    ol.innerHTML = `
      <li>Toque em ${IOS_SHARE_ICON} <b>Compartilhar</b> na barra do navegador</li>
      <li>Escolha <b>Adicionar à Tela de Início</b></li>
      <li>Abra o <b>Globo de Neve</b> pelo ícone na tela inicial</li>`;
  } else if (isAndroid) {
    ol.innerHTML = `
      <li>Toque no menu <b>⋮</b> do navegador</li>
      <li>Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b></li>
      <li>Abra o <b>Globo de Neve</b> pelo ícone na tela inicial</li>`;
  } else {
    ol.innerHTML = `
      <li>No navegador, procure a opção <b>Instalar app</b> (ícone na barra de endereço ou no menu)</li>
      <li>No celular, use <b>Adicionar à tela inicial</b></li>
      <li>Abra o <b>Globo de Neve</b> pelo ícone instalado</li>`;
  }
  box.appendChild(ol);
}

function openInstall(reason) {
  if (unlocked) return;
  $('#installReason').textContent = reason || 'Instale o Globo de Neve no seu celular e libere tudo:';
  renderInstallAction();
  if (!$('#dlgInstall').open) $('#dlgInstall').showModal();
}

$('#btnInstall').addEventListener('click', () => openInstall());

/* ---------- compartilhar ---------- */

function appUrl() {
  const base = location.origin + location.pathname.replace(/index\.html$/, '');
  const p = new URLSearchParams();
  p.set('modo', state.mode);
  if (state.mode === 'freestyle') {
    p.set('globo', state.model);
    p.set('neve', state.snow);
    p.set('base', state.base);
  }
  return `${base}?${p.toString()}`;
}

function drawQR(text) {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  const canvas = $('#qr');
  const size = 232 * 2;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const margin = 2;
  const cell = Math.floor(size / (n + margin * 2));
  const offset = Math.floor((size - cell * n) / 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#0b1430';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (qr.isDark(r, c)) ctx.fillRect(offset + c * cell, offset + r * cell, cell, cell);
    }
  }
}

const shareText = 'Balança esse globo de neve comigo! ❄️ Uma mensagem por dia até o Natal.';

$('#btnShare').addEventListener('click', () => {
  const url = appUrl();
  drawQR(url);
  $('#shareUrl').textContent = url;
  $('#btnNativeShare').hidden = !navigator.share;
  $('#dlgShare').showModal();
});

$('#btnNativeShare').addEventListener('click', async () => {
  try {
    await navigator.share({ title: 'Globo de Neve', text: shareText, url: appUrl() });
  } catch { /* cancelado */ }
});

$('#btnCopy').addEventListener('click', async () => {
  const url = appUrl();
  try {
    await navigator.clipboard.writeText(url);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = url;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch { /* ok */ }
    ta.remove();
  }
  toast('Link copiado ✨');
});

/* ---------- dialogs ---------- */

document.querySelectorAll('dialog').forEach((dlg) => {
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg || e.target.closest('[data-close]')) dlg.close();
  });
});

/* ---------- toast ---------- */

let toastTimer;
function toast(msg, ms = 2600) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

/* ---------- movimento e dicas ---------- */

const hint = $('#hint');
let hintHidden = false;
function hideHint() {
  if (hintHidden) return;
  hintHidden = true;
  setTimeout(() => hint.classList.add('hide'), 1200);
}

// Só o iPhone exige um toque para liberar o sensor de movimento.
const needsPermission = isIOS && typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function';

async function requestMotion() {
  try {
    const res = await DeviceMotionEvent.requestPermission();
    if (res === 'granted') {
      globe.enableMotion();
      $('#btnMotion').hidden = true;
      hint.textContent = 'Balance o celular para agitar a neve ✨';
      hint.classList.remove('hide');
      hintHidden = false;
      toast('Pronto! Agora é só balançar 📳');
      store.set('motion', true);
    } else {
      $('#btnMotion').hidden = true;
      toast('Sem problema: toque ou arraste o globo para agitar.');
    }
  } catch {
    $('#btnMotion').hidden = true;
  }
}

if (needsPermission) {
  $('#btnMotion').hidden = false;
  hint.textContent = '';
  $('#btnMotion').addEventListener('click', requestMotion);
  // o primeiro toque no globo também pede a permissão
  $('#globe').addEventListener('click', () => { if (!globe.motionEnabled && !$('#btnMotion').hidden) requestMotion(); });
} else if (isTouch && 'DeviceMotionEvent' in window) {
  globe.enableMotion();
  hint.textContent = 'Balance o celular para agitar a neve ✨';
} else {
  hint.textContent = 'Clique ou arraste o globo para agitar a neve ✨';
}

/* ---------- início ---------- */

if (unlocked) {
  $('#btnInstall').hidden = true;
  $('#unlockedBadge').hidden = false;
  if (!store.get('welcomed', false)) {
    store.set('welcomed', true);
    setTimeout(() => toast('Tudo liberado! Obrigado por baixar 🎉', 3500), 600);
  }
} else {
  $('#btnInstall').hidden = false;
  setTimeout(() => openInstall(), 700);
}

setMode(state.mode);

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => { /* ok */ });
  });
}
