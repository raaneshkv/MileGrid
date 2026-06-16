import React, { useRef, useEffect, useState } from 'react';

// Particle Network Flow-Field Canvas
// Dark deep-space background with sapphire-indigo particle nodes connected by glowing lines.
// Mouse/touch attracts nearby particles. Periodic signal pulses travel along connections.
export default function SmartCityCanvas() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const mouse = useRef({ x: -9999, y: -9999, active: false });
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // ── Particle system ───────────────────────────────────────────────────
    const NUM_PARTICLES = 90;
    const MAX_CONNECT_DIST = 160;
    const MOUSE_ATTRACT_DIST = 200;
    const MOUSE_ATTRACT_STRENGTH = 0.022;

    const COLORS = [
      { r: 59,  g: 130, b: 246 },  // sapphire blue
      { r: 99,  g: 102, b: 241 },  // indigo
      { r: 6,   g: 182, b: 212 },  // cyan
      { r: 16,  g: 185, b: 129 },  // emerald (accent)
      { r: 139, g: 92,  b: 246 },  // violet
    ];

    const particles = Array.from({ length: NUM_PARTICLES }, () => {
      const col = COLORS[Math.floor(Math.random() * COLORS.length)];
      const radius = 1.2 + Math.random() * 2.2;
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        radius,
        baseRadius: radius,
        col,
        alpha: 0.4 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 0.8,
      };
    });

    // ── Signal pulses ─────────────────────────────────────────────────────
    const pulses = [];
    const spawnPulse = () => {
      // pick a random connected pair
      const i = Math.floor(Math.random() * particles.length);
      const pA = particles[i];
      // find a neighbor
      let bestJ = -1, bestDist = Infinity;
      for (let j = 0; j < particles.length; j++) {
        if (j === i) continue;
        const dx = pA.x - particles[j].x;
        const dy = pA.y - particles[j].y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < MAX_CONNECT_DIST && d < bestDist) { bestDist = d; bestJ = j; }
      }
      if (bestJ === -1) return;
      const col = COLORS[Math.floor(Math.random() * 3)];
      pulses.push({ fromIdx: i, toIdx: bestJ, t: 0, col });
    };
    const pulseInterval = setInterval(spawnPulse, 1200);

    // ── Mouse / Touch events ──────────────────────────────────────────────
    const onMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
    };
    const onTouchMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const t = e.touches[0];
      mouse.current = { x: t.clientX - rect.left, y: t.clientY - rect.top, active: true };
    };
    const onMouseLeave = () => { mouse.current = { x: -9999, y: -9999, active: false }; };

    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('touchmove', onTouchMove, { passive: true });
    canvas.addEventListener('touchstart', onTouchMove, { passive: true });
    canvas.addEventListener('mouseleave', onMouseLeave);
    canvas.addEventListener('touchend', onMouseLeave);

    // ── Draw loop ─────────────────────────────────────────────────────────
    let time = 0;
    const draw = () => {
      const W = canvas.width, H = canvas.height;
      time += 0.008;

      // Background: deep radial gradient
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 0, W * 0.5, H * 0.5, Math.max(W, H) * 0.75);
      bg.addColorStop(0, '#060d1c');
      bg.addColorStop(0.5, '#040a15');
      bg.addColorStop(1, '#020509');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Faint grid overlay (very subtle)
      ctx.strokeStyle = 'rgba(59,130,246,0.025)';
      ctx.lineWidth = 1;
      const gStep = 80;
      for (let x = 0; x < W; x += gStep) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let y = 0; y < H; y += gStep) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }

      // Update + draw particles
      const mx = mouse.current.x, my = mouse.current.y;
      particles.forEach(p => {
        // Mouse attraction
        if (mouse.current.active) {
          const dx = mx - p.x, dy = my - p.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < MOUSE_ATTRACT_DIST && d > 1) {
            p.vx += (dx / d) * MOUSE_ATTRACT_STRENGTH;
            p.vy += (dy / d) * MOUSE_ATTRACT_STRENGTH;
          }
        }

        // Slow drift + damping
        p.vx *= 0.98;
        p.vy *= 0.98;
        p.vx += (Math.random() - 0.5) * 0.012;
        p.vy += (Math.random() - 0.5) * 0.012;
        // Clamp speed
        const spd = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (spd > 1.4) { p.vx *= 1.4 / spd; p.vy *= 1.4 / spd; }

        p.x += p.vx;
        p.y += p.vy;

        // Soft boundary bounce
        if (p.x < 0) { p.x = 0; p.vx *= -1; }
        if (p.x > W) { p.x = W; p.vx *= -1; }
        if (p.y < 0) { p.y = 0; p.vy *= -1; }
        if (p.y > H) { p.y = H; p.vy *= -1; }

        // Breathing size
        const breathe = 1 + 0.25 * Math.sin(time * p.speed + p.phase);
        const r = p.baseRadius * breathe;

        // Draw glowing node
        const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 3.5);
        grd.addColorStop(0, `rgba(${p.col.r},${p.col.g},${p.col.b},${p.alpha})`);
        grd.addColorStop(0.4, `rgba(${p.col.r},${p.col.g},${p.col.b},${p.alpha * 0.5})`);
        grd.addColorStop(1, `rgba(${p.col.r},${p.col.g},${p.col.b},0)`);
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 3.5, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.col.r},${p.col.g},${p.col.b},${p.alpha})`;
        ctx.fill();
      });

      // Draw connection lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const pA = particles[i], pB = particles[j];
          const dx = pA.x - pB.x, dy = pA.y - pB.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < MAX_CONNECT_DIST) {
            const opacity = (1 - dist / MAX_CONNECT_DIST) * 0.18;
            const col = pA.col;
            ctx.beginPath();
            ctx.moveTo(pA.x, pA.y);
            ctx.lineTo(pB.x, pB.y);
            ctx.strokeStyle = `rgba(${col.r},${col.g},${col.b},${opacity})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      // Mouse glow orb
      if (mouse.current.active) {
        const grd2 = ctx.createRadialGradient(mx, my, 0, mx, my, 120);
        grd2.addColorStop(0, 'rgba(59,130,246,0.08)');
        grd2.addColorStop(0.5, 'rgba(99,102,241,0.04)');
        grd2.addColorStop(1, 'rgba(59,130,246,0)');
        ctx.beginPath();
        ctx.arc(mx, my, 120, 0, Math.PI * 2);
        ctx.fillStyle = grd2;
        ctx.fill();
      }

      // Draw signal pulses
      for (let k = pulses.length - 1; k >= 0; k--) {
        const pulse = pulses[k];
        pulse.t += 0.032;
        if (pulse.t >= 1) { pulses.splice(k, 1); continue; }
        const pA = particles[pulse.fromIdx], pB = particles[pulse.toIdx];
        const px = pA.x + (pB.x - pA.x) * pulse.t;
        const py = pA.y + (pB.y - pA.y) * pulse.t;
        const fade = 1 - Math.abs(pulse.t * 2 - 1); // peak at t=0.5
        const grd3 = ctx.createRadialGradient(px, py, 0, px, py, 6);
        const c = pulse.col;
        grd3.addColorStop(0, `rgba(${c.r},${c.g},${c.b},${0.9 * fade})`);
        grd3.addColorStop(1, `rgba(${c.r},${c.g},${c.b},0)`);
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fillStyle = grd3;
        ctx.fill();
      }

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animRef.current);
      clearInterval(pulseInterval);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchstart', onTouchMove);
      canvas.removeEventListener('mouseleave', onMouseLeave);
      canvas.removeEventListener('touchend', onMouseLeave);
    };
  }, []);

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }}>
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  );
}
