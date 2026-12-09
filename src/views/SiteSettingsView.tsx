import React, { useRef } from 'react';
import { Check, Palette, RotateCcw, Sparkles, Upload } from 'lucide-react';
import type { EffectsSettings, Member, SiteConfig, ThemeId } from '../types';
import { canEditSiteSettings } from '../lib/permissions';
import { CLUB_THEMES } from '../lib/themes';
import { BouncyButton, RoboLogoEmblem, TiltCard } from '../effects/PlayfulPrimitives';
import { usePlayfulEffects } from '../effects/PlayfulEffectsContext';

interface SiteSettingsViewProps {
  currentUser: Member;
  config: SiteConfig;
  onUpdateConfig: (patch: Partial<SiteConfig>) => void;
  onResetDemoData: () => void;
}

export function SiteSettingsView({
  currentUser,
  config,
  onUpdateConfig,
  onResetDemoData,
}: SiteSettingsViewProps) {
  const {
    settings,
    updateSettings,
    burstConfetti,
    themeWave,
    cheerBot,
    sparkAt,
    reducedMotion,
  } = usePlayfulEffects();

  const canEditClub = canEditSiteSettings(currentUser);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSelectTheme = (themeId: ThemeId, swatchColor: string, e: React.MouseEvent) => {
    if (!canEditClub) return;
    themeWave(e.clientX, e.clientY, swatchColor);
    sparkAt(e.clientX, e.clientY, 20);
    onUpdateConfig({ themeId });
    const picked = CLUB_THEMES.find((t) => t.id === themeId);
    if (picked) {
      cheerBot('happy', `Switched workshop theme to ${picked.name}!`);
    }
  };

  const handleLogoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateConfig({ logoDataUrl: reader.result });
        cheerBot('happy', 'Fresh club emblem installed!');
      }
    };
    reader.readAsDataURL(file);
  };

  const effectToggles: {
    key: keyof Pick<
      EffectsSettings,
      'ambientParticles' | 'cursorSparks' | 'celebrations' | 'mascotVisible' | 'cardTilt'
    >;
    label: string;
    description: string;
  }[] = [
    {
      key: 'ambientParticles',
      label: 'Ambient Workshop Gears & Sparks',
      description: 'Gentle drifting gears, hex nuts, and sparks behind the workspace that nudge away from your cursor.',
    },
    {
      key: 'cursorSparks',
      label: 'Interactive Cursor Spark Trail',
      description: 'Subtle fading micro-sparks trailing your pointer as you navigate the hub.',
    },
    {
      key: 'celebrations',
      label: 'Confetti & Click Burst Celebrations',
      description: 'Physics-based confetti and gear bursts when completing tasks, approving members, or RSVPing.',
    },
    {
      key: 'mascotVisible',
      label: 'Workshop Bot Companion ("Bolt")',
      description: 'Expressive corner robot whose eyes follow your cursor and cheers on club wins.',
    },
    {
      key: 'cardTilt',
      label: 'Spring 3D Card Micro-Tilt',
      description: 'Tactile spring-physics perspective tilt when hovering over cards and theme tiles.',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold tracking-tight">Site Settings & Effects</h1>
        <p style={{ color: 'var(--rr-text-secondary)' }} className="text-sm">
          Customize the playful visual-effects layer, switch between 8 club themes, and manage club identity.
        </p>
      </div>

      {/* Playful Visual Effects Studio — available to all approved members */}
      <TiltCard className="space-y-6 p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles style={{ color: 'var(--rr-accent)' }} className="h-4 w-4" />
              <h2 className="font-display text-lg font-semibold">Playful Visual Effects Studio</h2>
            </div>
            <p style={{ color: 'var(--rr-text-secondary)' }} className="text-xs">
              Layered visually over the portal—zero changes to club permissions or data logic.
              {reducedMotion && ' (System reduced-motion preference is currently active.)'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <BouncyButton
              variant="secondary"
              onClick={(e) => {
                burstConfetti({ x: e.clientX, y: e.clientY }, 72);
                cheerBot('celebrate', 'Woohoo! Workshop sparks at full power!');
              }}
            >
              Test Celebration
            </BouncyButton>

            <BouncyButton
              variant={settings.enabled ? 'primary' : 'secondary'}
              sparkOnClick
              onClick={() => updateSettings({ enabled: !settings.enabled })}
            >
              {settings.enabled ? 'Effects On' : 'Effects Paused'}
            </BouncyButton>
          </div>
        </div>

        {/* Intensity Segmented Selector */}
        <div
          style={{ borderColor: 'var(--rr-border)' }}
          className="flex flex-col justify-between gap-3 border-t pt-5 sm:flex-row sm:items-center"
        >
          <div>
            <p className="text-sm font-semibold">Animation Energy</p>
            <p style={{ color: 'var(--rr-muted)' }} className="text-xs">
              Tune particle density, tilt amplitude, and celebration size.
            </p>
          </div>
          <div
            style={{ backgroundColor: 'var(--rr-surface-elevated)' }}
            className="inline-flex items-center gap-1 self-start rounded-lg p-1"
          >
            {(['subtle', 'lively', 'party'] as EffectsSettings['intensity'][]).map((level) => {
              const active = settings.intensity === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={(e) => {
                    updateSettings({ intensity: level });
                    sparkAt(e.clientX, e.clientY, 14);
                  }}
                  style={{
                    backgroundColor: active ? 'var(--rr-accent)' : 'transparent',
                    color: active ? 'var(--rr-accent-fg)' : 'var(--rr-muted)',
                  }}
                  className="cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold capitalize whitespace-nowrap shrink-0 transition-colors"
                >
                  {level}
                </button>
              );
            })}
          </div>
        </div>

        {/* Individual Layer Toggles */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {effectToggles.map((item) => {
            const on = settings[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={(e) => {
                  updateSettings({ [item.key]: !on });
                  if (!on) sparkAt(e.clientX, e.clientY, 12);
                }}
                style={{
                  backgroundColor: 'var(--rr-surface-elevated)',
                  borderColor: on ? 'var(--rr-accent)' : 'var(--rr-border)',
                }}
                className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border p-4 text-left transition-colors"
              >
                <div className="space-y-1">
                  <p className="text-sm font-semibold">{item.label}</p>
                  <p style={{ color: 'var(--rr-muted)' }} className="text-xs leading-relaxed">
                    {item.description}
                  </p>
                </div>
                <span
                  style={{
                    color: on ? 'var(--rr-accent)' : 'var(--rr-muted)',
                  }}
                  className="shrink-0 text-xs font-semibold"
                >
                  {on ? 'On' : 'Off'}
                </span>
              </button>
            );
          })}
        </div>
      </TiltCard>

      {/* 8 Themes Gallery */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Palette style={{ color: 'var(--rr-accent)' }} className="h-4 w-4" />
              <h2 className="font-display text-lg font-semibold">8 Workshop Themes</h2>
            </div>
            <p style={{ color: 'var(--rr-text-secondary)' }} className="text-xs">
              {canEditClub
                ? 'Click any theme to switch the entire portal with a live color wave.'
                : 'Only Level 1 Admins and Master Admin can change the club theme.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {CLUB_THEMES.map((theme) => {
            const active = config.themeId === theme.id;
            return (
              <TiltCard
                key={theme.id}
                style={{
                  borderColor: active ? 'var(--rr-accent)' : 'var(--rr-border)',
                }}
                className="overflow-hidden"
              >
                <button
                  type="button"
                  disabled={!canEditClub}
                  onClick={(e) => handleSelectTheme(theme.id, theme.swatches[2], e)}
                  className="flex h-full w-full cursor-pointer flex-col justify-between p-4 text-left disabled:cursor-not-allowed disabled:opacity-65"
                >
                  <div className="space-y-3">
                    {/* Swatch preview strip */}
                    <div className="flex h-12 overflow-hidden rounded-lg border border-black/10">
                      <span className="flex-1" style={{ backgroundColor: theme.swatches[0] }} />
                      <span className="flex-1" style={{ backgroundColor: theme.swatches[1] }} />
                      <span className="w-12" style={{ backgroundColor: theme.swatches[2] }} />
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-display text-sm font-semibold">{theme.name}</p>
                        {active && (
                          <Check style={{ color: 'var(--rr-accent)' }} className="h-4 w-4 shrink-0" />
                        )}
                      </div>
                      <p style={{ color: 'var(--rr-muted)' }} className="mt-1 text-xs leading-snug">
                        {theme.tagline}
                      </p>
                    </div>
                  </div>

                  <p style={{ color: 'var(--rr-muted)' }} className="mt-3 text-xs capitalize">
                    {theme.mode} mode {active ? '· Active' : ''}
                  </p>
                </button>
              </TiltCard>
            );
          })}
        </div>
      </section>

      {/* Club Branding & Logo (L1 / Master) */}
      <TiltCard className="space-y-5 p-6">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-semibold">Club Identity & Logo</h2>
          <p style={{ color: 'var(--rr-text-secondary)' }} className="text-xs">
            {canEditClub
              ? 'Upload a custom club logo or use the built-in animated Robo Rumble SVG emblem.'
              : 'View-only for your current access level.'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex items-center gap-4 lg:col-span-5">
            {config.logoDataUrl ? (
              <img
                src={config.logoDataUrl}
                alt="Custom club logo"
                referrerPolicy="no-referrer"
                className="h-14 w-14 rounded-xl object-cover"
              />
            ) : (
              <RoboLogoEmblem size={56} />
            )}

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoFile}
                  className="hidden"
                />
                <BouncyButton
                  variant="secondary"
                  disabled={!canEditClub}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 text-xs"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload Logo
                </BouncyButton>

                {config.logoDataUrl && canEditClub && (
                  <BouncyButton
                    variant="ghost"
                    onClick={() => onUpdateConfig({ logoDataUrl: null })}
                    className="px-3 py-1.5 text-xs"
                  >
                    Use SVG Emblem
                  </BouncyButton>
                )}
              </div>
              <p style={{ color: 'var(--rr-muted)' }} className="text-xs">
                Stored locally in your browser.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            <label className="block space-y-1.5 text-xs font-medium">
              <span>Portal Title</span>
              <input
                type="text"
                disabled={!canEditClub}
                value={config.clubName}
                onChange={(e) => onUpdateConfig({ clubName: e.target.value })}
                style={{
                  backgroundColor: 'var(--rr-surface-elevated)',
                  borderColor: 'var(--rr-border-strong)',
                  color: 'var(--rr-text)',
                }}
                className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none disabled:opacity-60"
              />
            </label>

            <label className="block space-y-1.5 text-xs font-medium">
              <span>Season Label</span>
              <input
                type="text"
                disabled={!canEditClub}
                value={config.seasonLabel}
                onChange={(e) => onUpdateConfig({ seasonLabel: e.target.value })}
                style={{
                  backgroundColor: 'var(--rr-surface-elevated)',
                  borderColor: 'var(--rr-border-strong)',
                  color: 'var(--rr-text)',
                }}
                className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none disabled:opacity-60"
              />
            </label>

            <label className="block space-y-1.5 text-xs font-medium sm:col-span-2">
              <span>Club Motto</span>
              <input
                type="text"
                disabled={!canEditClub}
                value={config.motto}
                onChange={(e) => onUpdateConfig({ motto: e.target.value })}
                style={{
                  backgroundColor: 'var(--rr-surface-elevated)',
                  borderColor: 'var(--rr-border-strong)',
                  color: 'var(--rr-text)',
                }}
                className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none disabled:opacity-60"
              />
            </label>
          </div>
        </div>

        <div
          style={{ borderColor: 'var(--rr-border)' }}
          className="flex flex-wrap items-center justify-between gap-3 border-t pt-4"
        >
          <p style={{ color: 'var(--rr-muted)' }} className="text-xs">
            Want to restore the original sample club tasks, members, and events?
          </p>
          <BouncyButton variant="secondary" onClick={onResetDemoData} className="px-3 py-1.5 text-xs">
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Sample Data
          </BouncyButton>
        </div>
      </TiltCard>
    </div>
  );
}
