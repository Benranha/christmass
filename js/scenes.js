// Cenas dos globos. Tudo é desenhado em "unidades de globo":
// centro do globo em (0,0), raio = 1, eixo y para baixo.
// O chão de neve fica em torno de y = GROUND.

const TAU = Math.PI * 2;
export const GROUND = 0.52;
export const groundY = (x) => GROUND + 0.06 * x * x;

/* ---------- utilitários de desenho ---------- */

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function starPath(ctx, x, y, r, points = 5, inner = 0.45, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * inner;
    const a = rot + (i * Math.PI) / points;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  circle(ctx, x, y, r, g);
  ctx.globalAlpha = 1;
}

function snowBall(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.65, '#eef4fb');
  g.addColorStop(1, '#b9cbe3');
  circle(ctx, x, y, r, g);
}

function shadow(ctx, x, w) {
  ellipse(ctx, x, GROUND + 0.006, w, w * 0.15, 'rgba(50,70,120,0.22)');
}

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const STARS = (() => {
  const r = rng(7);
  return Array.from({ length: 70 }, () => ({
    x: r() * 2 - 1,
    y: -1 + r() * 1.15,
    s: 0.004 + r() * 0.008,
    p: r() * TAU,
  }));
})();

function drawStars(ctx, t, alpha = 1) {
  ctx.fillStyle = '#ffffff';
  for (const st of STARS) {
    ctx.globalAlpha = alpha * (0.45 + 0.55 * Math.abs(Math.sin(t * 1.3 + st.p)));
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.s, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx, x, y, r) {
  glow(ctx, x, y, r * 3.2, 'rgba(255,246,210,0.55)', 0.6);
  circle(ctx, x, y, r, '#fff6d8');
  ctx.globalAlpha = 0.18;
  circle(ctx, x - r * 0.3, y - r * 0.2, r * 0.22, '#c9b98a');
  circle(ctx, x + r * 0.35, y + r * 0.25, r * 0.16, '#c9b98a');
  circle(ctx, x + r * 0.1, y - r * 0.45, r * 0.1, '#c9b98a');
  ctx.globalAlpha = 1;
}

function drawAurora(ctx, t, palette = ['rgba(90,255,180,', 'rgba(160,120,255,']) {
  for (let b = 0; b < palette.length; b++) {
    const g = ctx.createLinearGradient(0, 0, 0, 0.36);
    g.addColorStop(0, palette[b] + '0)');
    g.addColorStop(0.3, palette[b] + '0.5)');
    g.addColorStop(1, palette[b] + '0)');
    ctx.fillStyle = g;
    for (let x = -1; x < 1; x += 0.025) {
      const y =
        -0.66 + b * 0.15 +
        Math.sin(x * 2.6 + t * 0.35 + b * 1.7) * 0.09 +
        Math.sin(x * 6.1 - t * 0.6) * 0.025;
      const a = 0.5 + 0.5 * Math.sin(x * 4 + t * 0.8 + b);
      ctx.globalAlpha = 0.25 + 0.6 * a;
      ctx.translate(x, y);
      ctx.fillRect(0, 0, 0.027, 0.36);
      ctx.translate(-x, -y);
    }
  }
  ctx.globalAlpha = 1;
}

function drawMountains(ctx) {
  ctx.fillStyle = '#1b2f57';
  ctx.beginPath();
  ctx.moveTo(-1, 0.4);
  ctx.lineTo(-0.7, 0.02);
  ctx.lineTo(-0.45, 0.25);
  ctx.lineTo(-0.15, -0.12);
  ctx.lineTo(0.2, 0.22);
  ctx.lineTo(0.5, -0.04);
  ctx.lineTo(0.8, 0.25);
  ctx.lineTo(1, 0.1);
  ctx.lineTo(1, 0.6);
  ctx.lineTo(-1, 0.6);
  ctx.closePath();
  ctx.fill();
  // picos nevados
  ctx.fillStyle = 'rgba(235,245,255,0.85)';
  const peaks = [[-0.7, 0.02, 0.09], [-0.15, -0.12, 0.11], [0.5, -0.04, 0.1]];
  for (const [x, y, s] of peaks) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + s * 0.9, y + s * 0.9);
    ctx.lineTo(x + s * 0.35, y + s * 0.7);
    ctx.lineTo(x, y + s * 0.95);
    ctx.lineTo(x - s * 0.4, y + s * 0.7);
    ctx.lineTo(x - s * 0.9, y + s * 0.9);
    ctx.closePath();
    ctx.fill();
  }
}

function pine(ctx, x, base, h, color = '#1f5e3a', snow = true) {
  const w = h * 0.36;
  ctx.fillStyle = '#4a2e1a';
  ctx.fillRect(x - h * 0.03, base - h * 0.1, h * 0.06, h * 0.1);
  for (let i = 0; i < 3; i++) {
    const b = base - h * 0.08 - i * h * 0.26;
    const ww = w * (1 - i * 0.22);
    const hh = h * 0.42;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, b - hh);
    ctx.lineTo(x + ww, b);
    ctx.quadraticCurveTo(x, b + h * 0.04, x - ww, b);
    ctx.closePath();
    ctx.fill();
    if (snow) {
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = h * 0.035;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + ww, b);
      ctx.quadraticCurveTo(x, b + h * 0.04, x - ww, b);
      ctx.stroke();
    }
  }
}

/* ---------- personagens e objetos ---------- */

export function drawSnowman(ctx, t) {
  shadow(ctx, 0, 0.2);
  snowBall(ctx, 0, 0.37, 0.165);
  snowBall(ctx, 0, 0.135, 0.125);
  snowBall(ctx, 0, -0.065, 0.09);

  // braços de graveto (o direito acena)
  ctx.strokeStyle = '#5b3a1e';
  ctx.lineWidth = 0.016;
  ctx.lineCap = 'round';
  line(ctx, -0.11, 0.12, -0.3, 0.0);
  line(ctx, -0.25, 0.03, -0.3, -0.05);
  const ang = -0.6 + Math.sin(t * 2.2) * 0.22;
  const ex = 0.11 + Math.cos(ang) * 0.22;
  const ey = 0.12 + Math.sin(ang) * 0.22;
  line(ctx, 0.11, 0.12, ex, ey);
  const mx = 0.11 + Math.cos(ang) * 0.15;
  const my = 0.12 + Math.sin(ang) * 0.15;
  line(ctx, mx, my, mx + Math.cos(ang - 0.9) * 0.07, my + Math.sin(ang - 0.9) * 0.07);

  // botões
  for (const y of [0.09, 0.145, 0.2]) circle(ctx, 0, y, 0.012, '#2b2b33');

  // cachecol
  ctx.fillStyle = '#d6303a';
  rr(ctx, -0.095, 0.0, 0.19, 0.042, 0.02);
  ctx.fill();
  ctx.save();
  ctx.translate(0.05, 0.025);
  ctx.rotate(0.15 + Math.sin(t * 2) * 0.05);
  rr(ctx, -0.02, 0, 0.042, 0.13, 0.015);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.globalAlpha = 0.6;
  ctx.fillRect(-0.02, 0.06, 0.042, 0.012);
  ctx.fillRect(-0.02, 0.09, 0.042, 0.012);
  ctx.globalAlpha = 1;
  ctx.restore();

  // rosto
  circle(ctx, -0.03, -0.09, 0.011, '#22222a');
  circle(ctx, 0.03, -0.09, 0.011, '#22222a');
  ctx.fillStyle = '#f08a24';
  ctx.beginPath();
  ctx.moveTo(0, -0.072);
  ctx.lineTo(0.1, -0.058);
  ctx.lineTo(0, -0.048);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (0.2 + i * 0.15);
    circle(ctx, Math.cos(a) * 0.045, -0.055 + Math.sin(a) * 0.035, 0.0065, '#22222a');
  }
  ellipse(ctx, -0.055, -0.045, 0.017, 0.01, 'rgba(255,120,140,0.35)');
  ellipse(ctx, 0.055, -0.045, 0.017, 0.01, 'rgba(255,120,140,0.35)');

  // cartola
  ellipse(ctx, 0, -0.14, 0.12, 0.025, '#1d1d26');
  ctx.fillStyle = '#1d1d26';
  ctx.fillRect(-0.07, -0.31, 0.14, 0.17);
  ellipse(ctx, 0, -0.31, 0.07, 0.016, '#2a2a36');
  ctx.fillStyle = '#d6303a';
  ctx.fillRect(-0.07, -0.18, 0.14, 0.028);
  circle(ctx, 0.045, -0.172, 0.014, '#2f8f4e');
  circle(ctx, 0.06, -0.162, 0.012, '#2f8f4e');
  circle(ctx, 0.05, -0.158, 0.009, '#ff3b4a');
}

const ORN_COLORS = ['#ff4d5e', '#ffd24d', '#4dc3ff', '#ff8ad8', '#8dff9a'];

export function drawTree(ctx, t) {
  shadow(ctx, 0, 0.32);
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(-0.035, 0.42, 0.07, 0.11);
  const tiers = [
    [0.45, 0.36, 0.28],
    [0.27, 0.3, 0.25],
    [0.1, 0.24, 0.22],
    [-0.06, 0.17, 0.21],
  ];
  const orns = [];
  tiers.forEach(([b, w, h], i) => {
    const g = ctx.createLinearGradient(-w, 0, w, 0);
    g.addColorStop(0, '#17542d');
    g.addColorStop(0.45, '#2f8f4e');
    g.addColorStop(1, '#134726');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, b - h);
    ctx.lineTo(w, b);
    ctx.quadraticCurveTo(0, b + 0.045, -w, b);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 0.02;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w, b);
    ctx.quadraticCurveTo(0, b + 0.045, -w, b);
    ctx.stroke();
    for (const fx of [-0.68, -0.22, 0.24, 0.66]) orns.push([fx * w, b - 0.01 + Math.abs(fx) * -0.01, i]);
    for (const fx of [-0.3, 0.32]) orns.push([fx * w, b - h * 0.45, i]);
  });

  // pisca-pisca
  orns.forEach(([x, y], i) => {
    const color = ORN_COLORS[i % ORN_COLORS.length];
    const on = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
    glow(ctx, x, y, 0.045, color, 0.55 * on);
    circle(ctx, x, y, 0.016, color);
    circle(ctx, x - 0.005, y - 0.005, 0.005, 'rgba(255,255,255,0.8)');
  });

  // estrela
  const pulse = 0.75 + 0.25 * Math.sin(t * 2.4);
  glow(ctx, 0, -0.29, 0.16, 'rgba(255,220,120,0.9)', 0.5 * pulse);
  ctx.save();
  ctx.translate(0, -0.29);
  ctx.rotate(Math.sin(t * 0.8) * 0.08);
  starPath(ctx, 0, 0, 0.06);
  ctx.fillStyle = '#ffd54a';
  ctx.fill();
  ctx.strokeStyle = '#fff3b8';
  ctx.lineWidth = 0.008;
  ctx.stroke();
  ctx.restore();
}

function house(ctx, t, x, w, h, wall, roof, seed) {
  const base = GROUND + 0.012;
  const top = base - h;
  // chaminé
  ctx.fillStyle = '#7a3b2e';
  ctx.fillRect(x + w * 0.18, top - w * 0.42, w * 0.14, w * 0.3);
  // paredes
  ctx.fillStyle = wall;
  ctx.fillRect(x - w / 2, top, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(x + w * 0.2, top, w * 0.3, h);
  // telhado
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 0.025, top + 0.005);
  ctx.lineTo(x, top - w * 0.52);
  ctx.lineTo(x + w / 2 + 0.025, top + 0.005);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 0.028;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 0.02, top - 0.004);
  ctx.lineTo(x, top - w * 0.52 - 0.008);
  ctx.lineTo(x + w / 2 + 0.02, top - 0.004);
  ctx.stroke();
  // janelas acesas
  const flick = 0.85 + 0.15 * Math.sin(t * 7 + seed) * Math.sin(t * 3.1 + seed * 2);
  const winW = w * 0.24;
  const winY = top + h * 0.22;
  for (const wx of [x - w * 0.27, x + w * 0.03]) {
    glow(ctx, wx + winW / 2, winY + winW / 2, winW * 1.6, 'rgba(255,200,90,0.9)', 0.45 * flick);
    ctx.fillStyle = `rgba(255,${200 + 20 * flick | 0},110,1)`;
    ctx.fillRect(wx, winY, winW, winW);
    ctx.fillStyle = 'rgba(90,50,20,0.7)';
    ctx.fillRect(wx + winW / 2 - 0.003, winY, 0.006, winW);
    ctx.fillRect(wx, winY + winW / 2 - 0.003, winW, 0.006);
  }
  // porta
  ctx.fillStyle = '#4a2a1a';
  ctx.fillRect(x + w * 0.16, base - h * 0.48, w * 0.2, h * 0.48);
  circle(ctx, x + w * 0.32, base - h * 0.24, 0.006, '#ffd24d');
}

export function drawCabin(ctx, t) {
  shadow(ctx, 0, 0.34);
  pine(ctx, -0.36, GROUND + 0.02, 0.34);
  // fumaça
  for (let k = 0; k < 6; k++) {
    const ph = (t * 0.22 + k / 6) % 1;
    const x = 0.135 + Math.sin(ph * 6 + k) * 0.035 + ph * 0.08;
    const y = -0.06 - ph * 0.5;
    ctx.globalAlpha = (1 - ph) * 0.45;
    circle(ctx, x, y, 0.025 + ph * 0.05, '#e9eef7');
  }
  ctx.globalAlpha = 1;
  // chaminé
  ctx.fillStyle = '#7a3b2e';
  ctx.fillRect(0.1, -0.05, 0.075, 0.18);
  ctx.fillStyle = '#ffffff';
  rr(ctx, 0.092, -0.07, 0.091, 0.03, 0.012);
  ctx.fill();
  // corpo de toras
  const g = ctx.createLinearGradient(-0.24, 0, 0.24, 0);
  g.addColorStop(0, '#7b4a28');
  g.addColorStop(0.5, '#9a6236');
  g.addColorStop(1, '#5d3519');
  ctx.fillStyle = g;
  ctx.fillRect(-0.24, 0.22, 0.48, 0.31);
  ctx.strokeStyle = 'rgba(50,25,10,0.45)';
  ctx.lineWidth = 0.006;
  for (let y = 0.26; y < 0.53; y += 0.045) line(ctx, -0.24, y, 0.24, y);
  // telhado
  ctx.fillStyle = '#8e2430';
  ctx.beginPath();
  ctx.moveTo(-0.31, 0.235);
  ctx.lineTo(0, -0.03);
  ctx.lineTo(0.31, 0.235);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 0.04;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-0.3, 0.225);
  ctx.lineTo(0, -0.045);
  ctx.lineTo(0.3, 0.225);
  ctx.stroke();
  // pingentes de gelo
  ctx.fillStyle = 'rgba(220,240,255,0.9)';
  for (let i = 0; i < 7; i++) {
    const x = -0.26 + i * 0.087;
    const yb = 0.235 - Math.abs(x) * 0.0;
    ctx.beginPath();
    ctx.moveTo(x - 0.012, yb);
    ctx.lineTo(x + 0.012, yb);
    ctx.lineTo(x, yb + 0.03 + (i % 3) * 0.012);
    ctx.closePath();
    ctx.fill();
  }
  // janela
  const flick = 0.85 + 0.15 * Math.sin(t * 6) * Math.sin(t * 2.3);
  glow(ctx, -0.11, 0.35, 0.16, 'rgba(255,190,80,0.9)', 0.5 * flick);
  ctx.fillStyle = '#ffd77a';
  ctx.fillRect(-0.17, 0.3, 0.12, 0.1);
  ctx.fillStyle = '#5d3519';
  ctx.fillRect(-0.113, 0.3, 0.006, 0.1);
  ctx.fillRect(-0.17, 0.347, 0.12, 0.006);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 0.014;
  line(ctx, -0.175, 0.302, -0.045, 0.302);
  // porta com guirlanda
  ctx.fillStyle = '#3f2212';
  rr(ctx, 0.04, 0.31, 0.11, 0.22, 0.02);
  ctx.fill();
  ctx.strokeStyle = '#2f8f4e';
  ctx.lineWidth = 0.016;
  ctx.beginPath();
  ctx.arc(0.095, 0.37, 0.03, 0, TAU);
  ctx.stroke();
  circle(ctx, 0.095, 0.4, 0.01, '#e0303c');
  circle(ctx, 0.135, 0.43, 0.007, '#ffd24d');
}

export function drawVillage(ctx, t) {
  shadow(ctx, 0, 0.5);
  pine(ctx, -0.55, GROUND + 0.04, 0.3);
  pine(ctx, 0.56, GROUND + 0.05, 0.28);
  house(ctx, t, -0.3, 0.22, 0.2, '#c94a3c', '#5b2a3c', 1);
  house(ctx, t, 0.31, 0.2, 0.18, '#3f7fb5', '#283a63', 2);
  house(ctx, t, 0.0, 0.26, 0.28, '#f1d7a6', '#7a2d2d', 3);
  // poste de luz
  ctx.fillStyle = '#2a2a33';
  ctx.fillRect(0.155, 0.2, 0.012, 0.33);
  glow(ctx, 0.161, 0.19, 0.12, 'rgba(255,220,140,0.9)', 0.6);
  circle(ctx, 0.161, 0.19, 0.022, '#ffe7a8');
  // varal de luzinhas
  ctx.strokeStyle = 'rgba(40,40,50,0.7)';
  ctx.lineWidth = 0.004;
  ctx.beginPath();
  ctx.moveTo(-0.3, 0.09);
  ctx.quadraticCurveTo(-0.15, 0.17, 0.0, 0.06);
  ctx.quadraticCurveTo(0.15, 0.16, 0.31, 0.1);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const u = i / 11;
    const x = -0.3 + u * 0.61;
    const y = u < 0.5
      ? 0.09 + Math.sin(u * 2 * Math.PI) * 0.04
      : 0.06 + Math.sin((u - 0.5) * 2 * Math.PI) * 0.045 + (u - 0.5) * 0.08;
    const on = 0.5 + 0.5 * Math.sin(t * 4 + i * 2.1);
    const c = ORN_COLORS[i % ORN_COLORS.length];
    glow(ctx, x, y + 0.01, 0.03, c, 0.6 * on);
    circle(ctx, x, y + 0.01, 0.008, c);
  }
}

export function drawDeer(ctx, t) {
  shadow(ctx, 0.02, 0.28);
  pine(ctx, -0.42, GROUND + 0.03, 0.3);
  const body = '#a8713f';
  const dark = '#7a4e28';
  // pernas
  ctx.fillStyle = dark;
  for (const [x, ph] of [[-0.14, 0], [-0.07, 1], [0.09, 2], [0.16, 3]]) {
    const sway = Math.sin(t * 1.5 + ph) * 0.004;
    ctx.fillRect(x + sway, 0.28, 0.032, 0.235);
    ctx.fillStyle = '#3a2414';
    ctx.fillRect(x + sway - 0.002, 0.5, 0.036, 0.022);
    ctx.fillStyle = dark;
  }
  // rabinho
  ellipse(ctx, -0.21, 0.19, 0.03, 0.022, '#f4eadc', -0.5);
  // corpo
  const g = ctx.createLinearGradient(0, 0.14, 0, 0.36);
  g.addColorStop(0, '#b98149');
  g.addColorStop(1, '#8b5a2e');
  ellipse(ctx, 0, 0.25, 0.21, 0.105, g);
  ellipse(ctx, 0.02, 0.3, 0.13, 0.04, 'rgba(255,240,220,0.35)');
  // pintinhas
  for (const [x, y] of [[-0.1, 0.2], [-0.04, 0.18], [0.03, 0.2], [-0.07, 0.24], [0.08, 0.18]]) {
    circle(ctx, x, y, 0.009, 'rgba(255,245,230,0.75)');
  }
  // pescoço
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0.1, 0.2);
  ctx.quadraticCurveTo(0.17, 0.08, 0.2, -0.02);
  ctx.lineTo(0.28, 0.0);
  ctx.quadraticCurveTo(0.25, 0.12, 0.2, 0.26);
  ctx.closePath();
  ctx.fill();
  // cachecol verde
  ctx.fillStyle = '#2f9a57';
  ctx.save();
  ctx.translate(0.215, 0.11);
  ctx.rotate(-0.35);
  rr(ctx, -0.07, -0.02, 0.14, 0.045, 0.02);
  ctx.fill();
  ctx.rotate(0.35 + Math.sin(t * 2) * 0.08);
  rr(ctx, -0.07, 0.0, 0.035, 0.11, 0.012);
  ctx.fill();
  ctx.restore();
  // cabeça
  ctx.save();
  ctx.translate(0.25, -0.04);
  ctx.rotate(Math.sin(t * 1.2) * 0.06);
  // chifres
  ctx.strokeStyle = '#6a4423';
  ctx.lineWidth = 0.014;
  ctx.lineCap = 'round';
  const antler = (s) => {
    ctx.beginPath();
    ctx.moveTo(-0.02 * s, -0.04);
    ctx.quadraticCurveTo(-0.07 * s, -0.12, -0.04 * s, -0.2);
    ctx.stroke();
    line(ctx, -0.06 * s, -0.1, -0.11 * s, -0.13);
    line(ctx, -0.05 * s, -0.15, -0.09 * s, -0.19);
  };
  antler(1);
  ctx.save();
  ctx.translate(0.03, 0);
  antler(-1);
  ctx.restore();
  // orelha
  ellipse(ctx, -0.05, -0.04, 0.035, 0.016, dark, -0.5);
  // rosto
  ellipse(ctx, 0, 0, 0.07, 0.052, body, 0.15);
  ellipse(ctx, 0.06, 0.018, 0.04, 0.03, '#c99464', 0.2);
  circle(ctx, 0.095, 0.012, 0.014, '#2e1d10');
  circle(ctx, 0.012, -0.012, 0.011, '#1c1c22');
  circle(ctx, 0.016, -0.016, 0.004, '#ffffff');
  ctx.restore();
}

function penguin(ctx, t, x, s, hat, phase) {
  const base = GROUND + 0.005;
  const bob = Math.abs(Math.sin(t * 2.4 + phase)) * 0.012 * s;
  ctx.save();
  ctx.translate(x, base - bob);
  ctx.scale(s, s);
  ctx.rotate(Math.sin(t * 2.4 + phase) * 0.06);
  ellipse(ctx, -0.04, -0.005, 0.04, 0.016, '#f08a24');
  ellipse(ctx, 0.04, -0.005, 0.04, 0.016, '#f08a24');
  ellipse(ctx, 0, -0.15, 0.1, 0.15, '#1f2633');
  ellipse(ctx, 0, -0.12, 0.072, 0.115, '#f7f9fc');
  // asas
  const flap = Math.sin(t * 4 + phase) * 0.15;
  ellipse(ctx, -0.095, -0.15, 0.025, 0.08, '#1a202b', 0.35 + flap);
  ellipse(ctx, 0.095, -0.15, 0.025, 0.08, '#1a202b', -0.35 - flap);
  // olhos e bico
  circle(ctx, -0.03, -0.24, 0.014, '#ffffff');
  circle(ctx, 0.03, -0.24, 0.014, '#ffffff');
  circle(ctx, -0.028, -0.238, 0.007, '#111');
  circle(ctx, 0.032, -0.238, 0.007, '#111');
  ctx.fillStyle = '#f5a623';
  ctx.beginPath();
  ctx.moveTo(-0.02, -0.215);
  ctx.lineTo(0.02, -0.215);
  ctx.lineTo(0, -0.19);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, -0.05, -0.2, 0.014, 0.008, 'rgba(255,130,150,0.5)');
  ellipse(ctx, 0.05, -0.2, 0.014, 0.008, 'rgba(255,130,150,0.5)');
  if (hat) {
    ctx.fillStyle = '#d6303a';
    ctx.beginPath();
    ctx.moveTo(-0.085, -0.27);
    ctx.quadraticCurveTo(0, -0.42, 0.11, -0.34);
    ctx.lineTo(0.085, -0.27);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    rr(ctx, -0.095, -0.29, 0.19, 0.035, 0.015);
    ctx.fill();
    circle(ctx, 0.115, -0.34, 0.025, '#ffffff');
  }
  ctx.restore();
}

export function drawPenguins(ctx, t) {
  shadow(ctx, 0, 0.42);
  // iglu
  const ix = -0.3;
  const g = ctx.createRadialGradient(ix - 0.05, 0.38, 0.02, ix, 0.5, 0.22);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(1, '#c4d6ee');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(ix, GROUND + 0.01, 0.2, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,150,190,0.5)';
  ctx.lineWidth = 0.005;
  for (const r of [0.07, 0.13]) {
    const y = GROUND + 0.01 - r;
    const half = Math.sqrt(0.2 * 0.2 - r * r);
    line(ctx, ix - half, y, ix + half, y);
  }
  for (const a of [-2.4, -1.9, -1.3, -0.8]) {
    line(ctx, ix + Math.cos(a) * 0.13, GROUND + 0.01 + Math.sin(a) * 0.13, ix + Math.cos(a) * 0.2, GROUND + 0.01 + Math.sin(a) * 0.2);
  }
  ctx.fillStyle = '#25324d';
  ctx.beginPath();
  ctx.arc(ix + 0.09, GROUND + 0.01, 0.06, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  penguin(ctx, t, 0.04, 1.05, false, 0);
  penguin(ctx, t, 0.3, 0.75, true, 1.4);
}

export function drawPresents(ctx, t) {
  shadow(ctx, 0, 0.36);
  const boxes = [
    { x: -0.29, y: 0.53, w: 0.3, h: 0.22, c: '#d6303a', r: '#ffd24d' },
    { x: 0.04, y: 0.53, w: 0.24, h: 0.17, c: '#2f8f4e', r: '#ff4d5e' },
    { x: -0.25, y: 0.31, w: 0.2, h: 0.15, c: '#3b6fd1', r: '#ffffff' },
    { x: 0.08, y: 0.36, w: 0.16, h: 0.12, c: '#f2c14e', r: '#d6303a' },
    { x: -0.21, y: 0.16, w: 0.12, h: 0.1, c: '#b25bd6', r: '#ffd24d' },
  ];
  for (const b of boxes) {
    const top = b.y - b.h;
    const g = ctx.createLinearGradient(b.x, 0, b.x + b.w, 0);
    g.addColorStop(0, b.c);
    g.addColorStop(1, shade(b.c, -0.25));
    ctx.fillStyle = g;
    ctx.fillRect(b.x, top, b.w, b.h);
    ctx.fillStyle = shade(b.c, 0.12);
    ctx.fillRect(b.x - 0.01, top - 0.025, b.w + 0.02, 0.035);
    ctx.fillStyle = b.r;
    ctx.fillRect(b.x + b.w / 2 - 0.012, top - 0.025, 0.024, b.h + 0.025);
    ctx.fillRect(b.x, top + b.h * 0.45, b.w, 0.02);
    // laço
    const bx = b.x + b.w / 2;
    const wig = Math.sin(t * 2 + b.x * 10) * 0.08;
    ellipse(ctx, bx - 0.03, top - 0.04, 0.032, 0.018, b.r, -0.5 + wig);
    ellipse(ctx, bx + 0.03, top - 0.04, 0.032, 0.018, b.r, 0.5 - wig);
    circle(ctx, bx, top - 0.032, 0.012, shade(b.r, -0.15));
  }
  // ursinho de pelúcia
  const ux = 0.38;
  const uy = 0.45;
  const fur = '#b07a4a';
  circle(ctx, ux, uy, 0.07, fur);
  circle(ctx, ux, uy - 0.1, 0.055, fur);
  circle(ctx, ux - 0.045, uy - 0.145, 0.02, fur);
  circle(ctx, ux + 0.045, uy - 0.145, 0.02, fur);
  circle(ctx, ux, uy - 0.085, 0.022, '#e3c39a');
  circle(ctx, ux, uy - 0.093, 0.008, '#2a1a10');
  circle(ctx, ux - 0.02, uy - 0.115, 0.006, '#2a1a10');
  circle(ctx, ux + 0.02, uy - 0.115, 0.006, '#2a1a10');
  circle(ctx, ux - 0.055, uy + 0.055, 0.025, fur);
  circle(ctx, ux + 0.055, uy + 0.055, 0.025, fur);
  ellipse(ctx, ux, uy - 0.045, 0.045, 0.012, '#d6303a');
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + (amt > 0 ? (255 - c) * amt : c * amt))));
  const r = f(n >> 16);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `rgb(${r},${g},${b})`;
}

function drawAuroraScene(ctx, t) {
  shadow(ctx, 0, 0.5);
  pine(ctx, -0.32, GROUND + 0.02, 0.5, '#123d2a');
  pine(ctx, 0.05, GROUND + 0.0, 0.62, '#15462f');
  pine(ctx, 0.36, GROUND + 0.03, 0.42, '#123d2a');
  // fogueirinha
  const fx = -0.12;
  const fy = GROUND + 0.01;
  glow(ctx, fx, fy - 0.03, 0.15, 'rgba(255,150,60,0.9)', 0.5 + 0.15 * Math.sin(t * 9));
  ctx.strokeStyle = '#5b3a1e';
  ctx.lineWidth = 0.014;
  line(ctx, fx - 0.04, fy, fx + 0.04, fy - 0.015);
  line(ctx, fx + 0.04, fy, fx - 0.04, fy - 0.015);
  for (let i = 0; i < 3; i++) {
    const h = 0.05 + 0.02 * Math.sin(t * 10 + i * 2);
    ctx.fillStyle = ['#ff7a2a', '#ffb43a', '#ffe27a'][i];
    ctx.beginPath();
    ctx.moveTo(fx - 0.03 + i * 0.008, fy - 0.01);
    ctx.quadraticCurveTo(fx + Math.sin(t * 6 + i) * 0.01, fy - h - 0.02 + i * 0.012, fx + 0.03 - i * 0.008, fy - 0.01);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawChristmas(ctx, t) {
  // árvore grande no centro
  ctx.save();
  ctx.translate(0.02, GROUND);
  ctx.scale(1.12, 1.12);
  ctx.translate(0, -GROUND);
  drawTree(ctx, t);
  ctx.restore();
  // guirlanda de luzes extra
  for (let i = 0; i < 16; i++) {
    const u = i / 15;
    const y = -0.15 + u * 0.6;
    const half = 0.07 + u * 0.32;
    const x = Math.sin(u * Math.PI * 3.2) * half;
    const on = 0.5 + 0.5 * Math.sin(t * 5 - i * 0.9);
    glow(ctx, x, y, 0.035, '#fff1b0', 0.7 * on);
    circle(ctx, x, y, 0.007, '#fff6d0');
  }
  // boneco de neve pequeno à esquerda
  ctx.save();
  ctx.translate(-0.48, GROUND);
  ctx.scale(0.62, 0.62);
  ctx.translate(0, -GROUND);
  drawSnowman(ctx, t + 1);
  ctx.restore();
  // presentes à direita
  ctx.save();
  ctx.translate(0.5, GROUND);
  ctx.scale(0.55, 0.55);
  ctx.translate(0, -GROUND);
  drawPresents(ctx, t);
  ctx.restore();
}

/* ---------- catálogo ---------- */

export const SCENES = {
  boneco: {
    name: 'Boneco de Neve',
    emoji: '⛄',
    sky: ['#86b9ea', '#e2f0ff'],
    back: (ctx, t) => {
      glow(ctx, 0.55, -0.55, 0.45, 'rgba(255,255,230,0.9)', 0.45);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ellipse(ctx, -0.45, -0.45 + Math.sin(t * 0.3) * 0.01, 0.18, 0.05, 'rgba(255,255,255,0.75)');
      ellipse(ctx, -0.35, -0.48 + Math.sin(t * 0.3) * 0.01, 0.12, 0.05, 'rgba(255,255,255,0.75)');
      pine(ctx, -0.62, GROUND + 0.06, 0.32, '#3a7d58');
      pine(ctx, 0.6, GROUND + 0.06, 0.38, '#3a7d58');
    },
    draw: drawSnowman,
  },
  arvore: {
    name: 'Árvore de Natal',
    emoji: '🎄',
    sky: ['#13204a', '#3a558f'],
    back: (ctx, t) => {
      drawStars(ctx, t);
      drawMoon(ctx, -0.5, -0.5, 0.09);
    },
    draw: drawTree,
  },
  cabana: {
    name: 'Cabana',
    emoji: '🏡',
    sky: ['#2a1f4f', '#7a5aa8'],
    back: (ctx, t) => {
      drawStars(ctx, t, 0.6);
      drawMountains(ctx);
    },
    draw: drawCabin,
  },
  vila: {
    name: 'Vila',
    emoji: '🏘️',
    sky: ['#0d1b3a', '#2e5088'],
    back: (ctx, t) => {
      drawStars(ctx, t);
      drawMoon(ctx, 0.48, -0.52, 0.08);
    },
    draw: drawVillage,
  },
  rena: {
    name: 'Rena',
    emoji: '🦌',
    sky: ['#79aee3', '#dbeaff'],
    back: (ctx) => {
      ctx.fillStyle = 'rgba(160,190,225,0.8)';
      ctx.beginPath();
      ctx.moveTo(-1, 0.35);
      ctx.quadraticCurveTo(-0.5, 0.05, 0, 0.3);
      ctx.quadraticCurveTo(0.5, 0.0, 1, 0.3);
      ctx.lineTo(1, 0.6);
      ctx.lineTo(-1, 0.6);
      ctx.closePath();
      ctx.fill();
      pine(ctx, 0.55, GROUND + 0.04, 0.3, '#3a7d58');
    },
    draw: drawDeer,
  },
  pinguins: {
    name: 'Pinguins',
    emoji: '🐧',
    sky: ['#56bde6', '#d6f2ff'],
    back: (ctx) => {
      ctx.fillStyle = 'rgba(200,232,250,0.9)';
      ctx.beginPath();
      ctx.moveTo(-1, 0.3);
      ctx.lineTo(-0.6, 0.05);
      ctx.lineTo(-0.35, 0.22);
      ctx.lineTo(0.3, 0.12);
      ctx.lineTo(0.62, -0.05);
      ctx.lineTo(1, 0.25);
      ctx.lineTo(1, 0.6);
      ctx.lineTo(-1, 0.6);
      ctx.closePath();
      ctx.fill();
    },
    draw: drawPenguins,
  },
  presentes: {
    name: 'Presentes',
    emoji: '🎁',
    sky: ['#4a1530', '#a83c5c'],
    back: (ctx, t) => {
      drawStars(ctx, t, 0.5);
      // bandeirinhas de luz
      for (let i = 0; i < 10; i++) {
        const x = -0.8 + i * 0.18;
        const y = -0.42 + Math.sin(i * 0.9) * 0.04;
        const on = 0.5 + 0.5 * Math.sin(t * 3 + i);
        glow(ctx, x, y, 0.06, ORN_COLORS[i % 5], 0.5 * on);
      }
    },
    draw: drawPresents,
  },
  aurora: {
    name: 'Aurora',
    emoji: '🌌',
    sky: ['#030b1f', '#0e2c4f'],
    back: (ctx, t) => {
      drawStars(ctx, t);
      drawAurora(ctx, t);
      drawMountains(ctx);
    },
    draw: drawAuroraScene,
  },
  natal: {
    name: 'Feliz Natal',
    emoji: '🌟',
    hidden: true,
    sky: ['#0a0f2e', '#33296e'],
    back: (ctx, t) => {
      drawStars(ctx, t);
      drawAurora(ctx, t, ['rgba(255,215,120,', 'rgba(120,255,200,']);
    },
    draw: drawChristmas,
  },
};

export const FREESTYLE_ORDER = ['boneco', 'arvore', 'cabana', 'vila', 'rena', 'pinguins', 'presentes', 'aurora'];
