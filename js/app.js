import { SnowGlobe, SNOW_TYPES, BASES, drawThumb } from './globe.js';
import { SCENES, FREESTYLE_ORDER } from './scenes.js';
import { DAYS, WEEKS, weekOf, adventGlobe, adventInfo, sceneForDay, releasedDays } from './advent.js';
import qrcode from './vendor/qrcode.mjs';

/* ---------- o que fica liberado sem instalar ---------- */

const FREE = {
  models: ['boneco', 'arvore'],
  snow: ['neve', 'dourada'],
  base: ['madeira', 'vermelho'],
};

const SNOW_ORDER = ['neve', 'dourada', 'colorida', 'estrelas', 'coracoes'];
const BASE_ORDER = ['madeira', 'vermelho', 'roxo', 'rosa', 'dourado', 'prata', 'azul'];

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
if (SCENES[params.get('globo')]) state.model = params.get('globo');
if (SNOW_TYPES[params.get('neve')] && !SNOW_TYPES[params.get('neve')].hidden) state.snow = params.get('neve');
if (BASES[params.get('base')]) state.base = params.get('base');

// globos do Advento: cada um entra no Freestyle no seu dia
const DAY_OF_SCENE = Object.fromEntries(Object.entries(DAYS).map(([d, v]) => [v.scene, Number(d)]));
const released = new Set(releasedDays(advent).map((d) => DAYS[d].scene));

const canUse = {
  model: (id) => {
    if (!SCENES[id]) return false;
    if (SCENES[id].advent) {
      // no navegador, só o globo do dia; instalado, todos os já liberados
      return released.has(id) && (unlocked || DAY_OF_SCENE[id] === advent.today);
    }
    return unlocked || FREE.models.includes(id);
  },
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

const KEY_ICON = '<span class="lock" aria-hidden="true"><svg width="11" height="11"><use href="#i-key"/></svg></span>';

function renderCandles(d) {
  const box = $('#adventCandles');
  const w = d ? weekOf(d) : -1;
  // 3 roxas, a rosa (3ª semana) e a branca de Cristo
  const colors = ['#6a3d9a', '#6a3d9a', '#e58ab4', '#6a3d9a'];
  const order = [0, 1, 2, 3];
  box.innerHTML = order.map((i) => `<i style="--candle:${colors[i]}" class="${i <= w ? 'lit' : ''}"></i>`).join('')
    + `<i class="christ${w >= 4 ? ' lit' : ''}"></i>`;
}

function renderAdventCard(flip = false) {
  const card = $('#adventCard');
  const d = state.viewDay;
  renderCandles(d);
  if (!d) {
    $('#adventDay').textContent = advent.daysToAdvent;
    $('#adventMonth').textContent = advent.daysToAdvent === 1 ? 'dia' : 'dias';
    $('#adventMeta').textContent = 'Para o Advento começar';
    $('#adventTitle').textContent = 'O Advento está chegando';
    $('#adventText').textContent = 'Preparai o caminho: a cada dia de dezembro, um versículo e um globo novo até o Natal.';
    $('#adventRef').textContent = '';
    $('#btnRead').hidden = true;
  } else {
    const day = DAYS[d];
    const wk = WEEKS[weekOf(d)];
    $('#adventDay').textContent = d;
    $('#adventMonth').textContent = 'dez';
    let meta = d === 25 ? 'Natal · vela de Cristo' : wk.week;
    if (d !== advent.today) meta = `Relendo o dia ${d}`;
    $('#adventMeta').textContent = meta;
    $('#adventTitle').textContent = day.title;
    $('#adventText').textContent = day.verse;
    $('#adventRef').textContent = day.ref;
    $('#btnRead').hidden = false;
    const seen = store.get('opened', []);
    if (!seen.includes(d)) store.set('opened', [...seen, d]);
  }
  card.classList.remove('flip');
  if (flip) {
    void card.offsetWidth;
    card.classList.add('flip');
  }
  $('#btnCalendarLabel').textContent = d && d !== advent.today && advent.today
    ? 'Voltar a hoje'
    : 'Calendário';
}

function openReading(d = state.viewDay) {
  if (!d) return;
  const day = DAYS[d];
  const wk = WEEKS[weekOf(d)];
  $('#readKicker').textContent = d === 25
    ? '25 de dezembro · Vela de Cristo'
    : `${d} de dezembro · ${wk.week}`;
  $('#readTitle').textContent = day.title;
  $('#readVerse').textContent = `“${day.verse}”`;
  $('#readRef').textContent = day.ref;
  $('#readReflection').textContent = day.reflection;
  $('#readPractice').textContent = day.practice;
  $('#dlgReading').showModal();
  $('#dlgReading .sheet-body').scrollTop = 0;
}

$('#btnRead').addEventListener('click', () => openReading());
$('#adventCard').addEventListener('click', () => openReading());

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

function thumbCanvas(sceneId, px) {
  const c = document.createElement('canvas');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = Math.round(px * dpr);
  c.height = Math.round(px * dpr);
  drawThumb(c, sceneId);
  return c;
}

function openCalendar() {
  const wrap = $('#doors');
  wrap.textContent = '';
  const seen = store.get('opened', []);
  if (advent.phase === 'espera') {
    $('#calendarNote').textContent = `As janelinhas começam a abrir em 1º de dezembro. Faltam ${advent.daysToAdvent} dias.`;
  } else if (unlocked) {
    $('#calendarNote').textContent = 'Toque numa janelinha para abrir. Os dias que já passaram ficam guardados aqui.';
  } else {
    $('#calendarNote').textContent = 'No navegador só abre a janelinha de hoje. Baixe o app para rever os outros dias.';
  }
  for (let d = 1; d <= 25; d++) {
    const b = document.createElement('button');
    b.className = 'door';
    const future = d > advent.today;
    const open = !future && seen.includes(d) && canUse.day(d);
    if (d === 25) {
      b.classList.add('xmas');
      b.innerHTML = `<svg width="20" height="20" aria-hidden="true"><use href="#i-star"/></svg><span>25 de dezembro</span><small>${future ? 'globo especial' : 'Feliz Natal'}</small>`;
    } else {
      if (open) b.appendChild(thumbCanvas(sceneForDay(d), 56));
      const n = document.createElement('span');
      n.className = 'n';
      n.textContent = d;
      b.appendChild(n);
    }
    if (future) b.classList.add('future');
    else if (!canUse.day(d)) b.insertAdjacentHTML('beforeend', KEY_ICON);
    if (d === advent.today) b.classList.add('today');
    if (open && d !== 25) b.classList.add('opened');
    if (d === state.viewDay) b.classList.add('viewing');
    b.setAttribute('aria-label', future ? `Dia ${d}, ainda fechado` : `Dia ${d}`);
    b.addEventListener('click', () => {
      if (future) {
        const n = advent.phase === 'espera' ? advent.daysToAdvent + d - 1 : d - advent.today;
        toast(`Essa janelinha abre em ${n} ${n === 1 ? 'dia' : 'dias'}. Sem espiar!`);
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

const SNOW_DOT = {
  neve: '#ffffff',
  dourada: 'radial-gradient(circle at 35% 35%, #fff3c4, #d6a13f)',
  colorida: 'conic-gradient(#c4362b 0 25%, #f2d28a 0 50%, #1e5a3e 0 75%, #4a7fd1 0)',
  estrelas: '#fff3b0',
  coracoes: '#e86a8f',
};

function pick(group, id) {
  group.querySelectorAll('[data-id]').forEach((el) => {
    el.setAttribute('aria-pressed', String(el.dataset.id === id));
  });
}

function chooseModel(id) {
  state.model = id;
  store.set('model', id);
  pick($('#modelChips'), id);
  pick($('#adventChips'), id);
  applyGlobe({ kick: true });
}

function makeItem({ cls, id, locked, label, pressed, onPick }) {
  const b = document.createElement('button');
  b.className = cls + (locked ? ' locked' : '');
  b.dataset.id = id;
  b.setAttribute('aria-pressed', String(pressed));
  b.setAttribute('aria-label', label + (locked ? ' (bloqueado)' : ''));
  b.addEventListener('click', onPick);
  return b;
}

let freestyleBuilt = false;

function renderFreestyle() {
  if (freestyleBuilt) {
    pick($('#modelChips'), state.model);
    pick($('#adventChips'), state.model);
    pick($('#snowChips'), state.snow);
    pick($('#baseChips'), state.base);
    return;
  }
  freestyleBuilt = true;

  const models = $('#modelChips');
  for (const id of FREESTYLE_ORDER) {
    const s = SCENES[id];
    const locked = !canUse.model(id);
    const b = makeItem({
      cls: 'thumb',
      id,
      locked,
      label: s.name,
      pressed: id === state.model,
      onPick: () => {
        if (locked) return openInstall(`Baixe o app para liberar o globo "${s.name}" e todos os outros.`);
        chooseModel(id);
      },
    });
    b.appendChild(thumbCanvas(id, 58));
    b.insertAdjacentHTML('beforeend', `<span>${s.name}</span>${locked ? KEY_ICON : ''}`);
    models.appendChild(b);
  }

  // globos do Advento, liberados um por dia
  const adventRow = $('#adventChips');
  const days = releasedDays(advent);
  for (const d of days) {
    const id = DAYS[d].scene;
    const s = SCENES[id];
    const locked = !canUse.model(id);
    const b = makeItem({
      cls: 'thumb',
      id,
      locked,
      label: `${s.name}, dia ${d}`,
      pressed: id === state.model,
      onPick: () => {
        if (locked) return openInstall(`Baixe o app para guardar o globo "${s.name}" e todos os do Advento no Freestyle.`);
        chooseModel(id);
      },
    });
    b.appendChild(thumbCanvas(id, 58));
    b.insertAdjacentHTML('beforeend', `<span class="day-pill">${d}</span><span>${s.name}</span>${locked ? KEY_ICON : ''}`);
    adventRow.appendChild(b);
  }
  // os próximos aparecem fechados, como janelinhas
  const nextDays = [];
  for (let d = (days[days.length - 1] || 0) + 1; d <= 25 && nextDays.length < 3; d++) nextDays.push(d);
  for (const d of nextDays) {
    const b = document.createElement('button');
    b.className = 'thumb soon';
    b.setAttribute('aria-label', `Globo do dia ${d}, ainda fechado`);
    b.innerHTML = `<span class="soon-disc">${d}</span><span>em breve</span>`;
    b.addEventListener('click', () => {
      const n = d - advent.today;
      toast(n > 0 ? `Esse globo chega em ${n} ${n === 1 ? 'dia' : 'dias'}.` : 'Esse globo chega no Advento.');
    });
    adventRow.appendChild(b);
  }
  $('#adventRowNote').textContent = days.length
    ? `${days.length} de 25`
    : 'a partir de 1º de dezembro';

  const snows = $('#snowChips');
  for (const id of SNOW_ORDER) {
    const s = SNOW_TYPES[id];
    const locked = !canUse.snow(id);
    const b = makeItem({
      cls: 'tag',
      id,
      locked,
      label: `Neve ${s.name}`,
      pressed: id === state.snow,
      onPick: () => {
        if (locked) return openInstall(`Baixe o app para liberar a neve "${s.name}".`);
        state.snow = id;
        store.set('snow', id);
        pick(snows, id);
        applyGlobe({ kick: true });
      },
    });
    b.innerHTML = `<span class="dot" style="background:${SNOW_DOT[id]}"></span>${s.name}${locked ? KEY_ICON : ''}`;
    snows.appendChild(b);
  }

  const bases = $('#baseChips');
  for (const id of BASE_ORDER) {
    const s = BASES[id];
    const locked = !canUse.base(id);
    const b = makeItem({
      cls: 'swatch-btn',
      id,
      locked,
      label: `Base ${s.name}`,
      pressed: id === state.base,
      onPick: () => {
        if (locked) return openInstall(`Baixe o app para liberar a base "${s.name}".`);
        state.base = id;
        store.set('base', id);
        pick(bases, id);
        applyGlobe();
      },
    });
    b.innerHTML = `<span class="disc" style="background:linear-gradient(135deg,${s.stops[1]},${s.stops[2]} 60%,${s.stops[0]})"></span>${s.name}${locked ? KEY_ICON : ''}`;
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
  toast('Instalado! Abra o Globo de Neve pela tela inicial para liberar tudo.', 5000);
});

const IOS_SHARE_ICON = '<svg class="ios-share" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';

function renderInstallAction() {
  const box = $('#installAction');
  box.textContent = '';
  if (deferredPrompt) {
    const b = document.createElement('button');
    b.className = 'ink-btn ink-btn--red';
    b.textContent = 'Baixar o app';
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

const shareText = 'Balança esse globo de neve comigo! Uma mensagem por dia até o Natal.';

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
  toast('Link copiado');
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
const HINT_MOTION = 'Balance para agitar. Incline e a neve escorrega junto.';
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
    // o iPhone pede as duas permissões: movimento (chacoalhar) e orientação (inclinar)
    const asks = [DeviceMotionEvent.requestPermission()];
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      asks.push(DeviceOrientationEvent.requestPermission().catch(() => 'denied'));
    }
    const [res] = await Promise.all(asks);
    if (res === 'granted') {
      globe.enableMotion();
      $('#btnMotion').hidden = true;
      hint.textContent = HINT_MOTION;
      hint.classList.remove('hide');
      hintHidden = false;
      toast('Pronto. Balance ou incline o celular.');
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
  hint.textContent = HINT_MOTION;
} else {
  hint.textContent = 'Clique ou arraste o globo para agitar a neve';
}

/* ---------- início ---------- */

{
  const now = new Date();
  // a temporada de Natal vai até 6 de janeiro, então em janeiro ainda vale o ano anterior
  const year = now.getMonth() === 0 && now.getDate() <= 6 ? now.getFullYear() - 1 : now.getFullYear();
  $('#kicker').textContent = `Natal · ${year}`;
}

if (unlocked) {
  // no app instalado, a tela fica em pé: assim inclinar o celular faz a neve escorregar
  try { screen.orientation?.lock?.('portrait-primary').catch(() => {}); } catch { /* sem suporte */ }
  $('#btnInstall').hidden = true;
  $('#unlockedBadge').hidden = false;
  if (!store.get('welcomed', false)) {
    store.set('welcomed', true);
    setTimeout(() => toast('Tudo liberado. Obrigado por baixar!', 3500), 600);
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
