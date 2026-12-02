// Globos do Advento cristão: um símbolo bíblico por dia.
// Regra do projeto: nenhuma imagem de Cristo nem de Deus. Pessoas aparecem
// só como silhuetas com manto, sem rosto; na manjedoura há apenas luz.
//
// Mesmas unidades de scenes.js: centro do globo em (0,0), raio 1, chão em GROUND.

import {
  SCENES, GROUND, circle, ellipse, rr, line, glow, starPath, pine,
  drawStars, drawMoon, shade, rng,
} from './scenes.js';

const TAU = Math.PI * 2;
const SAND = ['#f3e6c8', '#d8bf92'];

/* ---------- peças reutilizáveis ---------- */

function hills(ctx, color, y = 0.28, amp = 0.08, seed = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-1, 0.7);
  for (let x = -1; x <= 1.001; x += 0.05) {
    ctx.lineTo(x, y + Math.sin(x * 3.1 + seed) * amp + Math.sin(x * 7.3 + seed * 2) * amp * 0.3);
  }
  ctx.lineTo(1, 0.7);
  ctx.closePath();
  ctx.fill();
}

/** Silhueta com manto, sem rosto. */
function person(ctx, x, base, h, robe, { veil = null, staff = false, skin = '#c99a6e', kneel = false, sash = null } = {}) {
  const top = base - h * (kneel ? 0.62 : 0.8);
  const w = h * 0.3;
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.32, top);
  ctx.lineTo(x + w * 0.32, top);
  ctx.quadraticCurveTo(x + w * 0.62, base - h * 0.2, x + w * (kneel ? 0.9 : 0.6), base);
  ctx.lineTo(x - w * (kneel ? 0.5 : 0.6), base);
  ctx.quadraticCurveTo(x - w * 0.62, base - h * 0.2, x - w * 0.32, top);
  ctx.fill();
  if (sash) {
    ctx.fillStyle = sash;
    ctx.fillRect(x - w * 0.42, top + h * 0.18, w * 0.84, h * 0.05);
  }
  const hy = top - h * 0.08;
  circle(ctx, x, hy, h * 0.1, skin);
  if (veil) {
    ctx.fillStyle = veil;
    ctx.beginPath();
    ctx.arc(x, hy, h * 0.125, Math.PI * 0.95, Math.PI * 2.05);
    ctx.lineTo(x + w * 0.42, top + h * 0.14);
    ctx.lineTo(x - w * 0.42, top + h * 0.14);
    ctx.closePath();
    ctx.fill();
  }
  if (staff) {
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = h * 0.04;
    ctx.lineCap = 'round';
    const sx = x + w * 0.7;
    line(ctx, sx, base, sx, top - h * 0.25);
    ctx.beginPath();
    ctx.arc(sx - h * 0.06, top - h * 0.25, h * 0.06, 0, Math.PI, true);
    ctx.stroke();
  }
}

function sheep(ctx, x, base, s = 1, flip = 1, t = 0) {
  ctx.save();
  ctx.translate(x, base);
  ctx.scale(s * flip, s);
  ctx.fillStyle = '#3a3330';
  for (const lx of [-0.05, -0.02, 0.03, 0.06]) ctx.fillRect(lx, -0.045, 0.014, 0.045);
  const bob = Math.sin(t * 2 + x * 9) * 0.004;
  for (const [px, py, r] of [[-0.05, -0.08, 0.04], [0, -0.095, 0.045], [0.05, -0.08, 0.04], [-0.02, -0.06, 0.04], [0.03, -0.06, 0.04]]) {
    circle(ctx, px, py + bob, r, '#fbf7ee');
  }
  ellipse(ctx, 0.095, -0.1 + bob, 0.032, 0.024, '#3a3330', 0.3);
  ellipse(ctx, 0.08, -0.12 + bob, 0.016, 0.008, '#3a3330', -0.6);
  ctx.restore();
}

function donkey(ctx, x, base, s = 1) {
  ctx.save();
  ctx.translate(x, base);
  ctx.scale(s, s);
  const c = '#8d8580';
  ctx.fillStyle = '#6e6762';
  for (const lx of [-0.12, -0.08, 0.07, 0.11]) ctx.fillRect(lx, -0.11, 0.022, 0.11);
  ellipse(ctx, 0, -0.15, 0.16, 0.07, c);
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.moveTo(0.1, -0.18);
  ctx.lineTo(0.17, -0.29);
  ctx.lineTo(0.21, -0.27);
  ctx.lineTo(0.16, -0.14);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 0.21, -0.28, 0.055, 0.03, c, 0.5);
  ellipse(ctx, 0.17, -0.34, 0.012, 0.04, '#6e6762', -0.3);
  ellipse(ctx, 0.195, -0.345, 0.012, 0.04, '#6e6762', 0.1);
  ctx.restore();
}

function camel(ctx, x, base, s = 1, color = '#2b2340') {
  ctx.save();
  ctx.translate(x, base);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  for (const lx of [-0.1, -0.06, 0.06, 0.1]) ctx.fillRect(lx, -0.15, 0.018, 0.15);
  ctx.beginPath();
  ctx.moveTo(-0.14, -0.15);
  ctx.quadraticCurveTo(-0.1, -0.3, -0.02, -0.22);
  ctx.quadraticCurveTo(0.04, -0.32, 0.1, -0.2);
  ctx.quadraticCurveTo(0.14, -0.16, 0.13, -0.14);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0.1, -0.19);
  ctx.quadraticCurveTo(0.2, -0.22, 0.2, -0.33);
  ctx.lineTo(0.25, -0.33);
  ctx.lineTo(0.25, -0.3);
  ctx.lineTo(0.22, -0.3);
  ctx.quadraticCurveTo(0.22, -0.18, 0.13, -0.15);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function palm(ctx, x, base, h, color = '#2f6b3c') {
  ctx.strokeStyle = '#7a5532';
  ctx.lineWidth = h * 0.06;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, base);
  ctx.quadraticCurveTo(x + h * 0.15, base - h * 0.5, x + h * 0.05, base - h);
  ctx.stroke();
  const tx = x + h * 0.05;
  const ty = base - h;
  ctx.strokeStyle = color;
  ctx.lineWidth = h * 0.05;
  for (const a of [-2.6, -2.0, -1.3, -0.7, -0.1, 0.5]) {
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + Math.cos(a) * h * 0.3, ty + Math.sin(a) * h * 0.3 - h * 0.05, tx + Math.cos(a) * h * 0.45, ty + Math.sin(a) * h * 0.2 + h * 0.12);
    ctx.stroke();
  }
}

/** Estrela de Belém: brilho, raios longos e um facho para baixo. */
function bethlehemStar(ctx, x, y, r, t, beam = false) {
  const pulse = 0.8 + 0.2 * Math.sin(t * 2);
  if (beam) {
    const g = ctx.createLinearGradient(x, y, x, GROUND);
    g.addColorStop(0, 'rgba(255,236,170,0.55)');
    g.addColorStop(1, 'rgba(255,236,170,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.2, y);
    ctx.lineTo(x + r * 0.2, y);
    ctx.lineTo(x + r * 1.6, GROUND);
    ctx.lineTo(x - r * 1.6, GROUND);
    ctx.closePath();
    ctx.fill();
  }
  glow(ctx, x, y, r * 4, 'rgba(255,236,170,0.9)', 0.55 * pulse);
  ctx.fillStyle = '#fff4cc';
  starPath(ctx, x, y, r * 2.2, 4, 0.18);
  ctx.fill();
  ctx.fillStyle = '#ffe08a';
  starPath(ctx, x, y, r * 1.2, 4, 0.3, -Math.PI / 4);
  ctx.fill();
  circle(ctx, x, y, r * 0.35, '#ffffff');
}

function candle(ctx, x, base, h, color, t, lit = true) {
  const w = h * 0.22;
  ctx.fillStyle = color;
  ctx.fillRect(x - w / 2, base - h, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(x - w / 2, base - h, w * 0.3, h);
  ctx.strokeStyle = '#2a2a2a';
  ctx.lineWidth = h * 0.02;
  line(ctx, x, base - h, x, base - h - h * 0.07);
  if (!lit) return;
  const f = 1 + Math.sin(t * 11 + x * 30) * 0.08;
  glow(ctx, x, base - h - h * 0.14, h * 0.45, 'rgba(255,200,90,0.9)', 0.6);
  ctx.fillStyle = '#ffb53a';
  ctx.beginPath();
  ctx.ellipse(x, base - h - h * 0.13, h * 0.05, h * 0.11 * f, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.ellipse(x, base - h - h * 0.11, h * 0.025, h * 0.06 * f, 0, 0, TAU);
  ctx.fill();
}

function flatHouse(ctx, x, base, w, h, color, { dome = false, lit = true } = {}, t = 0) {
  ctx.fillStyle = color;
  ctx.fillRect(x - w / 2, base - h, w, h);
  ctx.fillStyle = shade(color, -0.12);
  ctx.fillRect(x - w / 2 - 0.01, base - h - 0.012, w + 0.02, 0.016);
  if (dome) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, base - h, w * 0.32, Math.PI, 0);
    ctx.fill();
  }
  ctx.fillStyle = shade(color, -0.45);
  rr(ctx, x - w * 0.12, base - h * 0.42, w * 0.24, h * 0.42, w * 0.1);
  ctx.fill();
  if (lit) {
    const on = 0.8 + 0.2 * Math.sin(t * 5 + x * 20);
    glow(ctx, x + w * 0.28, base - h * 0.65, w * 0.3, 'rgba(255,200,90,0.9)', 0.5 * on);
    ctx.fillStyle = '#ffd77a';
    rr(ctx, x + w * 0.2, base - h * 0.75, w * 0.16, h * 0.18, w * 0.06);
    ctx.fill();
  }
}

function angel(ctx, x, y, s, t, phase = 0) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 1.6 + phase) * 0.012);
  ctx.scale(s, s);
  glow(ctx, 0, 0, 0.22, 'rgba(255,240,190,0.9)', 0.55);
  const flap = Math.sin(t * 3 + phase) * 0.18;
  ctx.fillStyle = 'rgba(255,250,235,0.92)';
  ctx.save();
  ctx.rotate(-0.5 - flap);
  ellipse(ctx, -0.06, -0.02, 0.09, 0.04, 'rgba(255,250,235,0.92)');
  ctx.restore();
  ctx.save();
  ctx.rotate(0.5 + flap);
  ellipse(ctx, 0.06, -0.02, 0.09, 0.04, 'rgba(255,250,235,0.92)');
  ctx.restore();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-0.025, -0.04);
  ctx.lineTo(0.025, -0.04);
  ctx.lineTo(0.06, 0.12);
  ctx.lineTo(-0.06, 0.12);
  ctx.closePath();
  ctx.fill();
  circle(ctx, 0, -0.065, 0.028, '#f3d9b8');
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 0.008;
  ctx.beginPath();
  ctx.ellipse(0, -0.105, 0.03, 0.009, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function stable(ctx, x, base, w, h) {
  // telhado de palha e estrutura de madeira
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(x - w / 2, base - h, w * 0.06, h);
  ctx.fillRect(x + w / 2 - w * 0.06, base - h, w * 0.06, h);
  ctx.fillStyle = 'rgba(60,35,20,0.35)';
  ctx.fillRect(x - w / 2 + w * 0.06, base - h, w * 0.88, h);
  ctx.fillStyle = '#c99a4a';
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 0.05, base - h + 0.01);
  ctx.lineTo(x, base - h - w * 0.32);
  ctx.lineTo(x + w / 2 + 0.05, base - h + 0.01);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,80,30,0.6)';
  ctx.lineWidth = 0.006;
  for (let i = 1; i < 6; i++) {
    const u = i / 6;
    line(ctx, x - w / 2 - 0.05 + u * (w / 2 + 0.05), base - h + 0.01 - u * w * 0.32, x - w / 2 - 0.05 + u * (w / 2 + 0.05) + 0.03, base - h + 0.03);
  }
}

/** Manjedoura com palha e luz. Só luz: nenhuma figura dentro. */
function manger(ctx, x, base, s, t) {
  const pulse = 0.85 + 0.15 * Math.sin(t * 1.8);
  // raios de luz
  ctx.save();
  ctx.translate(x, base - 0.07 * s);
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI + (i / 11) * Math.PI;
    const g = ctx.createLinearGradient(0, 0, Math.cos(a) * 0.4 * s, Math.sin(a) * 0.4 * s);
    g.addColorStop(0, `rgba(255,236,170,${0.5 * pulse})`);
    g.addColorStop(1, 'rgba(255,236,170,0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 0.025 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 0.4 * s, Math.sin(a) * 0.4 * s);
    ctx.stroke();
  }
  ctx.restore();
  glow(ctx, x, base - 0.08 * s, 0.32 * s, 'rgba(255,236,170,1)', 0.75 * pulse);
  // pés em X
  ctx.strokeStyle = '#6b4226';
  ctx.lineWidth = 0.018 * s;
  ctx.lineCap = 'round';
  line(ctx, x - 0.1 * s, base, x - 0.02 * s, base - 0.08 * s);
  line(ctx, x - 0.02 * s, base, x - 0.1 * s, base - 0.08 * s);
  line(ctx, x + 0.1 * s, base, x + 0.02 * s, base - 0.08 * s);
  line(ctx, x + 0.02 * s, base, x + 0.1 * s, base - 0.08 * s);
  // cocho
  ctx.fillStyle = '#8a5a32';
  ctx.beginPath();
  ctx.moveTo(x - 0.14 * s, base - 0.11 * s);
  ctx.lineTo(x + 0.14 * s, base - 0.11 * s);
  ctx.lineTo(x + 0.1 * s, base - 0.05 * s);
  ctx.lineTo(x - 0.1 * s, base - 0.05 * s);
  ctx.closePath();
  ctx.fill();
  // palha
  ctx.strokeStyle = '#f0c766';
  ctx.lineWidth = 0.007 * s;
  for (let i = 0; i < 9; i++) {
    const px = x - 0.12 * s + i * 0.03 * s;
    line(ctx, px, base - 0.11 * s, px + (i % 2 ? 0.025 : -0.02) * s, base - 0.15 * s);
  }
}

function water(ctx, y, t, colors = ['#4a86c5', '#2c5f99']) {
  const g = ctx.createLinearGradient(0, y, 0, GROUND + 0.1);
  g.addColorStop(0, colors[0]);
  g.addColorStop(1, colors[1]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-1, 0.8);
  for (let x = -1; x <= 1.001; x += 0.05) ctx.lineTo(x, y + Math.sin(x * 9 + t * 1.5) * 0.012);
  ctx.lineTo(1, 0.8);
  ctx.closePath();
  ctx.fill();
}

const DENSE_STARS = (() => {
  const r = rng(42);
  return Array.from({ length: 140 }, () => ({ x: r() * 2 - 1, y: -1 + r() * 1.2, s: 0.003 + r() * 0.009, p: r() * TAU }));
})();

/* ---------- as cenas ---------- */

const SCENES_ADVENT = {
  criacao: {
    name: 'A Criação',
    sky: ['#1a2a6c', '#f6c873'],
    back: (ctx, t) => {
      drawStars(ctx, t, 0.6);
      glow(ctx, -0.45, -0.25, 0.5, 'rgba(255,220,120,1)', 0.6);
      circle(ctx, -0.45, -0.25, 0.13, '#ffd45a');
      drawMoon(ctx, 0.5, -0.55, 0.07);
      hills(ctx, '#3f8a4f', 0.3, 0.07, 1);
    },
    draw: (ctx, t) => {
      pine(ctx, 0.35, GROUND + 0.02, 0.36, '#2f7a45', false);
      // flores
      for (const [x, c] of [[-0.3, '#ff6b6b'], [-0.18, '#ffd24d'], [-0.05, '#ff8ad8'], [0.12, '#ffffff']]) {
        ctx.strokeStyle = '#2f7a45';
        ctx.lineWidth = 0.008;
        line(ctx, x, GROUND, x, GROUND - 0.08);
        for (let k = 0; k < 5; k++) circle(ctx, x + Math.cos(k * 1.26) * 0.018, GROUND - 0.09 + Math.sin(k * 1.26) * 0.018, 0.013, c);
        circle(ctx, x, GROUND - 0.09, 0.01, '#f2a33a');
      }
      // pássaros
      ctx.strokeStyle = '#2b2b2b';
      ctx.lineWidth = 0.01;
      for (let i = 0; i < 3; i++) {
        const bx = -0.1 + i * 0.16 + Math.sin(t * 0.5 + i) * 0.03;
        const by = -0.35 - i * 0.06;
        const f = Math.sin(t * 6 + i) * 0.02;
        ctx.beginPath();
        ctx.moveTo(bx - 0.04, by - f);
        ctx.quadraticCurveTo(bx - 0.02, by - 0.02, bx, by);
        ctx.quadraticCurveTo(bx + 0.02, by - 0.02, bx + 0.04, by - f);
        ctx.stroke();
      }
    },
  },
  promessa: {
    name: 'A Promessa',
    sky: ['#2c5c4a', '#cfe8c9'],
    back: (ctx) => hills(ctx, '#5f9e6e', 0.32, 0.05, 2),
    draw: (ctx, t) => {
      ellipse(ctx, 0, GROUND + 0.006, 0.3, 0.04, 'rgba(40,60,40,0.25)');
      ctx.fillStyle = '#6b4226';
      ctx.fillRect(-0.035, 0.05, 0.07, 0.48);
      for (const [x, y, r] of [[0, -0.12, 0.26], [-0.2, 0.0, 0.17], [0.2, 0.0, 0.17], [0, 0.06, 0.18]]) circle(ctx, x, y, r, '#2f7a45');
      circle(ctx, -0.07, -0.2, 0.1, '#3b9156');
      const fruits = [[-0.15, -0.05], [0.12, -0.15], [0.2, 0.05], [-0.05, 0.08], [0.02, -0.28], [-0.25, 0.06]];
      fruits.forEach(([x, y], i) => {
        circle(ctx, x, y + Math.sin(t * 1.5 + i) * 0.004, 0.028, '#d8343a');
        circle(ctx, x - 0.008, y - 0.01, 0.007, 'rgba(255,255,255,0.6)');
      });
      // a serpente no chão, enrolada
      ctx.strokeStyle = '#4b6b2a';
      ctx.lineWidth = 0.022;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0.18, GROUND - 0.01);
      ctx.bezierCurveTo(0.26, GROUND - 0.05, 0.3, GROUND + 0.01, 0.38, GROUND - 0.03);
      ctx.stroke();
      ellipse(ctx, 0.39, GROUND - 0.035, 0.022, 0.015, '#4b6b2a');
      // broto de esperança
      ctx.strokeStyle = '#3b9156';
      ctx.lineWidth = 0.01;
      line(ctx, -0.3, GROUND, -0.3, GROUND - 0.08);
      ellipse(ctx, -0.32, GROUND - 0.08, 0.025, 0.012, '#5fc26e', -0.5);
      ellipse(ctx, -0.28, GROUND - 0.09, 0.025, 0.012, '#5fc26e', 0.5);
    },
  },
  arca: {
    name: 'Arca de Noé',
    sky: ['#6aa6d8', '#e8f2fb'],
    ground: ['#4a86c5', '#2c5f99'],
    back: (ctx) => {
      const colors = ['#e94b4b', '#f59a3a', '#f7d64a', '#5cc46a', '#4a9be0', '#7a5ad8'];
      ctx.lineWidth = 0.035;
      colors.forEach((c, i) => {
        ctx.strokeStyle = c;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(0, 0.35, 0.78 - i * 0.035, Math.PI, 0);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
      ellipse(ctx, -0.55, -0.45, 0.16, 0.05, 'rgba(255,255,255,0.85)');
      ellipse(ctx, 0.5, -0.55, 0.13, 0.045, 'rgba(255,255,255,0.85)');
    },
    draw: (ctx, t) => {
      water(ctx, 0.36, t);
      const bob = Math.sin(t * 1.4) * 0.012;
      ctx.save();
      ctx.translate(0, bob);
      ctx.fillStyle = '#8a5a32';
      ctx.beginPath();
      ctx.moveTo(-0.38, 0.22);
      ctx.lineTo(0.38, 0.22);
      ctx.lineTo(0.3, 0.38);
      ctx.lineTo(-0.3, 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(50,25,10,0.4)';
      ctx.lineWidth = 0.006;
      line(ctx, -0.35, 0.27, 0.35, 0.27);
      line(ctx, -0.33, 0.32, 0.33, 0.32);
      ctx.fillStyle = '#a8713f';
      ctx.fillRect(-0.2, 0.08, 0.4, 0.14);
      ctx.fillStyle = '#6b3d1f';
      ctx.beginPath();
      ctx.moveTo(-0.24, 0.09);
      ctx.lineTo(0, -0.02);
      ctx.lineTo(0.24, 0.09);
      ctx.closePath();
      ctx.fill();
      for (const wx of [-0.13, -0.02, 0.09]) {
        ctx.fillStyle = '#ffd77a';
        ctx.fillRect(wx, 0.12, 0.05, 0.05);
      }
      ctx.restore();
      // pomba com o ramo
      const dx = 0.32 + Math.sin(t * 0.7) * 0.05;
      const dy = -0.2 + Math.cos(t * 0.9) * 0.03;
      ellipse(ctx, dx, dy, 0.04, 0.022, '#ffffff');
      const f = Math.sin(t * 7) * 0.4;
      ellipse(ctx, dx - 0.01, dy - 0.02, 0.035, 0.012, '#ffffff', -0.6 + f);
      circle(ctx, dx + 0.035, dy - 0.012, 0.014, '#ffffff');
      ctx.strokeStyle = '#3b9156';
      ctx.lineWidth = 0.006;
      line(ctx, dx + 0.045, dy - 0.005, dx + 0.075, dy + 0.01);
      ellipse(ctx, dx + 0.068, dy + 0.012, 0.012, 0.006, '#5fc26e', 0.4);
    },
  },
  estrelas: {
    name: 'Estrelas de Abraão',
    sky: ['#060a24', '#1c2b5e'],
    ground: SAND,
    back: (ctx, t) => {
      ctx.fillStyle = '#ffffff';
      for (const st of DENSE_STARS) {
        ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.2 + st.p));
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.s, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      hills(ctx, '#2a2448', 0.34, 0.04, 3);
    },
    draw: (ctx, t) => {
      palm(ctx, 0.42, GROUND + 0.02, 0.42);
      // tenda
      ctx.fillStyle = '#b5764a';
      ctx.beginPath();
      ctx.moveTo(-0.36, GROUND);
      ctx.lineTo(-0.12, 0.2);
      ctx.lineTo(0.14, GROUND);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#8a5434';
      ctx.beginPath();
      ctx.moveTo(-0.12, 0.2);
      ctx.lineTo(0.14, GROUND);
      ctx.lineTo(0.02, GROUND);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3a2214';
      ctx.beginPath();
      ctx.moveTo(-0.12, 0.36);
      ctx.lineTo(-0.06, GROUND);
      ctx.lineTo(-0.18, GROUND);
      ctx.closePath();
      ctx.fill();
      // fogueira
      glow(ctx, 0.22, GROUND - 0.03, 0.12, 'rgba(255,150,60,0.9)', 0.55 + 0.1 * Math.sin(t * 9));
      ctx.fillStyle = '#ffb43a';
      ctx.beginPath();
      ctx.moveTo(0.19, GROUND);
      ctx.quadraticCurveTo(0.22 + Math.sin(t * 8) * 0.01, GROUND - 0.09, 0.25, GROUND);
      ctx.closePath();
      ctx.fill();
      person(ctx, 0.05, GROUND, 0.22, '#5a4a7a', { skin: '#a8754e', staff: true });
    },
  },
  escada: {
    name: 'Escada de Jacó',
    sky: ['#0d1440', '#3b3f86'],
    ground: SAND,
    back: (ctx, t) => {
      drawStars(ctx, t);
      glow(ctx, 0.15, -0.75, 0.5, 'rgba(255,236,170,1)', 0.45);
    },
    draw: (ctx, t) => {
      // escada de luz subindo
      const g = ctx.createLinearGradient(0, GROUND, 0, -0.9);
      g.addColorStop(0, 'rgba(255,220,130,0.95)');
      g.addColorStop(1, 'rgba(255,240,200,0.1)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 0.018;
      line(ctx, -0.12, GROUND - 0.02, 0.06, -0.9);
      line(ctx, 0.06, GROUND - 0.02, 0.24, -0.9);
      for (let i = 1; i < 12; i++) {
        const u = i / 12;
        const y = GROUND - 0.02 - u * (GROUND + 0.88);
        line(ctx, -0.12 + u * 0.18, y, 0.06 + u * 0.18, y);
      }
      angel(ctx, 0.05, -0.05, 0.75, t, 0);
      angel(ctx, 0.15, -0.5, 0.6, t, 2);
      // Jacó dormindo sobre a pedra
      ellipse(ctx, -0.3, GROUND - 0.02, 0.06, 0.035, '#8b8478');
      ellipse(ctx, -0.18, GROUND - 0.02, 0.15, 0.035, '#6a5a8a');
      circle(ctx, -0.3, GROUND - 0.06, 0.03, '#a8754e');
    },
  },
  tunica: {
    name: 'Túnica de José',
    sky: ['#f0a35a', '#fbe3b0'],
    ground: SAND,
    back: (ctx) => {
      glow(ctx, 0.45, -0.3, 0.4, 'rgba(255,240,200,1)', 0.6);
      circle(ctx, 0.45, -0.3, 0.1, '#fff2c2');
      ctx.fillStyle = '#d9b47a';
      for (const [x, w, h] of [[-0.55, 0.36, 0.34], [-0.15, 0.24, 0.22]]) {
        ctx.beginPath();
        ctx.moveTo(x - w / 2, 0.36);
        ctx.lineTo(x, 0.36 - h);
        ctx.lineTo(x + w / 2, 0.36);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(140,100,50,0.25)';
      ctx.beginPath();
      ctx.moveTo(-0.55, 0.02);
      ctx.lineTo(-0.37, 0.36);
      ctx.lineTo(-0.55, 0.36);
      ctx.closePath();
      ctx.fill();
    },
    draw: (ctx, t) => {
      palm(ctx, -0.45, GROUND + 0.02, 0.4);
      // suporte e túnica colorida
      ctx.strokeStyle = '#6b4226';
      ctx.lineWidth = 0.02;
      line(ctx, 0.1, GROUND, 0.1, -0.12);
      line(ctx, -0.08, -0.1, 0.28, -0.1);
      const sway = Math.sin(t * 1.3) * 0.03;
      const colors = ['#e94b4b', '#f59a3a', '#f7d64a', '#5cc46a', '#4a9be0', '#7a5ad8', '#e94b4b'];
      ctx.save();
      ctx.translate(0.1, -0.1);
      ctx.rotate(sway);
      ctx.beginPath();
      ctx.moveTo(-0.08, 0);
      ctx.lineTo(0.08, 0);
      ctx.lineTo(0.2, 0.08);
      ctx.lineTo(0.16, 0.13);
      ctx.lineTo(0.1, 0.1);
      ctx.lineTo(0.13, 0.48);
      ctx.lineTo(-0.13, 0.48);
      ctx.lineTo(-0.1, 0.1);
      ctx.lineTo(-0.16, 0.13);
      ctx.lineTo(-0.2, 0.08);
      ctx.closePath();
      ctx.save();
      ctx.clip();
      colors.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(-0.25, i * 0.07, 0.5, 0.07);
      });
      ctx.restore();
      ctx.restore();
    },
  },
  mar: {
    name: 'Caminho no Mar',
    sky: ['#24345e', '#8ab0d8'],
    ground: SAND,
    back: (ctx) => {
      ellipse(ctx, -0.4, -0.5, 0.2, 0.06, 'rgba(255,255,255,0.4)');
    },
    draw: (ctx, t) => {
      // paredes de água
      for (const side of [-1, 1]) {
        const g = ctx.createLinearGradient(side * 0.1, 0, side * 1, 0);
        g.addColorStop(0, '#9ccbf0');
        g.addColorStop(0.4, '#3d7cc0');
        g.addColorStop(1, '#1d4f8a');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(side * 0.12, GROUND);
        for (let y = GROUND; y >= -0.2; y -= 0.04) {
          ctx.lineTo(side * (0.12 + Math.sin(y * 18 + t * 2) * 0.012 + (GROUND - y) * 0.04), y);
        }
        ctx.lineTo(side * 1, -0.2);
        ctx.lineTo(side * 1, GROUND);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        for (let i = 0; i < 6; i++) {
          circle(ctx, side * (0.18 + i * 0.12), -0.2 + Math.sin(t * 2 + i) * 0.01, 0.03, 'rgba(255,255,255,0.7)');
        }
      }
      // caminho seco com pegadas
      ctx.fillStyle = 'rgba(120,90,50,0.35)';
      for (let i = 0; i < 5; i++) {
        ellipse(ctx, (i % 2 ? 0.02 : -0.02), GROUND - 0.02 - i * 0.045, 0.012, 0.007, 'rgba(120,90,50,0.35)');
      }
    },
  },
  trigo: {
    name: 'Campo de Rute',
    sky: ['#f3b65a', '#fbe8bf'],
    ground: ['#e9c66a', '#c9a24a'],
    back: (ctx) => {
      glow(ctx, -0.4, -0.3, 0.45, 'rgba(255,240,200,1)', 0.6);
      circle(ctx, -0.4, -0.3, 0.11, '#fff2c2');
      hills(ctx, '#d6a84a', 0.3, 0.05, 4);
    },
    draw: (ctx, t) => {
      const wheat = (x, h, ph) => {
        const sway = Math.sin(t * 1.5 + ph) * 0.03;
        ctx.strokeStyle = '#a87a2a';
        ctx.lineWidth = 0.008;
        ctx.beginPath();
        ctx.moveTo(x, GROUND);
        ctx.quadraticCurveTo(x, GROUND - h * 0.6, x + sway, GROUND - h);
        ctx.stroke();
        for (let k = 0; k < 6; k++) {
          const yy = GROUND - h + k * 0.022;
          ellipse(ctx, x + sway - 0.012, yy, 0.012, 0.007, '#e0a93a', -0.6);
          ellipse(ctx, x + sway + 0.012, yy, 0.012, 0.007, '#e0a93a', 0.6);
        }
      };
      for (let i = 0; i < 16; i++) wheat(-0.6 + i * 0.08, 0.22 + (i % 3) * 0.05, i);
      // feixe amarrado
      ctx.save();
      ctx.translate(0.05, GROUND);
      for (let i = -4; i <= 4; i++) {
        ctx.strokeStyle = '#c99a3a';
        ctx.lineWidth = 0.012;
        line(ctx, i * 0.008, 0, i * 0.03, -0.32);
        ellipse(ctx, i * 0.03, -0.34, 0.016, 0.035, '#e0a93a', i * 0.08);
      }
      ctx.fillStyle = '#7a4a22';
      ctx.fillRect(-0.06, -0.15, 0.12, 0.025);
      ctx.restore();
      person(ctx, -0.25, GROUND, 0.3, '#7a3b5a', { veil: '#e8d2b0', skin: '#b07a52' });
    },
  },
  pastor: {
    name: 'Davi, o Pastor',
    sky: ['#7fb2e5', '#e4f0d8'],
    ground: ['#d7ead0', '#a9c79c'],
    back: (ctx) => {
      hills(ctx, '#7db37a', 0.25, 0.08, 5);
      hills(ctx, '#5f9e5c', 0.36, 0.05, 6);
    },
    draw: (ctx, t) => {
      sheep(ctx, -0.32, GROUND, 1.1, 1, t);
      sheep(ctx, 0.36, GROUND + 0.01, 1, -1, t);
      sheep(ctx, 0.18, GROUND + 0.02, 0.8, -1, t);
      person(ctx, -0.02, GROUND, 0.42, '#c47a3a', { skin: '#b07a52', staff: true, sash: '#7a4a22' });
      // harpa
      ctx.save();
      ctx.translate(-0.16, GROUND - 0.02);
      ctx.strokeStyle = '#b5862f';
      ctx.lineWidth = 0.014;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-0.08, -0.12, 0, -0.2);
      ctx.lineTo(0.08, -0.18);
      ctx.quadraticCurveTo(0.05, -0.08, 0, 0);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,240,200,0.9)';
      ctx.lineWidth = 0.003;
      for (let i = 1; i < 5; i++) line(ctx, -0.035 + i * 0.012, -0.03 - i * 0.008, 0.005 + i * 0.012, -0.18);
      ctx.restore();
    },
  },
  profecia: {
    name: 'A Profecia',
    sky: ['#3a2a5e', '#9a7ab8'],
    back: (ctx, t) => drawStars(ctx, t, 0.7),
    draw: (ctx, t) => {
      // mesa com o rolo e a lamparina
      ctx.fillStyle = '#6b4226';
      ctx.fillRect(-0.4, 0.3, 0.8, 0.04);
      ctx.fillRect(-0.35, 0.34, 0.04, 0.19);
      ctx.fillRect(0.31, 0.34, 0.04, 0.19);
      // rolo aberto
      ctx.fillStyle = '#f2e2bd';
      ctx.fillRect(-0.28, 0.13, 0.4, 0.17);
      for (const rx of [-0.3, 0.14]) {
        ctx.fillStyle = '#d8c08e';
        ctx.fillRect(rx, 0.11, 0.04, 0.21);
        ctx.fillStyle = '#7a4a22';
        ctx.fillRect(rx + 0.012, 0.08, 0.016, 0.27);
      }
      ctx.strokeStyle = 'rgba(80,50,30,0.55)';
      ctx.lineWidth = 0.005;
      for (let i = 0; i < 6; i++) line(ctx, -0.24, 0.16 + i * 0.022, 0.08 - (i % 2) * 0.05, 0.16 + i * 0.022);
      // lamparina
      const lx = 0.26;
      ctx.fillStyle = '#b5762f';
      ctx.beginPath();
      ctx.ellipse(lx, 0.28, 0.06, 0.025, 0, 0, TAU);
      ctx.fill();
      glow(ctx, lx + 0.05, 0.22, 0.2, 'rgba(255,200,90,0.9)', 0.6 + 0.1 * Math.sin(t * 9));
      ctx.fillStyle = '#ffb53a';
      ctx.beginPath();
      ctx.ellipse(lx + 0.055, 0.235, 0.014, 0.03, 0.2, 0, TAU);
      ctx.fill();
    },
  },
  tronco: {
    name: 'Tronco de Jessé',
    sky: ['#5e8fc8', '#dceaf6'],
    back: (ctx) => hills(ctx, '#a6c5e0', 0.3, 0.05, 7),
    draw: (ctx, t) => {
      ellipse(ctx, 0, GROUND + 0.005, 0.26, 0.04, 'rgba(40,50,70,0.25)');
      // raízes e toco
      ctx.fillStyle = '#6b4226';
      ctx.beginPath();
      ctx.moveTo(-0.22, GROUND);
      ctx.quadraticCurveTo(-0.14, GROUND - 0.04, -0.12, 0.22);
      ctx.lineTo(0.12, 0.22);
      ctx.quadraticCurveTo(0.14, GROUND - 0.04, 0.22, GROUND);
      ctx.closePath();
      ctx.fill();
      ellipse(ctx, 0, 0.22, 0.12, 0.035, '#c99a6a');
      ctx.strokeStyle = 'rgba(107,66,38,0.6)';
      ctx.lineWidth = 0.005;
      for (const r of [0.03, 0.06, 0.09]) {
        ctx.beginPath();
        ctx.ellipse(0, 0.22, r, r * 0.3, 0, 0, TAU);
        ctx.stroke();
      }
      // o broto
      const grow = 1 + Math.sin(t * 0.8) * 0.03;
      ctx.save();
      ctx.translate(0.04, 0.21);
      ctx.scale(grow, grow);
      ctx.strokeStyle = '#3b9156';
      ctx.lineWidth = 0.016;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(0.04, -0.12, 0, -0.26);
      ctx.stroke();
      for (const [y, d] of [[-0.08, 1], [-0.15, -1], [-0.21, 1]]) {
        ellipse(ctx, d * 0.045, y, 0.045, 0.02, '#5fc26e', d * 0.5);
      }
      glow(ctx, 0, -0.3, 0.12, 'rgba(255,240,200,1)', 0.6);
      for (let k = 0; k < 5; k++) {
        const a = k * 1.256 - Math.PI / 2;
        ellipse(ctx, Math.cos(a) * 0.025, -0.3 + Math.sin(a) * 0.025, 0.022, 0.012, '#ffffff', a);
      }
      circle(ctx, 0, -0.3, 0.012, '#f2c14e');
      ctx.restore();
    },
  },
  lobo: {
    name: 'O Lobo e o Cordeiro',
    sky: ['#8cc0e8', '#eef6e4'],
    ground: ['#e3f0da', '#b6d1a8'],
    back: (ctx) => {
      glow(ctx, 0.5, -0.45, 0.4, 'rgba(255,255,230,1)', 0.5);
      hills(ctx, '#9cc78f', 0.3, 0.06, 8);
    },
    draw: (ctx, t) => {
      ellipse(ctx, 0, GROUND + 0.005, 0.4, 0.04, 'rgba(40,60,40,0.2)');
      // lobo deitado
      ctx.save();
      ctx.translate(-0.14, GROUND);
      const breathe = 1 + Math.sin(t * 1.5) * 0.02;
      ctx.scale(1, breathe);
      ellipse(ctx, 0, -0.06, 0.2, 0.06, '#7d8691');
      ellipse(ctx, 0.04, -0.035, 0.14, 0.03, '#c9ced4');
      ctx.fillStyle = '#7d8691';
      ctx.beginPath();
      ctx.moveTo(-0.2, -0.06);
      ctx.quadraticCurveTo(-0.32, -0.04, -0.3, 0);
      ctx.quadraticCurveTo(-0.24, -0.02, -0.18, -0.03);
      ctx.closePath();
      ctx.fill();
      ellipse(ctx, 0.2, -0.08, 0.07, 0.05, '#7d8691');
      ctx.beginPath();
      ctx.moveTo(0.24, -0.09);
      ctx.lineTo(0.33, -0.06);
      ctx.lineTo(0.24, -0.05);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0.17, -0.12);
      ctx.lineTo(0.18, -0.17);
      ctx.lineTo(0.21, -0.12);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#2b2b2b';
      ctx.lineWidth = 0.006;
      ctx.beginPath();
      ctx.arc(0.22, -0.09, 0.012, 0.2, Math.PI - 0.2);
      ctx.stroke();
      circle(ctx, 0.33, -0.06, 0.008, '#2b2b2b');
      ctx.restore();
      // cordeiro aconchegado
      sheep(ctx, 0.2, GROUND - 0.005, 0.9, -1, t * 0.3);
      // coração
      const hy = -0.08 + Math.sin(t * 1.2) * 0.02;
      ctx.fillStyle = 'rgba(232,90,120,0.85)';
      ctx.beginPath();
      ctx.moveTo(0.05, hy + 0.03);
      ctx.bezierCurveTo(-0.01, hy - 0.01, 0.01, hy - 0.05, 0.05, hy - 0.02);
      ctx.bezierCurveTo(0.09, hy - 0.05, 0.11, hy - 0.01, 0.05, hy + 0.03);
      ctx.fill();
    },
  },
  belem: {
    name: 'Belém',
    sky: ['#0c1638', '#2f4a86'],
    ground: SAND,
    back: (ctx, t) => {
      drawStars(ctx, t);
      bethlehemStar(ctx, 0.05, -0.55, 0.05, t);
      hills(ctx, '#2a3558', 0.3, 0.05, 9);
    },
    draw: (ctx, t) => {
      flatHouse(ctx, -0.36, GROUND + 0.01, 0.2, 0.18, '#e4cfa4', {}, t);
      flatHouse(ctx, 0.0, GROUND + 0.01, 0.24, 0.26, '#f1dfb8', { dome: true }, t);
      flatHouse(ctx, 0.34, GROUND + 0.01, 0.2, 0.16, '#d9bf8e', {}, t);
      palm(ctx, 0.52, GROUND + 0.04, 0.3);
      palm(ctx, -0.55, GROUND + 0.04, 0.28);
    },
  },
  deserto: {
    name: 'Voz no Deserto',
    sky: ['#e98a4a', '#fbd99a'],
    ground: SAND,
    back: (ctx) => {
      glow(ctx, 0, -0.1, 0.5, 'rgba(255,230,170,1)', 0.6);
      circle(ctx, 0, -0.1, 0.12, '#fff0c2');
      hills(ctx, '#d79a5a', 0.26, 0.07, 10);
      hills(ctx, '#e8b778', 0.36, 0.04, 11);
    },
    draw: (ctx) => {
      // rio Jordão serpenteando
      ctx.strokeStyle = '#4a9be0';
      ctx.lineWidth = 0.05;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-0.7, GROUND + 0.04);
      ctx.bezierCurveTo(-0.4, GROUND - 0.06, -0.1, GROUND + 0.06, 0.2, GROUND - 0.02);
      ctx.stroke();
      // caminho reto preparado
      ctx.fillStyle = 'rgba(160,110,60,0.35)';
      ctx.beginPath();
      ctx.moveTo(0.1, GROUND + 0.04);
      ctx.lineTo(0.5, GROUND + 0.04);
      ctx.lineTo(0.06, 0.3);
      ctx.lineTo(0.02, 0.3);
      ctx.closePath();
      ctx.fill();
      palm(ctx, -0.42, GROUND, 0.36);
      person(ctx, 0.35, GROUND, 0.34, '#7a5a3a', { skin: '#a8754e', staff: true, sash: '#4a3222' });
    },
  },
  anunciacao: {
    name: 'O Sim de Maria',
    sky: ['#3d4f8f', '#a9b8e0'],
    back: (ctx) => {
      // janela em arco com luz entrando
      ctx.fillStyle = '#f6efe0';
      ctx.fillRect(-1, -1, 2, 2);
      ctx.fillStyle = '#9fb6e8';
      ctx.beginPath();
      ctx.moveTo(-0.45, 0.25);
      ctx.lineTo(-0.45, -0.3);
      ctx.arc(-0.25, -0.3, 0.2, Math.PI, 0);
      ctx.lineTo(-0.05, 0.25);
      ctx.closePath();
      ctx.fill();
      const g = ctx.createLinearGradient(-0.25, -0.3, 0.3, 0.5);
      g.addColorStop(0, 'rgba(255,236,170,0.75)');
      g.addColorStop(1, 'rgba(255,236,170,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-0.45, -0.3);
      ctx.lineTo(-0.05, -0.45);
      ctx.lineTo(0.7, 0.5);
      ctx.lineTo(0.0, 0.5);
      ctx.closePath();
      ctx.fill();
    },
    draw: (ctx, t) => {
      // vaso com lírios
      ctx.fillStyle = '#5a7ab8';
      ctx.beginPath();
      ctx.moveTo(0.18, GROUND);
      ctx.quadraticCurveTo(0.1, 0.38, 0.17, 0.3);
      ctx.lineTo(0.31, 0.3);
      ctx.quadraticCurveTo(0.38, 0.38, 0.3, GROUND);
      ctx.closePath();
      ctx.fill();
      for (const [dx, h, ph] of [[-0.04, 0.32, 0], [0.02, 0.4, 1], [0.07, 0.3, 2]]) {
        const sx = 0.24 + dx + Math.sin(t + ph) * 0.01;
        ctx.strokeStyle = '#3b9156';
        ctx.lineWidth = 0.01;
        line(ctx, 0.24 + dx * 0.3, 0.3, sx, 0.3 - h);
        for (let k = 0; k < 3; k++) {
          const a = -Math.PI / 2 + (k - 1) * 0.7;
          ellipse(ctx, sx + Math.cos(a) * 0.03, 0.3 - h + Math.sin(a) * 0.03, 0.035, 0.014, '#ffffff', a);
        }
        circle(ctx, sx, 0.3 - h, 0.01, '#f2c14e');
      }
      person(ctx, -0.18, GROUND, 0.4, '#3d6bb5', { veil: '#e8eef8', skin: '#c99a6e', kneel: true });
    },
  },
  cantico: {
    name: 'O Cântico de Maria',
    sky: ['#7a3d6e', '#e7b8c9'],
    back: (ctx, t) => {
      drawStars(ctx, t, 0.4);
      hills(ctx, '#b8789a', 0.32, 0.05, 12);
    },
    draw: (ctx, t) => {
      // notas musicais subindo
      ctx.fillStyle = '#fff4dc';
      ctx.strokeStyle = '#fff4dc';
      ctx.lineWidth = 0.008;
      for (let i = 0; i < 6; i++) {
        const ph = (t * 0.15 + i / 6) % 1;
        const x = -0.35 + i * 0.14 + Math.sin(ph * 6 + i) * 0.04;
        const y = 0.2 - ph * 0.8;
        ctx.globalAlpha = Math.sin(ph * Math.PI);
        ellipse(ctx, x, y, 0.025, 0.018, '#fff4dc', -0.4);
        line(ctx, x + 0.022, y, x + 0.022, y - 0.09);
        if (i % 2) line(ctx, x + 0.022, y - 0.09, x + 0.06, y - 0.07);
      }
      ctx.globalAlpha = 1;
      person(ctx, 0, GROUND, 0.44, '#3d6bb5', { veil: '#e8eef8', skin: '#c99a6e' });
      // flores no chão
      for (const [x, c] of [[-0.32, '#ff8ad8'], [-0.22, '#ffffff'], [0.24, '#ffd24d'], [0.34, '#ff8ad8']]) {
        ctx.strokeStyle = '#3b9156';
        ctx.lineWidth = 0.007;
        line(ctx, x, GROUND, x, GROUND - 0.07);
        circle(ctx, x, GROUND - 0.08, 0.02, c);
      }
    },
  },
  sonho: {
    name: 'O Sonho de José',
    sky: ['#0d1a40', '#2c3f78'],
    back: (ctx, t) => {
      drawStars(ctx, t);
      drawMoon(ctx, -0.45, -0.5, 0.08);
    },
    draw: (ctx, t) => {
      // bancada de carpinteiro
      ctx.fillStyle = '#8a5a32';
      ctx.fillRect(-0.05, 0.3, 0.5, 0.05);
      ctx.fillRect(0.0, 0.35, 0.04, 0.18);
      ctx.fillRect(0.38, 0.35, 0.04, 0.18);
      // serrote e martelo
      ctx.fillStyle = '#c9ced4';
      ctx.beginPath();
      ctx.moveTo(0.05, 0.3);
      ctx.lineTo(0.23, 0.3);
      ctx.lineTo(0.05, 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#6b4226';
      ctx.fillRect(0.22, 0.27, 0.05, 0.03);
      ctx.fillRect(0.3, 0.24, 0.1, 0.014);
      ctx.fillStyle = '#5a5a66';
      ctx.fillRect(0.38, 0.22, 0.03, 0.05);
      // José dormindo
      ellipse(ctx, -0.32, GROUND - 0.03, 0.2, 0.045, '#8a6a3a');
      circle(ctx, -0.5, GROUND - 0.06, 0.035, '#a8754e');
      // "zzz" de estrelinhas e um anjo no sonho
      angel(ctx, -0.28, -0.08, 0.8, t, 1);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      for (let i = 0; i < 3; i++) {
        const ph = (t * 0.4 + i / 3) % 1;
        starPath(ctx, -0.45 + ph * 0.1, 0.35 - ph * 0.3, 0.012 + ph * 0.01, 4, 0.4);
        ctx.fill();
      }
    },
  },
  emanuel: {
    name: 'Deus Conosco',
    sky: ['#1a2350', '#46508f'],
    back: (ctx, t) => drawStars(ctx, t, 0.6),
    draw: (ctx, t) => {
      // casa simples com a porta aberta e lanterna acesa
      flatHouse(ctx, -0.12, GROUND + 0.01, 0.42, 0.36, '#e9d6ae', { lit: true }, t);
      // lanterna pendurada
      const lx = 0.25;
      ctx.strokeStyle = '#3a2a1a';
      ctx.lineWidth = 0.006;
      line(ctx, 0.09, 0.1, lx, 0.1);
      line(ctx, lx, 0.1, lx, 0.14);
      glow(ctx, lx, 0.2, 0.25, 'rgba(255,200,90,1)', 0.65 + 0.1 * Math.sin(t * 7));
      ctx.fillStyle = '#3a2a1a';
      ctx.fillRect(lx - 0.04, 0.14, 0.08, 0.015);
      ctx.fillRect(lx - 0.04, 0.26, 0.08, 0.015);
      ctx.fillStyle = 'rgba(255,215,120,0.9)';
      ctx.fillRect(lx - 0.035, 0.155, 0.07, 0.105);
      circle(ctx, lx, 0.21, 0.02, '#fff3c4');
      // caminho de luz no chão
      ellipse(ctx, 0.1, GROUND + 0.01, 0.3, 0.04, 'rgba(255,220,140,0.35)');
    },
  },
  viagem: {
    name: 'A Caminho de Belém',
    sky: ['#13204a', '#5a5f9a'],
    ground: SAND,
    back: (ctx, t) => {
      drawStars(ctx, t);
      bethlehemStar(ctx, 0.55, -0.45, 0.035, t);
      hills(ctx, '#3a3f66', 0.28, 0.06, 13);
      // Belém ao longe
      for (const [x, w, h] of [[0.42, 0.08, 0.07], [0.52, 0.1, 0.1], [0.63, 0.07, 0.06]]) {
        ctx.fillStyle = '#2a2d4e';
        ctx.fillRect(x - w / 2, 0.29 - h, w, h);
        ctx.fillStyle = '#ffd77a';
        ctx.fillRect(x - 0.008, 0.29 - h * 0.6, 0.016, 0.016);
      }
    },
    draw: (ctx, t) => {
      const step = Math.sin(t * 3) * 0.006;
      donkey(ctx, 0.02, GROUND, 1.1);
      // Maria sobre o jumento
      person(ctx, 0.01, GROUND - 0.15 + step, 0.3, '#3d6bb5', { veil: '#e8eef8', skin: '#c99a6e', kneel: true });
      // José guiando
      person(ctx, -0.28, GROUND, 0.42, '#7a5a3a', { skin: '#a8754e', staff: true, veil: '#c9b28a' });
    },
  },
  estalagem: {
    name: 'Não Havia Lugar',
    sky: ['#0d1638', '#2d3f78'],
    ground: SAND,
    back: (ctx, t) => {
      drawStars(ctx, t);
      bethlehemStar(ctx, 0.3, -0.55, 0.04, t);
    },
    draw: (ctx, t) => {
      // a hospedaria cheia, de porta fechada
      flatHouse(ctx, -0.3, GROUND + 0.01, 0.36, 0.34, '#d9c29a', { lit: true }, t);
      ctx.fillStyle = '#3a2214';
      rr(ctx, -0.34, GROUND - 0.13, 0.08, 0.14, 0.02);
      ctx.fill();
      // a estrebaria simples, com luz quente
      stable(ctx, 0.3, GROUND + 0.01, 0.34, 0.24);
      glow(ctx, 0.3, GROUND - 0.08, 0.22, 'rgba(255,210,120,1)', 0.55);
      ctx.fillStyle = '#e9c66a';
      for (let i = 0; i < 5; i++) ellipse(ctx, 0.2 + i * 0.05, GROUND - 0.005, 0.04, 0.012, '#e9c66a');
    },
  },
  pastores: {
    name: 'Os Pastores',
    sky: ['#0a1236', '#24346a'],
    ground: ['#d7e3cf', '#9fb596'],
    back: (ctx, t) => {
      drawStars(ctx, t);
      hills(ctx, '#2a3a4a', 0.3, 0.06, 14);
    },
    draw: (ctx, t) => {
      // fogueira
      glow(ctx, 0, GROUND - 0.04, 0.2, 'rgba(255,150,60,1)', 0.55 + 0.1 * Math.sin(t * 9));
      ctx.strokeStyle = '#5b3a1e';
      ctx.lineWidth = 0.014;
      line(ctx, -0.04, GROUND, 0.04, GROUND - 0.015);
      line(ctx, 0.04, GROUND, -0.04, GROUND - 0.015);
      for (let i = 0; i < 3; i++) {
        const h = 0.06 + 0.02 * Math.sin(t * 10 + i * 2);
        ctx.fillStyle = ['#ff7a2a', '#ffb43a', '#ffe27a'][i];
        ctx.beginPath();
        ctx.moveTo(-0.03 + i * 0.008, GROUND - 0.01);
        ctx.quadraticCurveTo(Math.sin(t * 6 + i) * 0.01, GROUND - h - 0.02, 0.03 - i * 0.008, GROUND - 0.01);
        ctx.closePath();
        ctx.fill();
      }
      person(ctx, -0.22, GROUND, 0.38, '#6a5a3a', { skin: '#a8754e', staff: true, veil: '#b89a6a' });
      person(ctx, 0.2, GROUND, 0.32, '#5a6a4a', { skin: '#8a5a3a', veil: '#c9b28a', kneel: true });
      sheep(ctx, -0.48, GROUND + 0.02, 0.9, 1, t);
      sheep(ctx, 0.45, GROUND + 0.02, 0.85, -1, t);
      sheep(ctx, 0.33, GROUND + 0.03, 0.7, -1, t);
    },
  },
  anjos: {
    name: 'Glória nas Alturas',
    sky: ['#0d1440', '#3d3a86'],
    ground: ['#d7e3cf', '#9fb596'],
    back: (ctx, t) => {
      drawStars(ctx, t);
      glow(ctx, 0, -0.45, 0.75, 'rgba(255,236,170,1)', 0.35);
      hills(ctx, '#2a3a4a', 0.32, 0.05, 15);
    },
    draw: (ctx, t) => {
      angel(ctx, 0, -0.45, 1.3, t, 0);
      angel(ctx, -0.36, -0.3, 0.9, t, 1);
      angel(ctx, 0.36, -0.3, 0.9, t, 2);
      angel(ctx, -0.6, -0.08, 0.7, t, 3);
      angel(ctx, 0.6, -0.08, 0.7, t, 4);
      sheep(ctx, -0.25, GROUND + 0.01, 0.9, 1, t);
      sheep(ctx, 0.2, GROUND + 0.02, 0.8, -1, t);
      person(ctx, 0.0, GROUND, 0.32, '#6a5a3a', { skin: '#a8754e', staff: true, veil: '#b89a6a', kneel: true });
    },
  },
  magos: {
    name: 'A Estrela dos Magos',
    sky: ['#0a0f30', '#3a2f6a'],
    ground: SAND,
    back: (ctx, t) => {
      drawStars(ctx, t);
      bethlehemStar(ctx, 0.3, -0.5, 0.06, t, true);
    },
    draw: (ctx, t) => {
      ctx.fillStyle = '#c9a26a';
      ctx.beginPath();
      ctx.moveTo(-1, GROUND - 0.02);
      ctx.quadraticCurveTo(-0.4, 0.3, 0.1, GROUND - 0.03);
      ctx.quadraticCurveTo(0.5, 0.36, 1, GROUND - 0.02);
      ctx.lineTo(1, 0.8);
      ctx.lineTo(-1, 0.8);
      ctx.closePath();
      ctx.fill();
      const step = (i) => Math.sin(t * 2.5 + i) * 0.006;
      camel(ctx, -0.48, GROUND - 0.03 + step(0), 0.9, '#3a2a5a');
      camel(ctx, -0.2, GROUND - 0.06 + step(1), 1.0, '#2b2340');
      camel(ctx, 0.1, GROUND - 0.04 + step(2), 0.95, '#3a2a5a');
      // os presentes no alforje
      for (const [x, c] of [[-0.46, '#f2c14e'], [-0.18, '#c4362b'], [0.12, '#7a5ad8']]) {
        rr(ctx, x - 0.025, GROUND - 0.3, 0.05, 0.04, 0.008);
        ctx.fillStyle = c;
        ctx.fill();
      }
    },
  },
  luz: {
    name: 'A Grande Luz',
    sky: ['#2a1a3e', '#6a3f5a'],
    back: (ctx, t) => drawStars(ctx, t, 0.6),
    draw: (ctx, t) => {
      // coroa do Advento: 3 roxas, 1 rosa e a branca de Cristo no centro
      ctx.fillStyle = '#2f6b3c';
      ctx.beginPath();
      ctx.ellipse(0, 0.42, 0.42, 0.1, 0, 0, TAU);
      ctx.fill();
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * TAU;
        ellipse(ctx, Math.cos(a) * 0.4, 0.42 + Math.sin(a) * 0.09, 0.05, 0.02, '#3f8a4f', a);
      }
      for (const a of [0.4, 1.6, 2.6, 3.8, 5.0]) circle(ctx, Math.cos(a) * 0.38, 0.42 + Math.sin(a) * 0.085, 0.018, '#d8343a');
      ctx.fillStyle = '#2f6b3c';
      ctx.beginPath();
      ctx.ellipse(0, 0.42, 0.28, 0.06, 0, 0, TAU);
      ctx.fill();
      candle(ctx, -0.3, 0.42, 0.22, '#6a3d9a', t);
      candle(ctx, -0.1, 0.38, 0.22, '#6a3d9a', t);
      candle(ctx, 0.12, 0.38, 0.22, '#e58ab4', t);
      candle(ctx, 0.3, 0.42, 0.22, '#6a3d9a', t);
      candle(ctx, 0.01, 0.46, 0.3, '#fffaf0', t, false);
    },
  },
  natal: {
    name: 'Nasceu o Salvador',
    sky: ['#0a0f2e', '#33296e'],
    ground: ['#fff4dc', '#e8d2a8'],
    back: (ctx, t) => {
      drawStars(ctx, t);
      bethlehemStar(ctx, 0.0, -0.62, 0.06, t, true);
    },
    draw: (ctx, t) => {
      stable(ctx, 0, GROUND + 0.01, 0.62, 0.34);
      manger(ctx, 0, GROUND, 1.05, t);
      // Maria e José ajoelhados, voltados para a manjedoura
      person(ctx, -0.22, GROUND, 0.34, '#3d6bb5', { veil: '#e8eef8', skin: '#c99a6e', kneel: true });
      person(ctx, 0.22, GROUND, 0.4, '#7a5a3a', { skin: '#a8754e', veil: '#c9b28a', staff: true, kneel: true });
      sheep(ctx, -0.46, GROUND + 0.02, 0.85, 1, t);
      sheep(ctx, 0.47, GROUND + 0.02, 0.8, -1, t);
    },
  },
};

// registra no catálogo geral, marcadas como globos do Advento
for (const [id, s] of Object.entries(SCENES_ADVENT)) {
  SCENES[id] = { ...s, advent: true };
}

export const ADVENT_SCENE_IDS = Object.keys(SCENES_ADVENT);
