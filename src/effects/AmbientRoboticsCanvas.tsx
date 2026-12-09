import { useEffect, useRef } from 'react';
import { usePlayfulEffects } from './PlayfulEffectsContext';

interface FloatingPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  kind: 'gear' | 'hex' | 'spark' | 'plus';
  color: string;
  alpha: number;
}

function drawMiniGear(ctx: CanvasRenderingContext2D, r: number, teeth: number) {
  const outer = r;
  const inner = r * 0.72;
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i * Math.PI) / teeth;
    const rad = i % 2 === 0 ? outer : inner;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
  ctx.stroke();
}

function drawHexNut(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2);
  ctx.stroke();
}

export function AmbientRoboticsCanvas() {
  const { effectiveEnabled, settings, palette } = usePlayfulEffects();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -999,
    y: -999,
    active: false,
  });

  const active = effectiveEnabled && settings.ambientParticles;

  useEffect(() => {
    if (!active) return;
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

    const baseCount = settings.intensity === 'party' ? 30 : settings.intensity === 'subtle' ? 12 : 20;
    const kinds: FloatingPiece['kind'][] = ['gear', 'hex', 'spark', 'plus'];

    const pieces: FloatingPiece[] = Array.from({ length: baseCount }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.15 - Math.random() * 0.25,
      size: 6 + Math.random() * 10,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.012,
      kind: kinds[idx % kinds.length],
      color: palette[idx % palette.length] || '#F59E0B',
      alpha: 0.14 + Math.random() * 0.16,
    }));

    const onMove = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
    };
    const onLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);

    let rafId = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const ptr = pointerRef.current;

      for (const p of pieces) {
        if (ptr.active) {
          const dx = p.x - ptr.x;
          const dy = p.y - ptr.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < 130) {
            const push = (1 - dist / 130) * 0.16;
            p.vx += (dx / dist) * push;
            p.vy += (dy / dist) * push;
          }
        }

        // Gentle velocity damping
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 - 0.004;
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.spin;

        if (p.y < -30) {
          p.y = height + 24;
          p.x = Math.random() * width;
          p.vy = -0.18 - Math.random() * 0.24;
        }
        if (p.x < -30) p.x = width + 24;
        if (p.x > width + 30) p.x = -24;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = p.alpha;
        ctx.strokeStyle = p.color;
        ctx.fillStyle = p.color;
        ctx.lineWidth = 1.25;

        if (p.kind === 'gear') {
          drawMiniGear(ctx, p.size, 6);
        } else if (p.kind === 'hex') {
          drawHexNut(ctx, p.size * 0.85);
        } else if (p.kind === 'plus') {
          const s = p.size * 0.55;
          ctx.beginPath();
          ctx.moveTo(-s, 0);
          ctx.lineTo(s, 0);
          ctx.moveTo(0, -s);
          ctx.lineTo(0, s);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(2, p.size * 0.22), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, [active, palette, settings.intensity]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
