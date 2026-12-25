/* ==========================================================================
   J.A.R.V.I.S. Holographic Canvas Engines:
   1) 3D Volumetric Arc Neural Core (interactive drag-to-orbit + state FX)
   2) Orbital Node Radar (interactive clickable relay nodes)
   3) High-DPI Telemetry Sparkline Renderer
   ========================================================================== */

(function () {
  function getAccentRGB() {
    const raw = getComputedStyle(document.documentElement)
      .getPropertyValue('--accent-rgb')
      .trim();
    const parts = raw.split(',').map((n) => parseInt(n.trim(), 10));
    if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
      return parts;
    }
    return [56, 214, 245];
  }

  function rgba(rgb, alpha) {
    return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
  }

  /* ------------------------------------------------------------------------
     1) 3D Holographic Arc Neural Core
     ------------------------------------------------------------------------ */
  class ArcCoreRenderer {
    constructor(canvas, { onCoords, onCoreClick } = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.onCoords = onCoords || (() => {});
      this.onCoreClick = onCoreClick || (() => {});

      this.state = 'idle'; // idle | listening | thinking | speaking | alert
      this.time = 0;
      this.rotY = 0.65;
      this.rotX = 0.28;
      this.velY = 0.004;
      this.velX = 0;
      this.dragging = false;
      this.moved = false;
      this.lastX = 0;
      this.lastY = 0;
      this.shockwaves = [];
      this.energy = 0.4;
      this.targetEnergy = 0.4;

      // Build Fibonacci sphere neural lattice
      this.nodes = this._buildSphereNodes(68);
      this.edges = this._buildEdges(this.nodes, 0.72);

      // Orbiting telemetry dust particles
      this.particles = Array.from({ length: 46 }, (_, i) => ({
        angle: (i / 46) * Math.PI * 2,
        radius: 1.18 + Math.random() * 0.52,
        yOffset: (Math.random() - 0.5) * 0.45,
        speed: (0.18 + Math.random() * 0.32) * (Math.random() > 0.5 ? 1 : -1),
        size: 1 + Math.random() * 1.6,
        alpha: 0.22 + Math.random() * 0.45,
      }));

      this._bindEvents();
      this._resize();
      window.addEventListener('resize', () => this._resize());
      if (typeof ResizeObserver !== 'undefined') {
        this._ro = new ResizeObserver(() => this._resize());
        this._ro.observe(canvas.parentElement);
      }
      this._lastFrame = performance.now();
      requestAnimationFrame((t) => this._loop(t));
    }

    _buildSphereNodes(count) {
      const pts = [];
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < count; i++) {
        const y = 1 - (i / (count - 1)) * 2;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = goldenAngle * i;
        const wobble = 0.92 + ((i * 37) % 100) / 700;
        pts.push({
          x: Math.cos(theta) * r * wobble,
          y: y * wobble,
          z: Math.sin(theta) * r * wobble,
          phase: Math.random() * Math.PI * 2,
          hot: i % 9 === 0,
        });
      }
      return pts;
    }

    _buildEdges(nodes, maxDist) {
      const edges = [];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dz = nodes[i].z - nodes[j].z;
          const d = Math.hypot(dx, dy, dz);
          if (d < maxDist) {
            edges.push([i, j, 1 - d / maxDist]);
          }
        }
      }
      return edges;
    }

    setState(state) {
      this.state = state;
      const map = {
        idle: 0.42,
        listening: 0.78,
        thinking: 1.0,
        speaking: 0.88,
        alert: 1.15,
      };
      this.targetEnergy = map[state] ?? 0.42;
      if (state !== 'idle') {
        this.triggerPulse();
      }
    }

    triggerPulse() {
      this.shockwaves.push({ r: 0.16, alpha: 0.85, speed: 0.85 });
    }

    _bindEvents() {
      const c = this.canvas;
      const getPt = (e) => {
        if (e.touches && e.touches[0]) return { x: e.touches[0].clientX, y: e.touches[0].clientY };
        return { x: e.clientX, y: e.clientY };
      };

      const start = (e) => {
        const pt = getPt(e);
        this.dragging = true;
        this.moved = false;
        this.lastX = pt.x;
        this.lastY = pt.y;
      };

      const move = (e) => {
        if (!this.dragging) return;
        const pt = getPt(e);
        const dx = pt.x - this.lastX;
        const dy = pt.y - this.lastY;
        if (Math.abs(dx) + Math.abs(dy) > 3) this.moved = true;
        this.rotY += dx * 0.0085;
        this.rotX = Math.max(-1.15, Math.min(1.15, this.rotX + dy * 0.007));
        this.velY = dx * 0.0008;
        this.velX = dy * 0.0006;
        this.lastX = pt.x;
        this.lastY = pt.y;
      };

      const end = () => {
        if (this.dragging && !this.moved) {
          this.triggerPulse();
          this.onCoreClick();
        }
        this.dragging = false;
      };

      c.addEventListener('mousedown', start);
      window.addEventListener('mousemove', move);
      window.addEventListener('mouseup', end);
      c.addEventListener('touchstart', start, { passive: true });
      window.addEventListener('touchmove', move, { passive: true });
      window.addEventListener('touchend', end);
    }

    _resize() {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(200, parent.clientWidth);
      const h = Math.max(240, parent.clientHeight);
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.w = w;
      this.h = h;
    }

    _project(x, y, z, radius) {
      const cy = Math.cos(this.rotY);
      const sy = Math.sin(this.rotY);
      const cx = Math.cos(this.rotX);
      const sx = Math.sin(this.rotX);

      // Rotate Y then X
      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;
      const y2 = y * cx - z1 * sx;
      const z2 = y * sx + z1 * cx;

      const fov = 3.2;
      const scale = fov / (fov + z2 + 0.25);
      return {
        x: x1 * radius * scale,
        y: y2 * radius * scale,
        z: z2,
        scale,
      };
    }

    _drawRing3D(ctx, rgb, baseR, rx, ry, rz, alpha, width, dash) {
      const segs = 96;
      const crx = Math.cos(rx), srx = Math.sin(rx);
      const cry = Math.cos(ry), sry = Math.sin(ry);
      const crz = Math.cos(rz), srz = Math.sin(rz);

      ctx.save();
      ctx.strokeStyle = rgba(rgb, alpha);
      ctx.lineWidth = width;
      if (dash) ctx.setLineDash(dash);
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        let x = Math.cos(a);
        let y = Math.sin(a);
        let z = 0;

        // X rot
        let y1 = y * crx - z * srx;
        let z1 = y * srx + z * crx;
        // Y rot
        let x2 = x * cry + z1 * sry;
        let z2 = -x * sry + z1 * cry;
        // Z rot
        let x3 = x2 * crz - y1 * srz;
        let y3 = x2 * srz + y1 * crz;

        const p = this._project(x3 * 1.12, y3 * 1.12, z2 * 1.12, baseR);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.restore();
    }

    _loop(now) {
      const dt = Math.min(0.05, (now - this._lastFrame) / 1000);
      this._lastFrame = now;
      this.time += dt;
      this.energy += (this.targetEnergy - this.energy) * Math.min(1, dt * 4);

      if (!this.dragging) {
        const autoSpeed = 0.0022 + this.energy * 0.0065;
        this.rotY += this.velY + autoSpeed;
        this.velY *= 0.94;
        this.velX *= 0.92;
        this.rotX += this.velX;
        this.rotX += (0.28 - this.rotX) * 0.008;
      }

      this._render(dt);

      if (Math.floor(this.time * 12) !== Math.floor((this.time - dt) * 12)) {
        const az = (((this.rotY * 180) / Math.PI) % 360 + 360) % 360;
        const el = (this.rotX * 180) / Math.PI;
        this.onCoords(az, el, 2.85 + this.energy * 1.42 + Math.sin(this.time * 3) * 0.08);
      }

      requestAnimationFrame((t) => this._loop(t));
    }

    _render(dt) {
      const ctx = this.ctx;
      const w = this.w;
      const h = this.h;
      const cx = w / 2;
      const cy = h / 2;
      const baseR = Math.min(w, h) * 0.275;
      const rgb = this.state === 'alert' ? [255, 79, 94] : getAccentRGB();

      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.translate(cx, cy);

      // Deep volumetric atmospheric glow
      const halo = ctx.createRadialGradient(0, 0, baseR * 0.1, 0, 0, baseR * 2.05);
      halo.addColorStop(0, rgba(rgb, 0.22 * this.energy));
      halo.addColorStop(0.35, rgba(rgb, 0.09));
      halo.addColorStop(0.7, rgba(rgb, 0.025));
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 2.05, 0, Math.PI * 2);
      ctx.fill();

      // Subtle crosshair horizon lines
      ctx.strokeStyle = rgba(rgb, 0.08);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-baseR * 1.9, 0);
      ctx.lineTo(-baseR * 1.28, 0);
      ctx.moveTo(baseR * 1.28, 0);
      ctx.lineTo(baseR * 1.9, 0);
      ctx.moveTo(0, -baseR * 1.65);
      ctx.lineTo(0, -baseR * 1.28);
      ctx.moveTo(0, baseR * 1.28);
      ctx.lineTo(0, baseR * 1.65);
      ctx.stroke();

      // Outer Azimuth Compass Dial
      const dialR = baseR * 1.48;
      ctx.save();
      ctx.rotate(this.time * 0.06);
      ctx.strokeStyle = rgba(rgb, 0.18);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, dialR, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const major = i % 6 === 0;
        const r0 = dialR - (major ? 10 : 5);
        const r1 = dialR;
        ctx.strokeStyle = rgba(rgb, major ? 0.55 : 0.22);
        ctx.lineWidth = major ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.stroke();
      }
      ctx.restore();

      // Segmented Counter-Rotating Precision Arcs
      const drawArcGroup = (r, speed, count, span, width, alpha) => {
        ctx.save();
        ctx.rotate(this.time * speed);
        ctx.strokeStyle = rgba(rgb, alpha);
        ctx.lineWidth = width;
        for (let i = 0; i < count; i++) {
          const start = (i / count) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(0, 0, r, start, start + span);
          ctx.stroke();
        }
        ctx.restore();
      };

      drawArcGroup(baseR * 1.33, -0.18 * (0.7 + this.energy), 3, 1.15, 2.2, 0.38);
      drawArcGroup(baseR * 1.24, 0.28 * (0.7 + this.energy), 6, 0.42, 1.4, 0.52);
      drawArcGroup(baseR * 1.57, 0.04, 4, 0.65, 1.2, 0.16);

      // Audio / State-reactive waveform ring
      if (this.state !== 'idle') {
        const waveR = baseR * 1.15;
        ctx.save();
        ctx.strokeStyle =
          this.state === 'listening'
            ? 'rgba(46, 230, 166, 0.65)'
            : this.state === 'thinking'
            ? 'rgba(245, 166, 35, 0.65)'
            : rgba(rgb, 0.62);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        const steps = 120;
        for (let i = 0; i <= steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const amp =
            (this.state === 'thinking' ? 10 : 7) *
            (0.4 + 0.6 * Math.abs(Math.sin(a * 6 + this.time * 9))) *
            Math.sin(a * 3 - this.time * 5);
          const rr = waveR + amp;
          const x = Math.cos(a) * rr;
          const y = Math.sin(a) * rr;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }

      // 3D Gyroscopic Gimbal Rings
      this._drawRing3D(
        ctx,
        rgb,
        baseR * 1.05,
        this.time * 0.45,
        0.55,
        0.2,
        0.34,
        1.5,
        [14, 7]
      );
      this._drawRing3D(
        ctx,
        rgb,
        baseR * 0.94,
        -0.7,
        this.time * -0.38,
        0.4,
        0.26,
        1.2,
        null
      );

      // Orbiting Data Particles
      for (const p of this.particles) {
        p.angle += p.speed * dt * (0.65 + this.energy * 0.6);
        const px = Math.cos(p.angle) * p.radius;
        const pz = Math.sin(p.angle) * p.radius;
        const py = p.yOffset + Math.sin(this.time * 1.4 + p.angle * 2) * 0.06;
        const pr = this._project(px, py, pz, baseR);
        const depthAlpha = Math.max(0.1, Math.min(1, 0.55 - pr.z * 0.35));
        ctx.fillStyle = rgba(rgb, p.alpha * depthAlpha);
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, p.size * pr.scale, 0, Math.PI * 2);
        ctx.fill();
      }

      // Project Fibonacci Neural Lattice Nodes
      const projected = this.nodes.map((n) => {
        const pulse = 1 + Math.sin(this.time * 2.8 + n.phase) * 0.045 * this.energy;
        const p = this._project(n.x * pulse, n.y * pulse, n.z * pulse, baseR * 0.92);
        return { ...p, hot: n.hot, phase: n.phase };
      });

      // Draw Proximity Neural Filaments
      ctx.lineWidth = 0.85;
      for (const [i, j, strength] of this.edges) {
        const a = projected[i];
        const b = projected[j];
        const avgZ = (a.z + b.z) * 0.5;
        const alpha = strength * Math.max(0.06, 0.34 - avgZ * 0.22) * (0.75 + this.energy * 0.45);
        ctx.strokeStyle = rgba(rgb, Math.min(0.7, alpha));
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      // Draw Neural Nodes depth-sorted
      const sorted = [...projected].sort((a, b) => b.z - a.z);
      for (const n of sorted) {
        const front = Math.max(0.18, Math.min(1, 0.65 - n.z * 0.48));
        const r = (n.hot ? 2.8 : 1.7) * n.scale;
        if (n.hot) {
          ctx.fillStyle = rgba(rgb, front * 0.32);
          ctx.beginPath();
          ctx.arc(n.x, n.y, r * 3.1, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = n.hot
          ? `rgba(240, 252, 255, ${front})`
          : rgba(rgb, front * 0.92);
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Inner Arc Reactor Heart (Photorealistic Multi-Layer Flare)
      const pulseCore = 1 + Math.sin(this.time * (2.6 + this.energy * 2.2)) * 0.08;
      const heartR = baseR * 0.34 * pulseCore;

      const coreGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, heartR * 2.1);
      coreGlow.addColorStop(0, `rgba(255, 255, 255, ${0.9 + this.energy * 0.08})`);
      coreGlow.addColorStop(0.22, rgba(rgb, 0.92));
      coreGlow.addColorStop(0.48, rgba(rgb, 0.28));
      coreGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(0, 0, heartR * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Reactor Triangular/Hex Inner Aperture
      ctx.save();
      ctx.rotate(-this.time * 0.45);
      ctx.strokeStyle = 'rgba(255,255,255,0.72)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const px = Math.cos(a) * heartR * 0.72;
        const py = Math.sin(a) * heartR * 0.72;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      // Energy Shockwaves on click / command
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const s = this.shockwaves[i];
        s.r += s.speed * dt;
        s.alpha -= dt * 0.95;
        if (s.alpha <= 0) {
          this.shockwaves.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = rgba(rgb, s.alpha);
        ctx.lineWidth = 2.2 * s.alpha;
        ctx.beginPath();
        ctx.arc(0, 0, baseR * s.r * 1.45, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  /* ------------------------------------------------------------------------
     2) Orbital Node Radar (Interactive)
     ------------------------------------------------------------------------ */
  class OrbitalRadar {
    constructor(canvas, nodes, onSelect) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.nodes = nodes;
      this.onSelect = onSelect;
      this.selectedId = nodes[0]?.id || null;
      this.angle = 0;

      this._resize();
      window.addEventListener('resize', () => this._resize());
      canvas.addEventListener('click', (e) => this._handleClick(e));
      this._last = performance.now();
      requestAnimationFrame((t) => this._loop(t));
    }

    _resize() {
      const size = Math.max(180, Math.min(240, this.canvas.parentElement.clientWidth - 28));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.size = size;
      this.canvas.style.width = `${size}px`;
      this.canvas.style.height = `${size}px`;
      this.canvas.width = Math.round(size * dpr);
      this.canvas.height = Math.round(size * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    _handleClick(e) {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left - this.size / 2;
      const y = e.clientY - rect.top - this.size / 2;
      const maxR = this.size * 0.44;
      let closest = null;
      let best = 20;
      for (const n of this.nodes) {
        const nx = Math.cos(n.ang) * n.dist * maxR;
        const ny = Math.sin(n.ang) * n.dist * maxR;
        const d = Math.hypot(x - nx, y - ny);
        if (d < best) {
          best = d;
          closest = n;
        }
      }
      if (closest) {
        this.selectedId = closest.id;
        this.onSelect(closest);
      }
    }

    _loop(now) {
      const dt = Math.min(0.05, (now - this._last) / 1000);
      this._last = now;
      this.angle = (this.angle + dt * 1.15) % (Math.PI * 2);
      this._draw();
      requestAnimationFrame((t) => this._loop(t));
    }

    _draw() {
      const ctx = this.ctx;
      const s = this.size;
      const cx = s / 2;
      const cy = s / 2;
      const r = s * 0.44;
      const rgb = getAccentRGB();

      ctx.clearRect(0, 0, s, s);
      ctx.save();
      ctx.translate(cx, cy);

      // Background subtle disk
      const bg = ctx.createRadialGradient(0, 0, 4, 0, 0, r);
      bg.addColorStop(0, rgba(rgb, 0.1));
      bg.addColorStop(1, rgba(rgb, 0.01));
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      // Concentric rings
      for (const mult of [0.33, 0.66, 1]) {
        ctx.strokeStyle = rgba(rgb, mult === 1 ? 0.34 : 0.15);
        ctx.lineWidth = mult === 1 ? 1.2 : 1;
        ctx.beginPath();
        ctx.arc(0, 0, r * mult, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Crosshairs
      ctx.strokeStyle = rgba(rgb, 0.12);
      ctx.beginPath();
      ctx.moveTo(-r, 0);
      ctx.lineTo(r, 0);
      ctx.moveTo(0, -r);
      ctx.lineTo(0, r);
      ctx.stroke();

      // Sweep cone
      const grad = ctx.createConicGradient ? ctx.createConicGradient(this.angle - 0.65, 0, 0) : null;
      if (grad) {
        grad.addColorStop(0, rgba(rgb, 0));
        grad.addColorStop(0.11, rgba(rgb, 0.28));
        grad.addColorStop(0.115, rgba(rgb, 0));
        grad.addColorStop(1, rgba(rgb, 0));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sweep line
      ctx.strokeStyle = rgba(rgb, 0.72);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(this.angle) * r, Math.sin(this.angle) * r);
      ctx.stroke();

      // Uplink vectors between nodes
      ctx.strokeStyle = rgba(rgb, 0.18);
      ctx.lineWidth = 0.8;
      for (let i = 0; i < this.nodes.length; i++) {
        const a = this.nodes[i];
        const b = this.nodes[(i + 1) % this.nodes.length];
        ctx.beginPath();
        ctx.moveTo(Math.cos(a.ang) * a.dist * r, Math.sin(a.ang) * a.dist * r);
        ctx.lineTo(Math.cos(b.ang) * b.dist * r, Math.sin(b.ang) * b.dist * r);
        ctx.stroke();
      }

      // Relay nodes
      for (const n of this.nodes) {
        const nx = Math.cos(n.ang) * n.dist * r;
        const ny = Math.sin(n.ang) * n.dist * r;
        const sel = n.id === this.selectedId;
        if (sel) {
          ctx.strokeStyle = rgba(rgb, 0.9);
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.arc(nx, ny, 9, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = n.status === 'ALERT' ? '#ff4f5e' : sel ? '#ffffff' : rgba(rgb, 0.95);
        ctx.beginPath();
        ctx.arc(nx, ny, sel ? 3.8 : 2.9, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  /* ------------------------------------------------------------------------
     3) Sparkline Helper
     ------------------------------------------------------------------------ */
  function drawSparkline(canvas, data) {
    if (!canvas || !data.length) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 240;
    const h = canvas.clientHeight || 34;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const rgb = getAccentRGB();
    const step = w / Math.max(1, data.length - 1);

    // Fill area
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, rgba(rgb, 0.28));
    grad.addColorStop(1, rgba(rgb, 0));

    ctx.beginPath();
    data.forEach((v, i) => {
      const x = i * step;
      const y = h - 3 - (Math.max(0, Math.min(100, v)) / 100) * (h - 6);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Stroke line
    ctx.beginPath();
    data.forEach((v, i) => {
      const x = i * step;
      const y = h - 3 - (Math.max(0, Math.min(100, v)) / 100) * (h - 6);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = rgba(rgb, 0.92);
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  window.ArcCoreRenderer = ArcCoreRenderer;
  window.OrbitalRadar = OrbitalRadar;
  window.drawSparkline = drawSparkline;
})();
