import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { EffectsSettings } from '../types';

export type BotMood = 'idle' | 'happy' | 'celebrate' | 'wave' | 'thinking';

export interface BotReaction {
  id: number;
  mood: BotMood;
  message: string;
}

export interface ToastNotice {
  id: number;
  message: string;
  tone: 'accent' | 'success' | 'info';
}

export type CanvasEffectEvent =
  | { type: 'confetti'; originX?: number; originY?: number; count?: number }
  | { type: 'spark'; x: number; y: number; count?: number }
  | { type: 'wave'; x: number; y: number; color: string };

type CanvasListener = (event: CanvasEffectEvent) => void;

interface PlayfulEffectsContextValue {
  settings: EffectsSettings;
  reducedMotion: boolean;
  effectiveEnabled: boolean;
  palette: string[];
  botReaction: BotReaction | null;
  toasts: ToastNotice[];
  updateSettings: (patch: Partial<EffectsSettings>) => void;
  burstConfetti: (origin?: { x: number; y: number }, count?: number) => void;
  sparkAt: (x: number, y: number, count?: number) => void;
  sparkFromEvent: (e: React.MouseEvent, count?: number) => void;
  themeWave: (x: number, y: number, color: string) => void;
  cheerBot: (mood: BotMood, message: string) => void;
  pushToast: (message: string, tone?: ToastNotice['tone']) => void;
  dismissToast: (id: number) => void;
  subscribeCanvas: (listener: CanvasListener) => () => void;
}

const PlayfulEffectsContext = createContext<PlayfulEffectsContextValue | null>(null);

interface ProviderProps {
  settings: EffectsSettings;
  onChangeSettings: (next: EffectsSettings) => void;
  palette: string[];
  children: React.ReactNode;
}

export function PlayfulEffectsProvider({
  settings,
  onChangeSettings,
  palette,
  children,
}: ProviderProps) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [botReaction, setBotReaction] = useState<BotReaction | null>(null);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const listenersRef = useRef<Set<CanvasListener>>(new Set());
  const botTimerRef = useRef<number | null>(null);
  const idCounterRef = useRef(1);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const effectiveEnabled = settings.enabled && !reducedMotion;

  const emitCanvas = useCallback((evt: CanvasEffectEvent) => {
    listenersRef.current.forEach((fn) => fn(evt));
  }, []);

  const subscribeCanvas = useCallback((listener: CanvasListener) => {
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  const updateSettings = useCallback(
    (patch: Partial<EffectsSettings>) => {
      onChangeSettings({ ...settings, ...patch });
    },
    [settings, onChangeSettings]
  );

  const burstConfetti = useCallback(
    (origin?: { x: number; y: number }, count?: number) => {
      if (!effectiveEnabled || !settings.celebrations) return;
      const multiplier = settings.intensity === 'party' ? 1.55 : settings.intensity === 'subtle' ? 0.55 : 1;
      emitCanvas({
        type: 'confetti',
        originX: origin?.x,
        originY: origin?.y,
        count: Math.round((count ?? 56) * multiplier),
      });
    },
    [effectiveEnabled, settings.celebrations, settings.intensity, emitCanvas]
  );

  const sparkAt = useCallback(
    (x: number, y: number, count?: number) => {
      if (!effectiveEnabled || !settings.celebrations) return;
      const multiplier = settings.intensity === 'party' ? 1.4 : settings.intensity === 'subtle' ? 0.6 : 1;
      emitCanvas({
        type: 'spark',
        x,
        y,
        count: Math.round((count ?? 18) * multiplier),
      });
    },
    [effectiveEnabled, settings.celebrations, settings.intensity, emitCanvas]
  );

  const sparkFromEvent = useCallback(
    (e: React.MouseEvent, count?: number) => {
      sparkAt(e.clientX, e.clientY, count);
    },
    [sparkAt]
  );

  const themeWave = useCallback(
    (x: number, y: number, color: string) => {
      if (!effectiveEnabled) return;
      emitCanvas({ type: 'wave', x, y, color });
    },
    [effectiveEnabled, emitCanvas]
  );

  const cheerBot = useCallback((mood: BotMood, message: string) => {
    const id = idCounterRef.current++;
    setBotReaction({ id, mood, message });
    if (botTimerRef.current) window.clearTimeout(botTimerRef.current);
    botTimerRef.current = window.setTimeout(() => {
      setBotReaction((current) => (current?.id === id ? null : current));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((message: string, tone: ToastNotice['tone'] = 'accent') => {
    const id = idCounterRef.current++;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const value = useMemo<PlayfulEffectsContextValue>(
    () => ({
      settings,
      reducedMotion,
      effectiveEnabled,
      palette,
      botReaction,
      toasts,
      updateSettings,
      burstConfetti,
      sparkAt,
      sparkFromEvent,
      themeWave,
      cheerBot,
      pushToast,
      dismissToast,
      subscribeCanvas,
    }),
    [
      settings,
      reducedMotion,
      effectiveEnabled,
      palette,
      botReaction,
      toasts,
      updateSettings,
      burstConfetti,
      sparkAt,
      sparkFromEvent,
      themeWave,
      cheerBot,
      pushToast,
      dismissToast,
      subscribeCanvas,
    ]
  );

  return <PlayfulEffectsContext.Provider value={value}>{children}</PlayfulEffectsContext.Provider>;
}

export function usePlayfulEffects(): PlayfulEffectsContextValue {
  const ctx = useContext(PlayfulEffectsContext);
  if (!ctx) {
    throw new Error('usePlayfulEffects must be used inside PlayfulEffectsProvider');
  }
  return ctx;
}
