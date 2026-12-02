// Motor do globo de neve: física das partículas, balanço do cenário,
// vidro, base e controles (arrastar, tocar e balançar o celular).

import { SCENES, groundY, GROUND, starPath } from './scenes.js';
import './advent-scenes.js';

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
  roxo: { name: 'Roxa', stops: ['#24123a', '#7a4fb0', '#4f2d7a', '#1c0e2e'], trim: '#e8c97a', plaque: '#f6ecd2', text: '#3d1f5e' },
  rosa: { name: 'Rosa', stops: ['#5a1f3a', '#e58ab4', '#b8507e', '#47162d'], trim: '#fff1c9', plaque: '#fff3e6', text: '#7a2346' },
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
    // gravidade na tela: (0, 1) = para baixo
    this.grav = { x: 0, y: 1 };
    this._gTarget = { x: 0, y: 1 };
    this._sign = 1;
    this._calib = [];
    this._calibrated = false;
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
    this._onOrient = this._onOrient.bind(this);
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
        contact: null,
        layer: Math.random() * Math.random() * 0.07,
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
    const g = this.grav;
    const gm = Math.hypot(g.x, g.y) || 1;
    // "para cima" é sempre o contrário da gravidade atual
    const ux = -g.x / gm;
    const uy = -g.y / gm;
    for (const p of this.particles) {
      const k = mag * (0.5 + Math.random() * 0.9);
      if (p.settled) {
        if (mag < 0.12) continue;
        p.settled = false;
        const up = (0.3 + Math.random() * 1.1) * mag;
        const side = (Math.random() - 0.5) * mag * 0.9;
        p.vx = ux * up - uy * side + jx * k * 0.4;
        p.vy = uy * up + ux * side + jy * k * 0.4;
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

  /** A neve pode descansar aqui? Só se a gravidade empurra contra a superfície. */
  _restOk(p, gx, gy, gm) {
    if (gm < 0.2) return false;
    if (p.contact === 'ground') return gy / gm > 0.6;
    const d = Math.hypot(p.x, p.y) || 1;
    return (gx * p.x + gy * p.y) / (d * gm) > 0.8;
  }

  _update(dt) {
    const e = this.energy;
    const t = this.t;

    // gravidade suavizada, vinda da posição do celular
    const g = this.grav;
    const gt = this._gTarget;
    const prevAng = Math.atan2(g.x, g.y);
    const kk = 1 - Math.exp(-dt * 8);
    g.x += (gt.x - g.x) * kk;
    g.y += (gt.y - g.y) * kk;
    const gm = Math.hypot(g.x, g.y);
    let dAng = Math.atan2(g.x, g.y) - prevAng;
    if (dAng > Math.PI) dAng -= TAU;
    if (dAng < -Math.PI) dAng += TAU;
    this.wob.v -= dAng * 5 * Math.min(gm, 1);

    for (const p of this.particles) {
      if (p.settled) {
        if (this._restOk(p, g.x, g.y, gm)) continue;
        p.settled = false;
        p.vx = (Math.random() - 0.5) * 0.03;
        p.vy = (Math.random() - 0.5) * 0.03;
      }
      const swx = Math.sin(p.y * 5 + t * 1.7 + p.phase) * e * 0.9;
      const swy = Math.cos(p.x * 5 - t * 1.3 + p.phase) * e * 0.7;
      p.vx += (0.22 * p.fall * g.x + swx - p.vx * 2.2) * dt;
      p.vy += (0.22 * p.fall * g.y + swy - p.vy * 2.2) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt * (0.3 + Math.hypot(p.vx, p.vy) * 4);
      const slow = Math.hypot(p.vx, p.vy) < 0.3 && e < 0.35;

      // parede de vidro
      const d = Math.hypot(p.x, p.y);
      const lim = 0.955 - p.layer;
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
        p.contact = 'wall';
        if (slow && this._restOk(p, g.x, g.y, gm)) {
          p.settled = true;
          p.vx = 0;
          p.vy = 0;
          continue;
        }
      }

      // chão de neve
      const gy = groundY(p.x) - p.size * 0.6 - p.layer * 0.5;
      if (p.y > gy) {
        p.y = gy;
        p.contact = 'ground';
        if (slow && this._restOk(p, g.x, g.y, gm)) {
          p.settled = true;
          p.vx = 0;
          p.vy = 0;
        } else if (p.vy > 0) {
          p.vy = -p.vy * 0.25;
          p.vx *= 0.85;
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

  /** Define a gravidade manualmente (x, y na tela; comprimento até 1). */
  setGravity(x, y) {
    this._gTarget.x = x;
    this._gTarget.y = y;
  }

  enableMotion() {
    if (this.motionEnabled) return;
    this.motionEnabled = true;
    window.addEventListener('devicemotion', this._onMotion);
    window.addEventListener('deviceorientation', this._onOrient);
  }

  /**
   * Gravidade a partir da inclinação (beta e gamma, em graus).
   * Essa convenção é a mesma no iPhone e no Android, ao contrário do sinal
   * do acelerômetro, que muda entre aparelhos.
   * Celular em pé: beta = 90. Lado direito para baixo: gamma > 0.
   */
  _onOrient(e) {
    if (e.beta == null || e.gamma == null) return;
    this._orientActive = true;
    const b = (e.beta * Math.PI) / 180;
    const g = (e.gamma * Math.PI) / 180;
    this._setScreenGravity(Math.sin(g) * Math.cos(b), Math.sin(b));
  }

  /** Recebe a gravidade na tela em retrato (y para baixo, comprimento até 1). */
  _setScreenGravity(sx, sy) {
    // se a tela girou (paisagem), gira o vetor junto
    const so = screen.orientation;
    const deg = so && typeof so.angle === 'number' ? so.angle : (window.orientation || 0);
    const r = (deg * Math.PI) / 180;
    const c = Math.cos(r);
    const sn = Math.sin(r);
    const rx = sx * c - sy * sn;
    const ry = sx * sn + sy * c;
    const len = Math.hypot(rx, ry);
    const m = Math.min(len, 1);
    const h = len || 1;
    this._gTarget.x = (rx / h) * m;
    this._gTarget.y = (ry / h) * m;
  }

  _onMotion(e) {
    const ag = e.accelerationIncludingGravity;
    if (ag && ag.x != null) this._readGravity(ag);

    // detecção de chacoalhada (aceleração sem a gravidade)
    let lx;
    let ly;
    let lz;
    const a = e.acceleration;
    if (a && a.x != null) {
      lx = a.x; ly = a.y; lz = a.z || 0;
    } else {
      if (!ag || ag.x == null) return;
      if (!this._lp) this._lp = { x: ag.x, y: ag.y, z: ag.z || 0 };
      const gr = this._lp;
      gr.x = gr.x * 0.85 + ag.x * 0.15;
      gr.y = gr.y * 0.85 + ag.y * 0.15;
      gr.z = gr.z * 0.85 + (ag.z || 0) * 0.15;
      lx = ag.x - gr.x; ly = ag.y - gr.y; lz = (ag.z || 0) - gr.z;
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

  /**
   * Converte a gravidade medida pelo celular em "para baixo" na tela.
   * Pela especificação, accelerationIncludingGravity aponta para cima
   * (celular em pé: y ≈ +9,8). Alguns aparelhos invertem o sinal, então
   * as primeiras leituras com o celular em pé calibram isso.
   */
  _readGravity(a) {
    // só usado se o aparelho não mandar a inclinação (deviceorientation)
    if (this._orientActive) return;
    let sx = -a.x;
    let sy = a.y;
    if (!this._calibrated) {
      if (Math.abs(a.y) > 6) this._calib.push(sy > 0 ? 1 : -1);
      if (this._calib.length >= 8) {
        this._sign = this._calib.reduce((s, v) => s + v, 0) >= 0 ? 1 : -1;
        this._calibrated = true;
      }
    }
    this._setScreenGravity((sx * this._sign) / 9.81, (sy * this._sign) / 9.81);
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
    if (this.special) {
      const aura = ctx.createRadialGradient(0, 0, 0.7, 0, 0, 1.55);
      aura.addColorStop(0, 'rgba(217,164,65,0.45)');
      aura.addColorStop(1, 'rgba(217,164,65,0)');
      ctx.fillStyle = aura;
      ctx.fillRect(-1.7, -1.7, 3.4, 3.4);
    }
    // sombra no papel, levemente deslocada como luz de janela
    const sh = ctx.createRadialGradient(0.12, 1.27, 0, 0.12, 1.27, 1);
    sh.addColorStop(0, 'rgba(70,35,15,0.42)');
    sh.addColorStop(0.6, 'rgba(70,35,15,0.12)');
    sh.addColorStop(1, 'rgba(70,35,15,0)');
    ctx.save();
    ctx.scale(1, 0.12);
    ctx.fillStyle = sh;
    ctx.beginPath();
    ctx.arc(0.12, 1.27 / 0.12, 1.05, 0, TAU);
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
    const gc = this.scene.ground || ['#ffffff', '#c3d5ee'];
    const gg = ctx.createLinearGradient(0, GROUND - 0.05, 0, 0.9);
    gg.addColorStop(0, gc[0]);
    gg.addColorStop(1, gc[1]);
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
      ctx.font = `${Math.round(R * 0.075)}px Caprasimo, Georgia, serif`;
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

/* ---------- miniaturas dos globos ---------- */

const THUMB_FLAKES = Array.from({ length: 26 }, (_, i) => ({
  x: Math.sin(i * 12.9898) * 0.8,
  y: -0.8 + ((i * 0.6180339) % 1) * 1.25,
  s: 0.012 + (i % 3) * 0.006,
}));

/** Desenha um globo em miniatura (só o vidro com a cena) num canvas quadrado. */
export function drawThumb(canvas, id, t = 1.3) {
  const scene = SCENES[id];
  const ctx = canvas.getContext('2d');
  const size = canvas.width;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.scale(size / 2, size / 2);
  ctx.beginPath();
  ctx.arc(0, 0, 0.97, 0, TAU);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, -1, 0, 0.6);
  sky.addColorStop(0, scene.sky[0]);
  sky.addColorStop(1, scene.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(-1, -1, 2, 2);
  // aproxima a cena para caber no círculo pequeno
  ctx.save();
  ctx.scale(1.28, 1.28);
  ctx.translate(0, -0.14);
  if (scene.back) scene.back(ctx, t);
  ctx.fillStyle = (scene.ground || ['#f4f8ff'])[0];
  ctx.beginPath();
  ctx.moveTo(-1, groundY(-1));
  for (let x = -1; x <= 1.001; x += 0.1) ctx.lineTo(x, groundY(x));
  ctx.lineTo(1, 1.2);
  ctx.lineTo(-1, 1.2);
  ctx.closePath();
  ctx.fill();
  scene.draw(ctx, t);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  for (const f of THUMB_FLAKES) {
    ctx.moveTo(f.x + f.s, f.y);
    ctx.arc(f.x, f.y, f.s, 0, TAU);
  }
  ctx.fill();
  ctx.restore();
  // reflexo do vidro
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.scale(size / 2, size / 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 0.07;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, 0.8, Math.PI * 1.12, Math.PI * 1.38);
  ctx.stroke();
  ctx.restore();
}
