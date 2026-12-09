import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle2, Clock } from 'lucide-react';
import type { ClubTeam, Member, SiteConfig } from '../types';
import { CLUB_TEAMS } from '../lib/storage';
import { BouncyButton, RoboLogoEmblem, TiltCard } from '../effects/PlayfulPrimitives';
import { usePlayfulEffects } from '../effects/PlayfulEffectsContext';

interface OnboardingGateProps {
  config: SiteConfig;
  member: Member | null;
  isNewApplicantMode: boolean;
  onSubmitNewApplicant: (data: {
    name: string;
    email: string;
    rollNo: string;
    team: ClubTeam;
    about: string;
  }) => void;
  onUpdatePendingDetails: (
    id: string,
    patch: { name: string; rollNo: string; team: ClubTeam; about: string }
  ) => void;
  onSwitchToMaster: () => void;
}

export function OnboardingGate({
  config,
  member,
  isNewApplicantMode,
  onSubmitNewApplicant,
  onUpdatePendingDetails,
  onSwitchToMaster,
}: OnboardingGateProps) {
  const { effectiveEnabled, burstConfetti, cheerBot } = usePlayfulEffects();

  const [name, setName] = useState(member?.name ?? '');
  const [email, setEmail] = useState(member?.email ?? '');
  const [rollNo, setRollNo] = useState(member?.rollNo ?? '');
  const [team, setTeam] = useState<ClubTeam>(member?.team ?? 'Autonomy & Vision');
  const [about, setAbout] = useState(member?.about ?? '');
  const [savedFlag, setSavedFlag] = useState(false);

  const isRejected = !isNewApplicantMode && member?.status === 'Rejected';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (isNewApplicantMode || !member) {
      if (!email.trim()) return;
      onSubmitNewApplicant({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        rollNo: rollNo.trim().toUpperCase() || 'RR26NEW',
        team,
        about: about.trim(),
      });
      burstConfetti(undefined, 48);
      cheerBot('wave', 'Application sent! A Level 1 Admin can review it in Members.');
    } else {
      onUpdatePendingDetails(member.id, {
        name: name.trim(),
        rollNo: rollNo.trim().toUpperCase(),
        team,
        about: about.trim(),
      });
      setSavedFlag(true);
      cheerBot('happy', 'Updated your applicant profile!');
      window.setTimeout(() => setSavedFlag(false), 2400);
    }
  };

  return (
    <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <motion.div
        initial={effectiveEnabled ? { opacity: 0, y: 14 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-xl space-y-6"
      >
        {/* Club Crest */}
        <div className="flex items-center justify-center gap-3">
          {config.logoDataUrl ? (
            <img
              src={config.logoDataUrl}
              alt={config.clubName}
              referrerPolicy="no-referrer"
              className="h-11 w-11 rounded-xl object-cover"
            />
          ) : (
            <RoboLogoEmblem size={44} />
          )}
          <div>
            <h1 className="font-display text-xl font-bold tracking-tight">{config.clubName}</h1>
            <p style={{ color: 'var(--rr-muted)' }} className="text-xs">
              {config.seasonLabel}
            </p>
          </div>
        </div>

        <TiltCard className="space-y-6 p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <div
              style={{
                backgroundColor: 'var(--rr-accent-soft)',
                color: 'var(--rr-accent)',
              }}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
            >
              <Clock className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold">
                {isNewApplicantMode
                  ? 'Request Club Access'
                  : isRejected
                    ? 'Application Not Approved'
                    : 'Waiting for approval'}
              </h2>
              <p style={{ color: 'var(--rr-text-secondary)' }} className="text-sm leading-relaxed">
                {isNewApplicantMode
                  ? 'Fill in your details below and submit for review. Once a Level 1 Admin or the Master approves you, the full club hub unlocks.'
                  : isRejected
                    ? 'An administrator declined this membership request. Contact a club lead if you believe this was a mistake.'
                    : 'Your details are in the review queue. Until an admin approves your account, club tasks and data remain private. You can update your profile below anytime.'}
              </p>
            </div>
          </div>

          {!isRejected && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5 text-xs font-medium">
                  <span>Full Name</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Tanvi Kulkarni"
                    style={{
                      backgroundColor: 'var(--rr-surface-elevated)',
                      borderColor: 'var(--rr-border-strong)',
                      color: 'var(--rr-text)',
                    }}
                    className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                  />
                </label>

                {isNewApplicantMode ? (
                  <label className="block space-y-1.5 text-xs font-medium">
                    <span>Google Email</span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@roborumble.club"
                      style={{
                        backgroundColor: 'var(--rr-surface-elevated)',
                        borderColor: 'var(--rr-border-strong)',
                        color: 'var(--rr-text)',
                      }}
                      className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                    />
                  </label>
                ) : (
                  <label className="block space-y-1.5 text-xs font-medium">
                    <span>Roll Number</span>
                    <input
                      type="text"
                      required
                      value={rollNo}
                      onChange={(e) => setRollNo(e.target.value)}
                      style={{
                        backgroundColor: 'var(--rr-surface-elevated)',
                        borderColor: 'var(--rr-border-strong)',
                        color: 'var(--rr-text)',
                      }}
                      className="font-mono-num w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                    />
                  </label>
                )}

                {isNewApplicantMode && (
                  <label className="block space-y-1.5 text-xs font-medium">
                    <span>Roll Number</span>
                    <input
                      type="text"
                      required
                      value={rollNo}
                      onChange={(e) => setRollNo(e.target.value)}
                      placeholder="ME26B012"
                      style={{
                        backgroundColor: 'var(--rr-surface-elevated)',
                        borderColor: 'var(--rr-border-strong)',
                        color: 'var(--rr-text)',
                      }}
                      className="font-mono-num w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                    />
                  </label>
                )}

                <label className="block space-y-1.5 text-xs font-medium">
                  <span>Team You Want to Join</span>
                  <select
                    value={team}
                    onChange={(e) => setTeam(e.target.value as ClubTeam)}
                    style={{
                      backgroundColor: 'var(--rr-surface-elevated)',
                      borderColor: 'var(--rr-border-strong)',
                      color: 'var(--rr-text)',
                    }}
                    className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                  >
                    {CLUB_TEAMS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block space-y-1.5 text-xs font-medium">
                <span>About You & Robotics Interests</span>
                <textarea
                  rows={3}
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  placeholder="Share CAD, coding, soldering, or competition experience..."
                  style={{
                    backgroundColor: 'var(--rr-surface-elevated)',
                    borderColor: 'var(--rr-border-strong)',
                    color: 'var(--rr-text)',
                  }}
                  className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                {savedFlag ? (
                  <span
                    style={{ color: 'var(--rr-success)' }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Details updated
                  </span>
                ) : (
                  <span style={{ color: 'var(--rr-muted)' }} className="text-xs">
                    {isNewApplicantMode
                      ? 'Starts at Level 3 · Pending Review'
                      : `Signed in as ${member?.email}`}
                  </span>
                )}

                <BouncyButton type="submit" variant="primary" sparkOnClick>
                  {isNewApplicantMode ? 'Submit for approval' : 'Save Details'}
                </BouncyButton>
              </div>
            </form>
          )}
        </TiltCard>

        <div className="flex justify-center">
          <BouncyButton variant="secondary" onClick={onSwitchToMaster} className="text-xs">
            <ArrowLeft className="h-3.5 w-3.5" />
            Switch Back to Master Admin (Approve in Members)
          </BouncyButton>
        </div>
      </motion.div>
    </div>
  );
}
