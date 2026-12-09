import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { usePlayfulEffects } from './PlayfulEffectsContext';

/**
 * Built-in animated Robo Rumble SVG crest (used whenever no custom logo is uploaded).
 */
export function RoboLogoEmblem({ size = 36 }: { size?: number }) {
  const { effectiveEnabled } = usePlayfulEffects();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      className="shrink-0"
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="40"
        height="40"
        rx="10"
        fill="var(--rr-accent-soft)"
        stroke="var(--rr-accent)"
        strokeWidth="1.75"
      />
      <g
        transform="translate(22 22)"
        style={{ transformOrigin: '22px 22px' }}
        className={effectiveEnabled ? 'rr-gear-spin' : ''}
      >
        <circle r="11" fill="none" stroke="var(--rr-accent)" strokeWidth="2" strokeDasharray="4 3" />
      </g>
      <rect x="13" y="16" width="18" height="12" rx="4" fill="var(--rr-accent)" />
      <circle cx="18.5" cy="22" r="2" fill="var(--rr-accent-fg)" />
      <circle cx="25.5" cy="22" r="2" fill="var(--rr-accent-fg)" />
      <line x1="22" y1="16" x2="22" y2="11" stroke="var(--rr-accent)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="22" cy="10" r="1.8" fill="var(--rr-accent)" />
    </svg>
  );
}

/**
 * Tactile spring-tilt card wrapper (compositor-only transforms, falls back cleanly when effects are off).
 */
interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export function TiltCard({ children, className = '', style }: TiltCardProps) {
  const { effectiveEnabled, settings } = usePlayfulEffects();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, hover: false });
  const cardRef = useRef<HTMLDivElement | null>(null);

  const allowTilt = effectiveEnabled && settings.cardTilt;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!allowTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const strength = settings.intensity === 'party' ? 7 : settings.intensity === 'subtle' ? 2.5 : 4.5;
    setTilt({
      rx: -py * strength,
      ry: px * strength,
      hover: true,
    });
  };

  const handleLeave = () => {
    if (!tilt.hover && tilt.rx === 0 && tilt.ry === 0) return;
    setTilt({ rx: 0, ry: 0, hover: false });
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      animate={
        allowTilt
          ? {
              rotateX: tilt.rx,
              rotateY: tilt.ry,
              y: tilt.hover ? -2 : 0,
            }
          : { rotateX: 0, rotateY: 0, y: 0 }
      }
      transition={{ type: 'spring', stiffness: 420, damping: 28, mass: 0.6 }}
      style={{
        transformPerspective: 900,
        backgroundColor: 'var(--rr-surface)',
        borderColor: tilt.hover && allowTilt ? 'var(--rr-border-strong)' : 'var(--rr-border)',
        ...style,
      }}
      className={`rounded-xl border transition-colors ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Playful spring button with optional spark burst on click.
 */
interface BouncyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  sparkOnClick?: boolean;
}

export function BouncyButton({
  variant = 'secondary',
  sparkOnClick = false,
  className = '',
  onClick,
  children,
  disabled,
  ...rest
}: BouncyButtonProps) {
  const { effectiveEnabled, sparkFromEvent } = usePlayfulEffects();

  const variantStyle: React.CSSProperties =
    variant === 'primary'
      ? {
          backgroundColor: 'var(--rr-accent)',
          color: 'var(--rr-accent-fg)',
          borderColor: 'transparent',
        }
      : variant === 'danger'
        ? {
            backgroundColor: 'transparent',
            color: 'var(--rr-danger)',
            borderColor: 'var(--rr-border-strong)',
          }
        : variant === 'ghost'
          ? {
              backgroundColor: 'transparent',
              color: 'var(--rr-text-secondary)',
              borderColor: 'transparent',
            }
          : {
              backgroundColor: 'var(--rr-surface-elevated)',
              color: 'var(--rr-text)',
              borderColor: 'var(--rr-border-strong)',
            };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled && sparkOnClick) {
      sparkFromEvent(e, 16);
    }
    onClick?.(e);
  };

  return (
    <motion.button
      whileHover={effectiveEnabled && !disabled ? { scale: 1.025, y: -1 } : undefined}
      whileTap={effectiveEnabled && !disabled ? { scale: 0.96 } : undefined}
      transition={{ type: 'spring', stiffness: 520, damping: 24 }}
      style={variantStyle}
      disabled={disabled}
      onClick={handleClick}
      className={`rr-shimmer-trigger relative inline-flex cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-lg border px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-45 ${className}`}
      {...(rest as Record<string, unknown>)}
    >
      {variant === 'primary' && effectiveEnabled && (
        <span
          aria-hidden="true"
          className="rr-shimmer-bar pointer-events-none absolute inset-y-0 left-0 w-10 bg-white/40 opacity-0"
        />
      )}
      {children}
    </motion.button>
  );
}

/**
 * Smooth rolling tabular number counter for Dashboard KPIs.
 */
export function AnimatedCounter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const { effectiveEnabled } = usePlayfulEffects();
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    if (!effectiveEnabled) {
      setDisplay(value);
      prevRef.current = value;
      return;
    }
    const start = prevRef.current;
    const diff = value - start;
    if (diff === 0) return;

    const duration = 380;
    const t0 = performance.now();
    let raf = 0;

    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(start + diff * eased));
      if (p < 1) raf = window.requestAnimationFrame(step);
      else prevRef.current = value;
    };

    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [value, effectiveEnabled]);

  return (
    <span className="font-mono-num tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

/**
 * Spring-animated toast stack for playful feedback without cluttering the header.
 */
export function PlayfulToastStack() {
  const { toasts, dismissToast } = usePlayfulEffects();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 flex-col items-center gap-2"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 460, damping: 28 }}
            style={{
              backgroundColor: 'var(--rr-surface-elevated)',
              borderColor:
                toast.tone === 'success' ? 'var(--rr-success)' : 'var(--rr-accent)',
              color: 'var(--rr-text)',
            }}
            className="pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-2.5 text-sm font-medium shadow-xl"
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              style={{ color: 'var(--rr-muted)' }}
              className="cursor-pointer hover:opacity-80"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
