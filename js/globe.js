// Motor do globo de neve: física das partículas, balanço do cenário,
// vidro, base e controles (arrastar, tocar e balançar o celular).

import { SCENES, groundY, GROUND, starPath } from './scenes.js';

const TAU = Math.PI * 2;

export const SNOW_TYPES = {
  neve: { name: 'Neve', emoji: '❄️', colors: ['#ffffff'], shape: 'dot' },
  dourada: { name: 'Dourada', emoji: '✨', colors: ['#ffd76a', '#fff1b8', '#e8b23a', '#ffffff'], shape: 'glitter' },
  colorida: { name: 'Confete', emoji: '🎊', colors: ['#ff5d73', '#ffd24d', '#4dc3ff', '#7dff9a', '#c58bff'], shape: 'confetti' },
  estrelas: { name: 'Estrelas', emoji: '⭐', colors: ['#ffffff', '#fff3b0', '#ffe27a'], shape: 'star' },
  coracoes: { name: 'Corações', emoji: '💗', colors: ['#ff5d8f', '#ff9ab8', '#ffffff'], shape: 'heart' },
  natal: { name: 'Natal', emoji: '🌟', colors: ['#ffffff', '#ffffff', '#ffd76a', '#fff1b8'], shape: 'mix', hidden: true },
};

export const BASES = {
  madeira: { name: 'Madeira', stops: ['#2e1b0f', '#8a5a33', '#6b4426', '#24150b'], trim: '#d9b26a', plaque: '#efd9a0', text: '#3b2414' },
  vermelho: { name: 'Vermelha', stops: ['#3a0910', '#c42a37', '#8f1a25', '#2e070c'], trim: '#f2d38a', plaque: '#f6e3b0', text: '#6b1019' },
  dourado: { name: 'Dourada', stops: ['#4f360b', '#f5d27a', '#c79a35', '#3d2a08'], trim: '#fff3c4', plaque: '#1d1640', text: '#ffe39a' },
  prata: { name: 'Prata', stops: ['#384150', '#e5e9f0', '#9aa3b2', '#2b323e'], trim: '#ffffff', plaque: '#1f2a44', text: '#e5e9f0' },
  azul: { name: 'Azul', stops: ['#08132c', '#3c62b8', '#21407f', '#060f22'], trim: '#f0d58c', plaque: '#f6e7bd', text: '#13265a' },
};

const PIVOT = GROUND;

export class SnowGlobe {
  constructor(canvas, { count = 240 } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.scene = SCENES.boneco;
    this.snowType = 'neve';
    this.baseStyle = 'madeira';
    this.plaque = '';
    this.special = false;
    this.wob = { a: 0, v: 0 };
    this.off = { x: 0, y: 0, vx: 0, vy: 0 };
    this.energy = 0.7;
    this.t = 0;
    this.count = count;
    this.particles = [];
    this.onShake = null;
    this.motionEnabled = false;
    this._initParticles();
    this._resize();
    if ('ResizeObserver' in window) new ResizeObserver(() => this._resize()).observe(canvas);
    window.addEventListener('resize', () => this._resize());
    this._bindPointer();
    this._onMotion = this._onMotion.bind(this);
    this._last = performance.now();
    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  /* ---------- configuração ---------- */

  set({ scene, snow, base, plaque, special } = {}) {
    if (scene && SCENES[scene]) this.scene = SCENES[scene];
    if (snow && SNOW_TYPES[snow] && snow !== this.snowType) {
      this.snowType = snow;
      this._paint();
    }
    if (base && BASES[base]) this.baseStyle = base;
    if (plaque !== undefined) this.plaque = plaque;
    if (special !== undefined) this.special = special;
  }

  /* ---------- partículas ---------- */

  _initParticles() {
    this.particles = [];
    for (let i = 0; i < this.count; i++) {
      let x;
      let y;
      do {
        x = Math.random() * 1.8 - 0.9;
        y = Math.random() * 1.5 - 0.95;
      } while (x * x + y * y > 0.85 || y > groundY(x) - 0.03);
      const r = Math.random();
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 0.1,
        vy: 0.05,
        size: 0.0065 + r * r * 0.013,
        fall: 0.55 + Math.random() * 0.9,
        phase: Math.random() * TAU,
        rot: Math.random() * TAU,
        vr: (Math.random() - 0.5) * 6,
        settled: false,
        color: '#fff',
        shape: 'dot',
      });
    }
    this._paint();
  }

  _paint() {
    const type = SNOW_TYPES[this.snowType];
    for (const p of this.particles) {
      p.color = type.colors[(Math.random() * type.colors.length) | 0];
      p.shape = type.shape === 'mix' ? (p.color === '#ffffff' ? 'dot' : 'glitter') : type.shape;
    }
  }

  /** Agita a neve. (jx, jy) = direção para onde a neve é empurrada; mag ≈ 0..2 */
  shake(jx, jy, mag, silent = false) {
    mag = Math.max(0, Math.min(2, mag));
    for (const p of this.particles) {
      const k = mag * (0.5 + Math.random() * 0.9);
      if (p.settled) {
        if (mag < 0.12) continue;
        p.settled = false;
        p.vy = -(0.3 + Math.random() * 1.1) * mag;
        p.vx = (Math.random() - 0.5) * mag * 0.9 + jx * k * 0.4;
      } else {
        p.vx += jx * k * 0.9 + (Math.random() - 0.5) * mag * 0.5;
        p.vy += jy * k * 0.9 + (Math.random() - 0.5) * mag * 0.5;
      }
    }
    this.energy = Math.min(2.2, this.energy + mag * 0.8);
    this.wob.v += jx * mag * 3.2 + (Math.random() - 0.5) * mag * 1.4;
    this.off.vx -= jx * mag * (this.R || 100) * 1.1;
    this.off.vy -= jy * mag * (this.R || 100) * 0.6;
    if (this.onShake && !silent) this.onShake(mag);
  }

  _update(dt) {
    const e = this.energy;
    const t = this.t;
    for (const p of this.particles) {
      if (p.settled) continue;
      const swx = Math.sin(p.y * 5 + t * 1.7 + p.phase) * e * 0.9;
      const swy = Math.cos(p.x * 5 - t * 1.3 + p.phase) * e * 0.7;
      p.vx += (swx - p.vx * 2.2) * dt;
      p.vy += (0.22 * p.fall + swy - p.vy * 2.2) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt * (0.3 + Math.hypot(p.vx, p.vy) * 4);
      const d = Math.hypot(p.x, p.y);
      const lim = 0.95;
      if (d > lim) {
        const nx = p.x / d;
        const ny = p.y / d;
        p.x = nx * lim;
        p.y = ny * lim;
        const vn = p.vx * nx + p.vy * ny;
        if (vn > 0) {
          p.vx -= 1.5 * vn * nx;
          p.vy -= 1.5 * vn * ny;
        }
      }
      const gy = groundY(p.x) - p.size * 0.6;
      if (p.y > gy) {
        p.y = gy;
        if (Math.abs(p.vy) < 0.35 && e < 0.35) {
          p.settled = true;
          p.vx = 0;
          p.vy = 0;
        } else {
          p.vy = -Math.abs(p.vy) * 0.25;
          p.vx *= 0.7;
        }
      }
    }
    this.energy = Math.max(0, e * Math.exp(-dt * 0.45) - dt * 0.01);

    // o cenário balança como um boneco de mola
    const w = this.wob;
    w.v += (-38 * w.a - 2.2 * w.v) * dt;
    w.a += w.v * dt;
    if (Math.abs(w.a) > 0.38) {
      w.a = Math.sign(w.a) * 0.38;
      w.v *= -0.3;
    }
    const o = this.off;
    o.vx += (-140 * o.x - 11 * o.vx) * dt;
    o.vy += (-140 * o.y - 11 * o.vy) * dt;
    o.x += o.vx * dt;
    o.y += o.vy * dt;
    const maxOff = (this.R || 100) * 0.12;
    o.x = Math.max(-maxOff, Math.min(maxOff, o.x));
    o.y = Math.max(-maxOff, Math.min(maxOff, o.y));
  }

  /* ---------- controles ---------- */

  _bindPointer() {
    const c = this.canvas;
    c.addEventListener('pointerdown', (e) => {
      this._drag = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0, lastShake: 0 };
      try { c.setPointerCapture(e.pointerId); } catch { /* ok */ }
    });
    c.addEventListener('pointermove', (e) => {
      const d = this._drag;
      if (!d) return;
      const now = performance.now();
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      const dt = Math.max(now - d.t, 8);
      const len = Math.hypot(dx, dy);
      d.moved += len;
      d.x = e.clientX;
      d.y = e.clientY;
      d.t = now;
      this.off.x += dx * 0.35;
      this.off.y += dy * 0.35;
      const speed = (len / dt) * 1000;
      if (len > 0 && speed > 350 && now - d.lastShake > 45) {
        d.lastShake = now;
        this.shake(-dx / len, -dy / len, Math.min(speed / 2200, 1.4));
      }
    });
    const end = () => {
      const d = this._drag;
      this._drag = null;
      if (d && d.moved < 10) this.shake(Math.random() - 0.5, -1, 0.6);
    };
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', () => { this._drag = null; });
  }

  enableMotion() {
    if (this.motionEnabled) return;
    this.motionEnabled = true;
    window.addEventListener('devicemotion', this._onMotion);
  }

  _onMotion(e) {
    let lx;
    let ly;
    let lz;
    const a = e.acceleration;
    if (a && a.x != null) {
      lx = a.x; ly = a.y; lz = a.z || 0;
    } else {
      const g = e.accelerationIncludingGravity;
      if (!g || g.x == null) return;
      if (!this._grav) this._grav = { x: g.x, y: g.y, z: g.z || 0 };
      const gr = this._grav;
      gr.x = gr.x * 0.85 + g.x * 0.15;
      gr.y = gr.y * 0.85 + g.y * 0.15;
      gr.z = gr.z * 0.85 + (g.z || 0) * 0.15;
      lx = g.x - gr.x; ly = g.y - gr.y; lz = (g.z || 0) - gr.z;
    }
    const mag = Math.hypot(lx, ly, lz);
    const now = performance.now();
    if (mag > 2.2 && now - (this._lastMotion || 0) > 70) {
      this._lastMotion = now;
      const s = Math.min((mag - 2.2) / 10, 1.6);
      const h = Math.hypot(lx, ly) || 1;
      this.shake(-lx / h, ly / h, s);
    }
  }

  /* ---------- desenho ---------- */

  _resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = rect.width;
    this.h = rect.height;
    this.dpr = dpr;
    this.canvas.width = Math.max(1, Math.round(rect.width * dpr));
    this.canvas.height = Math.max(1, Math.round(rect.height * dpr));
    this.R = Math.max(40, Math.min(rect.width * 0.42, rect.height / 2.5));
    const total = this.R * 2.32;
    this.cx = rect.width / 2;
    this.cy = (rect.height - total) / 2 + this.R + this.R * 0.04;
  }

  _loop(now) {
    const dt = Math.min((now - this._last) / 1000, 0.05);
    this._last = now;
    this.t += dt;
    this._update(dt);
    this._draw();
    requestAnimationFrame(this._loop);
  }

  _draw() {
    const { ctx, R, dpr } = this;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);
    ctx.save();
    ctx.translate(this.cx + this.off.x, this.cy + this.off.y);

    // aura e sombra
    ctx.save();
    ctx.scale(R, R);
    const aura = ctx.createRadialGradient(0, 0, 0.6, 0, 0, 1.6);
    aura.addColorStop(0, this.special ? 'rgba(255,215,120,0.28)' : 'rgba(170,200,255,0.16)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.fillRect(-1.7, -1.7, 3.4, 3.4);
    const sh = ctx.createRadialGradient(0, 1.3, 0, 0, 1.3, 1);
    sh.addColorStop(0, 'rgba(0,0,0,0.5)');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.scale(1, 0.1);
    ctx.fillStyle = sh;
    ctx.beginPath();
    ctx.arc(0, 13, 1, 0, TAU);
    ctx.fill();
    ctx.restore();

    // interior
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 0.985, 0, TAU);
    ctx.clip();
    const sky = ctx.createLinearGradient(0, -1, 0, 0.6);
    sky.addColorStop(0, this.scene.sky[0]);
    sky.addColorStop(1, this.scene.sky[1]);
    ctx.fillStyle = sky;
    ctx.fillRect(-1, -1, 2, 2);
    if (this.scene.back) this.scene.back(ctx, this.t);

    // chão nevado
    const gg = ctx.createLinearGradient(0, GROUND - 0.05, 0, 0.9);
    gg.addColorStop(0, '#ffffff');
    gg.addColorStop(1, '#c3d5ee');
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.moveTo(-1, groundY(-1));
    for (let x = -1; x <= 1.001; x += 0.05) ctx.lineTo(x, groundY(x) + 0.008 * Math.sin(x * 9));
    ctx.lineTo(1, 1);
    ctx.lineTo(-1, 1);
    ctx.closePath();
    ctx.fill();

    // cenário (com balanço)
    ctx.save();
    ctx.translate(0, PIVOT);
    ctx.rotate(this.wob.a);
    ctx.translate(0, -PIVOT);
    this.scene.draw(ctx, this.t);
    ctx.restore();

    this._drawParticles(ctx);

    const vig = ctx.createRadialGradient(0, -0.1, 0.55, 0, 0, 1);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(10,20,50,0.38)');
    ctx.fillStyle = vig;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();

    this._drawGlass(ctx);
    this._drawBase(ctx);
    ctx.restore();

    // texto da plaquinha (em pixels, para ficar nítido)
    if (this.plaque) {
      const b = BASES[this.baseStyle];
      ctx.fillStyle = b.text;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${Math.round(R * 0.078)}px Georgia, "Times New Roman", serif`;
      ctx.fillText(this.plaque, 0, R * 0.988, R * 0.5);
    }
    ctx.restore();
  }

  _drawParticles(ctx) {
    const type = SNOW_TYPES[this.snowType];
    if (type.shape === 'dot') {
      ctx.fillStyle = 'rgba(255,255,255,0.93)';
      ctx.beginPath();
      for (const p of this.particles) {
        ctx.moveTo(p.x + p.size, p.y);
        ctx.arc(p.x, p.y, p.size, 0, TAU);
      }
      ctx.fill();
      return;
    }
    const t = this.t;
    for (const p of this.particles) {
      const s = p.size;
      ctx.fillStyle = p.color;
      switch (p.shape) {
        case 'dot':
          ctx.globalAlpha = 0.93;
          ctx.beginPath();
          ctx.arc(p.x, p.y, s, 0, TAU);
          ctx.fill();
          break;
        case 'glitter':
          ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(t * 5 + p.phase + p.rot));
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillRect(-s, -s * 0.55, s * 2, s * 1.1);
          ctx.restore();
          break;
        case 'confetti':
          ctx.globalAlpha = 0.95;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, Math.cos(p.rot * 1.3 + p.phase));
          ctx.fillRect(-s * 1.3, -s * 0.55, s * 2.6, s * 1.1);
          ctx.restore();
          break;
        case 'star':
          ctx.globalAlpha = 0.6 + 0.4 * Math.abs(Math.sin(t * 3 + p.phase));
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot * 0.3);
          starPath(ctx, 0, 0, s * 1.9, 5, 0.45);
          ctx.fill();
          ctx.restore();
          break;
        case 'heart': {
          ctx.globalAlpha = 0.95;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(Math.sin(p.rot) * 0.4);
          const h = s * 1.5;
          ctx.beginPath();
          ctx.moveTo(0, h * 0.45);
          ctx.bezierCurveTo(-h * 1.1, -h * 0.3, -h * 0.5, -h * 1.15, 0, -h * 0.45);
          ctx.bezierCurveTo(h * 0.5, -h * 1.15, h * 1.1, -h * 0.3, 0, h * 0.45);
          ctx.fill();
          ctx.restore();
          break;
        }
        default:
          break;
      }
    }
    ctx.globalAlpha = 1;
  }

  _drawGlass(ctx) {
    // borda
    ctx.lineWidth = 0.022;
    ctx.strokeStyle = 'rgba(220,235,255,0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, 0.99, 0, TAU);
    ctx.stroke();
    // reflexo grande e suave
    const hl = ctx.createRadialGradient(-0.38, -0.45, 0, -0.38, -0.45, 0.62);
    hl.addColorStop(0, 'rgba(255,255,255,0.28)');
    hl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hl;
    ctx.beginPath();
    ctx.arc(0, 0, 0.98, 0, TAU);
    ctx.fill();
    // brilho nítido
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 0.045;
    ctx.beginPath();
    ctx.arc(0, 0, 0.86, Math.PI * 1.12, Math.PI * 1.36);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 0.025;
    ctx.beginPath();
    ctx.arc(0, 0, 0.86, Math.PI * 1.41, Math.PI * 1.47);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 0.03;
    ctx.beginPath();
    ctx.arc(0, 0, 0.9, Math.PI * 0.05, Math.PI * 0.3);
    ctx.stroke();
  }

  _drawBase(ctx) {
    const b = BASES[this.baseStyle];
    const top = 0.74;
    const bot = 1.2;
    const wt = 0.69;
    const wb = 0.88;
    const g = ctx.createLinearGradient(-wb, 0, wb, 0);
    g.addColorStop(0, b.stops[0]);
    g.addColorStop(0.35, b.stops[1]);
    g.addColorStop(0.65, b.stops[2]);
    g.addColorStop(1, b.stops[3]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-wt, top);
    ctx.ellipse(0, top, wt, 0.075, 0, Math.PI, 0, true);
    ctx.lineTo(wb, bot);
    ctx.ellipse(0, bot, wb, 0.09, 0, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    // brilho vertical
    const sh = ctx.createLinearGradient(0, top, 0, bot + 0.09);
    sh.addColorStop(0, 'rgba(255,255,255,0.12)');
    sh.addColorStop(0.5, 'rgba(255,255,255,0)');
    sh.addColorStop(1, 'rgba(0,0,0,0.25)');
    ctx.fillStyle = sh;
    ctx.fill();
    // frisos
    ctx.strokeStyle = b.trim;
    ctx.lineWidth = 0.022;
    ctx.beginPath();
    ctx.ellipse(0, top, wt, 0.075, 0, Math.PI, 0, true);
    ctx.stroke();
    ctx.lineWidth = 0.014;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.ellipse(0, bot - 0.02, wb - 0.01, 0.085, 0, 0, Math.PI);
    ctx.stroke();
    ctx.globalAlpha = 1;
    // plaquinha
    if (this.plaque) {
      ctx.fillStyle = b.plaque;
      ctx.strokeStyle = b.trim;
      ctx.lineWidth = 0.012;
      const pw = 0.62;
      const ph = 0.16;
      const x = -pw / 2;
      const y = 0.988 - ph / 2;
      const r = 0.04;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + pw - r, y);
      ctx.quadraticCurveTo(x + pw, y, x + pw, y + r);
      ctx.lineTo(x + pw, y + ph - r);
      ctx.quadraticCurveTo(x + pw, y + ph, x + pw - r, y + ph);
      ctx.lineTo(x + r, y + ph);
      ctx.quadraticCurveTo(x, y + ph, x, y + ph - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }
}
