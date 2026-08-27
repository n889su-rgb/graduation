/**
 * Graduation Celebration & Particle Physics Engine
 * Handles gold confetti bursts, vector graduation caps, and firework sparkles.
 */

class CelebrationEngine {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.particles = [];
    this.caps = [];
    this.animationFrame = null;
    this.colors = ['#d4af37', '#ffd700', '#ffffff', '#e6ca65', '#b8860b', '#f7e7a9', '#c0c0c0'];
    this.init();
  }

  init() {
    this.canvas = document.getElementById('particles-canvas');
    if (!this.canvas) {
      this.canvas = document.createElement('canvas');
      this.canvas.id = 'particles-canvas';
      document.body.appendChild(this.canvas);
    }
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  createConfettiParticle(x, y, isCannon = false) {
    const angle = isCannon ? (Math.random() * Math.PI * 0.8) + (Math.PI * 0.1) : Math.random() * Math.PI * 2;
    const speed = isCannon ? (Math.random() * 14 + 10) : (Math.random() * 6 + 2);
    return {
      type: 'confetti',
      x: x || window.innerWidth / 2,
      y: y || window.innerHeight / 2,
      vx: Math.cos(angle) * speed * (isCannon ? (Math.random() > 0.5 ? 1 : -1) : 1),
      vy: isCannon ? -Math.sin(angle) * speed : Math.sin(angle) * speed,
      size: Math.random() * 8 + 4,
      color: this.colors[Math.floor(Math.random() * this.colors.length)],
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 12,
      shape: Math.random() > 0.4 ? 'rect' : 'circle',
      gravity: 0.28,
      drag: 0.98,
      opacity: 1,
      fade: Math.random() * 0.008 + 0.004
    };
  }

  createGraduationCap(x, y) {
    return {
      type: 'cap',
      x: x || Math.random() * window.innerWidth,
      y: y || -20,
      vx: (Math.random() - 0.5) * 3,
      vy: Math.random() * 3 + 2,
      size: Math.random() * 10 + 24,
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 3,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.04,
      opacity: 1,
      gravity: 0.08
    };
  }

  burst(x = window.innerWidth / 2, y = window.innerHeight / 2, count = 80) {
    for (let i = 0; i < count; i++) {
      this.particles.push(this.createConfettiParticle(x, y, false));
    }
    if (!this.animationFrame) {
      this.animate();
    }
  }

  doubleCannon() {
    // Left Cannon
    for (let i = 0; i < 60; i++) {
      const p = this.createConfettiParticle(50, window.innerHeight - 50, true);
      p.vx = Math.abs(p.vx);
      this.particles.push(p);
    }
    // Right Cannon
    for (let i = 0; i < 60; i++) {
      const p = this.createConfettiParticle(window.innerWidth - 50, window.innerHeight - 50, true);
      p.vx = -Math.abs(p.vx);
      this.particles.push(p);
    }
    if (!this.animationFrame) {
      this.animate();
    }
  }

  throwCaps(count = 18) {
    for (let i = 0; i < count; i++) {
      this.caps.push(this.createGraduationCap(
        Math.random() * window.innerWidth,
        -10 - (Math.random() * 100)
      ));
    }
    if (!this.animationFrame) {
      this.animate();
    }
  }

  // Draw clean vector graduation mortarboard
  drawCap(ctx, cap) {
    ctx.save();
    ctx.translate(cap.x, cap.y);
    ctx.rotate((cap.rotation * Math.PI) / 180);
    ctx.globalAlpha = cap.opacity;
    
    const w = cap.size;
    const h = cap.size * 0.45;

    // Cap Diamond (Top Mortarboard)
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(w, 0);
    ctx.lineTo(0, h);
    ctx.lineTo(-w, 0);
    ctx.closePath();
    ctx.fillStyle = '#1e293b';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#d4af37';
    ctx.stroke();

    // Cap Skullcap bottom base
    ctx.beginPath();
    ctx.moveTo(-w * 0.45, 0);
    ctx.quadraticCurveTo(0, h * 1.8, w * 0.45, 0);
    ctx.closePath();
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.strokeStyle = '#aa820a';
    ctx.stroke();

    // Gold Button Center
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#fef3bd';
    ctx.fill();

    // Gold Tassel String & Tassel
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(w * 0.5, h * 0.4, w * 0.65, h * 1.2);
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(w * 0.65, h * 1.25, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd700';
    ctx.fill();
    
    ctx.restore();
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Update and draw confetti
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= p.drag;
      p.rotation += p.rotSpeed;
      p.opacity -= p.fade;

      if (p.opacity <= 0 || p.y > this.canvas.height + 50) {
        this.particles.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate((p.rotation * Math.PI) / 180);
      this.ctx.globalAlpha = Math.max(0, p.opacity);
      this.ctx.fillStyle = p.color;

      if (p.shape === 'circle') {
        this.ctx.beginPath();
        this.ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        this.ctx.fill();
      } else {
        this.ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      }
      this.ctx.restore();
    }

    // Update and draw caps
    for (let i = this.caps.length - 1; i >= 0; i--) {
      const cap = this.caps[i];
      cap.wobble += cap.wobbleSpeed;
      cap.x += Math.sin(cap.wobble) * 1.5 + cap.vx;
      cap.y += cap.vy;
      cap.rotation += cap.rotSpeed;

      if (cap.y > this.canvas.height + 60) {
        this.caps.splice(i, 1);
        continue;
      }

      this.drawCap(this.ctx, cap);
    }

    if (this.particles.length > 0 || this.caps.length > 0) {
      this.animationFrame = requestAnimationFrame(() => this.animate());
    } else {
      this.animationFrame = null;
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  celebrateGrandOpening() {
    this.doubleCannon();
    this.throwCaps(15);
    setTimeout(() => {
      this.burst(window.innerWidth * 0.3, window.innerHeight * 0.4, 40);
      this.burst(window.innerWidth * 0.7, window.innerHeight * 0.4, 40);
    }, 400);
  }
}

window.Celebration = new CelebrationEngine();
