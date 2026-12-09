import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { usePlayfulEffects } from './PlayfulEffectsContext';

const FUN_QUIPS = [
  'All bolts torqued and ready!',
  'LiPo packs balanced. Let’s build!',
  'Need a spark? Click a task to complete it!',
  'Test box latch checked—spin up!',
  'Eight workshop themes ready in Site Settings!',
  'Servo calibration looking smooth today.',
];

export function RoboMascot() {
  const {
    settings,
    effectiveEnabled,
    botReaction,
    cheerBot,
    sparkAt,
    burstConfetti,
    updateSettings,
  } = usePlayfulEffects();

  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [isBlinking, setIsBlinking] = useState(false);
  const [hopCount, setHopCount] = useState(0);
  const botRef = useRef<HTMLButtonElement | null>(null);
  const quipIdxRef = useRef(0);

  // Subtle eye tracking toward the pointer
  useEffect(() => {
    if (!effectiveEnabled || !settings.mascotVisible) return;
    const onMove = (e: PointerEvent) => {
      const el = botRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const maxPull = 3.2;
      const scale = Math.min(1, dist / 240);
      setEyeOffset({
        x: (dx / dist) * maxPull * scale,
        y: (dy / dist) * maxPull * scale,
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [effectiveEnabled, settings.mascotVisible]);

  // Natural blinking rhythm
  useEffect(() => {
    if (!settings.mascotVisible) return;
    const interval = window.setInterval(() => {
      setIsBlinking(true);
      window.setTimeout(() => setIsBlinking(false), 150);
    }, 4200);
    return () => window.clearInterval(interval);
  }, [settings.mascotVisible]);

  if (!settings.mascotVisible) return null;

  const mood = botReaction?.mood ?? 'idle';

  const handleBoop = (e: React.MouseEvent<HTMLButtonElement>) => {
    setHopCount((c) => c + 1);
    const msg = FUN_QUIPS[quipIdxRef.current % FUN_QUIPS.length];
    quipIdxRef.current += 1;
    sparkAt(e.clientX, e.clientY, 22);
    if (quipIdxRef.current % 3 === 0) {
      burstConfetti({ x: e.clientX, y: e.clientY - 20 }, 38);
      cheerBot('celebrate', msg);
    } else {
      cheerBot('happy', msg);
    }
  };

  return (
    <div className="fixed right-5 bottom-5 z-40 flex flex-col items-end gap-2">
      <AnimatePresence>
        {botReaction && (
          <motion.div
            key={botReaction.id}
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 26 }}
            style={{
              backgroundColor: 'var(--rr-surface-elevated)',
              borderColor: 'var(--rr-border-strong)',
              color: 'var(--rr-text)',
            }}
            className="max-w-[230px] rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed shadow-lg"
          >
            <p className="font-medium">{botReaction.message}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="group relative flex items-center">
        <button
          type="button"
          onClick={() => updateSettings({ mascotVisible: false })}
          aria-label="Hide workshop bot"
          title="Hide Bolt (re-enable in Site Settings)"
          style={{
            backgroundColor: 'var(--rr-surface-elevated)',
            borderColor: 'var(--rr-border-strong)',
            color: 'var(--rr-muted)',
          }}
          className="absolute -top-2 -right-1 z-10 flex h-5 w-5 items-center justify-center rounded-full border opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
        >
          <X className="h-3 w-3" />
        </button>

        <motion.button
          ref={botRef}
          type="button"
          onClick={handleBoop}
          aria-label="Interact with Bolt, the Robo Rumble mascot"
          title="Click Bolt for a spark boost!"
          key={hopCount}
          initial={hopCount > 0 ? { y: 0, rotate: 0, scale: 1 } : false}
          animate={
            mood === 'celebrate'
              ? { y: [0, -14, 0, -8, 0], rotate: [0, -8, 8, -4, 0], scale: [1, 1.08, 1] }
              : hopCount > 0
                ? { y: [0, -10, 0], scale: [1, 1.06, 0.97, 1] }
                : { y: 0, rotate: 0, scale: 1 }
          }
          whileHover={effectiveEnabled ? { scale: 1.08, y: -3 } : undefined}
          whileTap={effectiveEnabled ? { scale: 0.92 } : undefined}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          style={{
            backgroundColor: 'var(--rr-surface)',
            borderColor: 'var(--rr-border-strong)',
          }}
          className={`flex h-16 w-16 cursor-pointer items-center justify-center rounded-2xl border shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 ${
            effectiveEnabled ? 'rr-float-slow' : ''
          }`}
        >
          <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
            {/* Antenna */}
            <g className={effectiveEnabled ? 'rr-antenna-wiggle' : ''}>
              <line
                x1="32"
                y1="14"
                x2="32"
                y2="6"
                stroke="var(--rr-accent)"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <circle cx="32" cy="5.5" r="3" fill="var(--rr-accent)" />
            </g>

            {/* Ears / Side Bolts */}
            <rect x="7" y="25" width="5" height="12" rx="2" fill="var(--rr-muted)" />
            <rect x="52" y="25" width="5" height="12" rx="2" fill="var(--rr-muted)" />

            {/* Robot Head Shell */}
            <rect
              x="12"
              y="14"
              width="40"
              height="34"
              rx="10"
              fill="var(--rr-surface-elevated)"
              stroke="var(--rr-accent)"
              strokeWidth="2.4"
            />

            {/* Visor Screen */}
            <rect x="17" y="21" width="30" height="16" rx="5" fill="#0B0F1A" />

            {/* Expressive LED Eyes */}
            <g transform={`translate(${eyeOffset.x}, ${eyeOffset.y})`}>
              {mood === 'happy' || mood === 'celebrate' ? (
                <>
                  <path
                    d="M22 30 Q25.5 25.5 29 30"
                    fill="none"
                    stroke="var(--rr-accent)"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M35 30 Q38.5 25.5 42 30"
                    fill="none"
                    stroke="var(--rr-accent)"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                </>
              ) : isBlinking ? (
                <>
                  <line x1="22" y1="29" x2="28" y2="29" stroke="var(--rr-accent)" strokeWidth="2.4" strokeLinecap="round" />
                  <line x1="36" y1="29" x2="42" y2="29" stroke="var(--rr-accent)" strokeWidth="2.4" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="25.5" cy="29" r="3.1" fill="var(--rr-accent)" />
                  <circle cx="38.5" cy="29" r="3.1" fill="var(--rr-accent)" />
                  <circle cx="26.5" cy="28" r="1" fill="#FFFFFF" />
                  <circle cx="39.5" cy="28" r="1" fill="#FFFFFF" />
                </>
              )}
            </g>

            {/* Mouth / Smile */}
            {mood === 'celebrate' || mood === 'happy' ? (
              <path
                d="M26 41 Q32 45.5 38 41"
                fill="none"
                stroke="var(--rr-accent)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            ) : (
              <line
                x1="27"
                y1="42"
                x2="37"
                y2="42"
                stroke="var(--rr-text-secondary)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}

            {/* Little treads / wheels base */}
            <rect x="20" y="50" width="24" height="5" rx="2.5" fill="var(--rr-muted)" opacity="0.65" />
          </svg>
        </motion.button>
      </div>
    </div>
  );
}
