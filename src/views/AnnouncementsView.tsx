import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Pin, Plus, Trash2 } from 'lucide-react';
import type { Announcement, ClubTeam, Member } from '../types';
import { canPostAnnouncementsAndEvents } from '../lib/permissions';
import { CLUB_TEAMS } from '../lib/storage';
import { BouncyButton, TiltCard } from '../effects/PlayfulPrimitives';
import { usePlayfulEffects } from '../effects/PlayfulEffectsContext';

interface AnnouncementsViewProps {
  currentUser: Member;
  members: Member[];
  announcements: Announcement[];
  onCreateAnnouncement: (ann: {
    title: string;
    body: string;
    team: ClubTeam | 'All Teams';
    pinned: boolean;
  }) => void;
  onToggleRead: (id: string, e: React.MouseEvent) => void;
  onTogglePin: (id: string) => void;
  onDeleteAnnouncement: (id: string) => void;
}

export function AnnouncementsView({
  currentUser,
  members,
  announcements,
  onCreateAnnouncement,
  onToggleRead,
  onTogglePin,
  onDeleteAnnouncement,
}: AnnouncementsViewProps) {
  const { effectiveEnabled } = usePlayfulEffects();
  const canPost = canPostAnnouncementsAndEvents(currentUser);

  const [filter, setFilter] = useState<'all' | 'unread' | 'pinned'>('all');
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [team, setTeam] = useState<ClubTeam | 'All Teams'>('All Teams');
  const [pinned, setPinned] = useState(false);

  const filtered = useMemo(() => {
    const email = currentUser.email.toLowerCase();
    return [...announcements]
      .filter((a) => {
        if (filter === 'unread') return !a.readBy.includes(email);
        if (filter === 'pinned') return a.pinned;
        return true;
      })
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt));
  }, [announcements, filter, currentUser.email]);

  const memberName = (email: string) =>
    members.find((m) => m.email.toLowerCase() === email.toLowerCase())?.name ?? email;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    onCreateAnnouncement({ title: title.trim(), body: body.trim(), team, pinned });
    setTitle('');
    setBody('');
    setPinned(false);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight">Announcements</h1>
          <p style={{ color: 'var(--rr-text-secondary)' }} className="text-sm">
            Shop schedules, safety briefings, and competition updates for the club.
          </p>
        </div>

        {canPost && (
          <BouncyButton variant="primary" sparkOnClick onClick={() => setShowForm((v) => !v)}>
            <Plus className="h-4 w-4" />
            {showForm ? 'Close Composer' : 'Post Announcement'}
          </BouncyButton>
        )}
      </div>

      <AnimatePresence>
        {showForm && canPost && (
          <motion.form
            onSubmit={handleSubmit}
            initial={effectiveEnabled ? { opacity: 0, y: -8 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            style={{
              backgroundColor: 'var(--rr-surface)',
              borderColor: 'var(--rr-border-strong)',
            }}
            className="space-y-4 rounded-xl border p-5"
          >
            <h2 className="font-display text-base font-semibold">New Club Briefing</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <label className="block space-y-1.5 text-xs font-medium md:col-span-2">
                <span>Headline</span>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Friday night arena box stress-test protocol"
                  style={{
                    backgroundColor: 'var(--rr-surface-elevated)',
                    borderColor: 'var(--rr-border-strong)',
                    color: 'var(--rr-text)',
                  }}
                  className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5 text-xs font-medium">
                <span>Audience</span>
                <select
                  value={team}
                  onChange={(e) => setTeam(e.target.value as ClubTeam | 'All Teams')}
                  style={{
                    backgroundColor: 'var(--rr-surface-elevated)',
                    borderColor: 'var(--rr-border-strong)',
                    color: 'var(--rr-text)',
                  }}
                  className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                >
                  <option value="All Teams">All Teams</option>
                  {CLUB_TEAMS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block space-y-1.5 text-xs font-medium">
              <span>Message</span>
              <textarea
                rows={3}
                required
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write clear instructions, times, or prep notes..."
                style={{
                  backgroundColor: 'var(--rr-surface-elevated)',
                  borderColor: 'var(--rr-border-strong)',
                  color: 'var(--rr-text)',
                }}
                className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                  className="h-4 w-4 accent-amber-500"
                />
                <span>Pin to top of announcements</span>
              </label>

              <div className="flex items-center gap-2">
                <BouncyButton type="button" variant="ghost" onClick={() => setShowForm(false)}>
                  Cancel
                </BouncyButton>
                <BouncyButton type="submit" variant="primary" sparkOnClick>
                  Publish Briefing
                </BouncyButton>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Segmented Filter */}
      <div
        style={{ backgroundColor: 'var(--rr-surface-elevated)' }}
        className="inline-flex items-center gap-1 rounded-lg p-1"
      >
        {[
          { id: 'all', label: 'All Updates' },
          { id: 'unread', label: 'Unread' },
          { id: 'pinned', label: 'Pinned' },
        ].map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id as 'all' | 'unread' | 'pinned')}
              style={{
                backgroundColor: active ? 'var(--rr-surface)' : 'transparent',
                color: active ? 'var(--rr-text)' : 'var(--rr-muted)',
              }}
              className="cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Announcements List */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div
            style={{
              backgroundColor: 'var(--rr-surface)',
              borderColor: 'var(--rr-border)',
            }}
            className="rounded-xl border p-10 text-center"
          >
            <p className="text-sm font-semibold">All caught up!</p>
            <p style={{ color: 'var(--rr-muted)' }} className="mt-1 text-xs">
              No announcements in this filter right now.
            </p>
          </div>
        ) : (
          filtered.map((ann) => {
            const isRead = ann.readBy.includes(currentUser.email.toLowerCase());
            return (
              <motion.div
                key={ann.id}
                layout={effectiveEnabled}
                initial={effectiveEnabled ? { opacity: 0, y: 8 } : false}
                animate={{ opacity: 1, y: 0 }}
              >
                <TiltCard className="p-6">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0 space-y-2">
                      <div
                        style={{ color: 'var(--rr-muted)' }}
                        className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs"
                      >
                        {ann.pinned && (
                          <>
                            <span style={{ color: 'var(--rr-accent)' }} className="font-semibold">
                              Pinned
                            </span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        <span>{ann.team}</span>
                        <span aria-hidden="true">·</span>
                        <span>Posted by {memberName(ann.authorEmail)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">{ann.createdAt}</span>
                      </div>

                      <h3 className="font-display text-lg font-semibold">{ann.title}</h3>
                      <p
                        style={{ color: 'var(--rr-text-secondary)' }}
                        className="max-w-3xl text-sm leading-relaxed"
                      >
                        {ann.body}
                      </p>

                      <p style={{ color: 'var(--rr-muted)' }} className="pt-1 font-mono-num text-xs">
                        Read by {ann.readBy.length} {ann.readBy.length === 1 ? 'member' : 'members'}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <BouncyButton
                        variant={isRead ? 'secondary' : 'primary'}
                        onClick={(e) => onToggleRead(ann.id, e)}
                        className="px-3.5 py-1.5 text-xs"
                      >
                        <Check className="h-3.5 w-3.5" />
                        {isRead ? 'Read' : 'Mark as Read'}
                      </BouncyButton>

                      {canPost && (
                        <>
                          <button
                            type="button"
                            onClick={() => onTogglePin(ann.id)}
                            aria-label={ann.pinned ? 'Unpin announcement' : 'Pin announcement'}
                            style={{
                              color: ann.pinned ? 'var(--rr-accent)' : 'var(--rr-muted)',
                            }}
                            className="cursor-pointer rounded-lg p-2 transition-opacity hover:opacity-80"
                          >
                            <Pin className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteAnnouncement(ann.id)}
                            aria-label="Delete announcement"
                            style={{ color: 'var(--rr-muted)' }}
                            className="cursor-pointer rounded-lg p-2 transition-colors hover:text-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </TiltCard>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
