import { useEffect, useRef } from 'react';
import { usePlayfulEffects } from './PlayfulEffectsContext';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  drag: number;
  shape: 'rect' | 'circle' | 'gear' | 'star' | 'trail';
}

interface ShockWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  alpha: number;
}

function drawStar(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.42;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawMiniGearFill(ctx: CanvasRenderingContext2D, r: number) {
  const teeth = 6;
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i * Math.PI) / teeth;
    const rad = i % 2 === 0 ? r : r * 0.68;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export function CelebrationOverlay() {
  const { effectiveEnabled, settings, palette, subscribeCanvas } = usePlayfulEffects();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const wavesRef = useRef<ShockWave[]>([]);
  const lastTrailTimeRef = useRef(0);
  const paletteRef = useRef(palette);
  paletteRef.current = palette;

  const cursorSparksRef = useRef(settings.cursorSparks);
  cursorSparksRef.current = settings.cursorSparks;

  const intensityRef = useRef(settings.intensity);
  intensityRef.current = settings.intensity;

  useEffect(() => {
    if (!effectiveEnabled) {
      particlesRef.current = [];
      wavesRef.current = [];
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const pickColor = () => {
      const colors = paletteRef.current;
      return colors[Math.floor(Math.random() * colors.length)] || '#F59E0B';
    };

    const unsub = subscribeCanvas((evt) => {
      if (evt.type === 'confetti') {
        const ox = evt.originX ?? width * 0.5;
        const oy = evt.originY ?? height * 0.35;
        const count = evt.count ?? 56;
        const shapes: Particle['shape'][] = ['rect', 'circle', 'gear', 'star'];
        for (let i = 0; i < count; i++) {
          const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.45;
          const speed = 4.5 + Math.random() * 9.5;
          particlesRef.current.push({
            x: ox + (Math.random() - 0.5) * 40,
            y: oy + (Math.random() - 0.5) * 24,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 2.2,
            size: 4.5 + Math.random() * 5.5,
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.22,
            color: pickColor(),
            alpha: 1,
            life: 0,
            maxLife: 70 + Math.random() * 45,
            gravity: 0.22,
            drag: 0.982,
            shape: shapes[i % shapes.length],
          });
        }
      } else if (evt.type === 'spark') {
        const count = evt.count ?? 18;
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
          const speed = 2.2 + Math.random() * 5.2;
          particlesRef.current.push({
            x: evt.x,
            y: evt.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 2.5 + Math.random() * 3.5,
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.2,
            color: pickColor(),
            alpha: 1,
            life: 0,
            maxLife: 28 + Math.random() * 18,
            gravity: 0.08,
            drag: 0.94,
            shape: i % 3 === 0 ? 'star' : 'circle',
          });
        }
      } else if (evt.type === 'wave') {
        wavesRef.current.push({
          x: evt.x,
          y: evt.y,
          radius: 12,
          maxRadius: Math.hypot(width, height) * 0.85,
          color: evt.color,
          alpha: 0.38,
        });
      }
    });

    const onPointerMove = (e: PointerEvent) => {
      if (!cursorSparksRef.current) return;
      const now = performance.now();
      const throttle = intensityRef.current === 'party' ? 24 : intensityRef.current === 'subtle' ? 68 : 42;
      if (now - lastTrailTimeRef.current < throttle) return;
      lastTrailTimeRef.current = now;
      if (particlesRef.current.length > 260) return;

      particlesRef.current.push({
        x: e.clientX,
        y: e.clientY,
        vx: (Math.random() - 0.5) * 0.9,
        vy: -0.4 - Math.random() * 0.7,
        size: 2.2 + Math.random() * 2.2,
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.14,
        color: pickColor(),
        alpha: 0.72,
        life: 0,
        maxLife: 24 + Math.random() * 12,
        gravity: 0.01,
        drag: 0.96,
        shape: 'trail',
      });
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;

    const tick = () => {
      const particles = particlesRef.current;
      const waves = wavesRef.current;

      ctx.clearRect(0, 0, width, height);

      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        w.radius += (w.maxRadius - w.radius) * 0.11 + 8;
        w.alpha *= 0.91;
        ctx.save();
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
        ctx.strokeStyle = w.color;
        ctx.globalAlpha = Math.max(0, w.alpha);
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
        if (w.alpha < 0.015 || w.radius >= w.maxRadius) {
          waves.splice(i, 1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;

        const progress = p.life / p.maxLife;
        const fade = progress > 0.65 ? (1 - progress) / 0.35 : 1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, p.alpha * fade);
        ctx.fillStyle = p.color;

        if (p.shape === 'rect') {
          ctx.fillRect(-p.size * 0.6, -p.size * 0.38, p.size * 1.2, p.size * 0.76);
        } else if (p.shape === 'gear') {
          drawMiniGearFill(ctx, p.size * 0.75);
        } else if (p.shape === 'star') {
          drawStar(ctx, p.size * 0.85);
        } else if (p.shape === 'trail') {
          const s = p.size * (1 - progress * 0.5);
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(0.8, s), 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      unsub();
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [effectiveEnabled, subscribeCanvas]);

  if (!effectiveEnabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
}
