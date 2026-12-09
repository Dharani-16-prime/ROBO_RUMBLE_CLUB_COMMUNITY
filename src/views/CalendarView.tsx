import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CalendarDays, Check, MapPin, Plus, Trash2, Users } from 'lucide-react';
import type { ClubEvent, Member } from '../types';
import { canPostAnnouncementsAndEvents } from '../lib/permissions';
import { BouncyButton, TiltCard } from '../effects/PlayfulPrimitives';
import { usePlayfulEffects } from '../effects/PlayfulEffectsContext';

interface CalendarViewProps {
  currentUser: Member;
  events: ClubEvent[];
  onCreateEvent: (evt: Omit<ClubEvent, 'id' | 'createdByEmail' | 'rsvps'>) => void;
  onToggleRsvp: (eventId: string, e: React.MouseEvent) => void;
  onDeleteEvent: (eventId: string) => void;
}

const CATEGORIES: ('All' | ClubEvent['category'])[] = [
  'All',
  'Build Sprint',
  'Workshop',
  'Competition',
  'General Meeting',
];

export function CalendarView({
  currentUser,
  events,
  onCreateEvent,
  onToggleRsvp,
  onDeleteEvent,
}: CalendarViewProps) {
  const { effectiveEnabled } = usePlayfulEffects();
  const canPost = canPostAnnouncementsAndEvents(currentUser);

  const [categoryFilter, setCategoryFilter] = useState<'All' | ClubEvent['category']>('All');
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('2026-12-22');
  const [time, setTime] = useState('17:00');
  const [location, setLocation] = useState('Robotics Lab Bay B');
  const [category, setCategory] = useState<ClubEvent['category']>('Build Sprint');

  const filtered = useMemo(
    () =>
      [...events]
        .filter((ev) => (categoryFilter === 'All' ? true : ev.category === categoryFilter))
        .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)),
    [events, categoryFilter]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreateEvent({
      title: title.trim(),
      description: description.trim(),
      date,
      time,
      location: location.trim() || 'Robotics Lab',
      category,
    });
    setTitle('');
    setDescription('');
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight">Calendar & Events</h1>
          <p style={{ color: 'var(--rr-text-secondary)' }} className="text-sm">
            Build sprints, test-box sessions, workshops, and regional competition milestones.
          </p>
        </div>

        {canPost && (
          <BouncyButton variant="primary" sparkOnClick onClick={() => setShowForm((v) => !v)}>
            <Plus className="h-4 w-4" />
            {showForm ? 'Close Form' : 'Schedule Event'}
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
            <h2 className="font-display text-base font-semibold">Schedule a Club Event</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="block space-y-1.5 text-xs font-medium">
                <span>Event Title</span>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Pre-Competition Drive Practice"
                  style={{
                    backgroundColor: 'var(--rr-surface-elevated)',
                    borderColor: 'var(--rr-border-strong)',
                    color: 'var(--rr-text)',
                  }}
                  className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5 text-xs font-medium">
                <span>Category</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ClubEvent['category'])}
                  style={{
                    backgroundColor: 'var(--rr-surface-elevated)',
                    borderColor: 'var(--rr-border-strong)',
                    color: 'var(--rr-text)',
                  }}
                  className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                >
                  <option value="Build Sprint">Build Sprint</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Competition">Competition</option>
                  <option value="General Meeting">General Meeting</option>
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1.5 text-xs font-medium">
                  <span>Date</span>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    style={{
                      backgroundColor: 'var(--rr-surface-elevated)',
                      borderColor: 'var(--rr-border-strong)',
                      color: 'var(--rr-text)',
                    }}
                    className="font-mono-num w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5 text-xs font-medium">
                  <span>Start Time</span>
                  <input
                    type="time"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    style={{
                      backgroundColor: 'var(--rr-surface-elevated)',
                      borderColor: 'var(--rr-border-strong)',
                      color: 'var(--rr-text)',
                    }}
                    className="font-mono-num w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                  />
                </label>
              </div>

              <label className="block space-y-1.5 text-xs font-medium">
                <span>Location</span>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  style={{
                    backgroundColor: 'var(--rr-surface-elevated)',
                    borderColor: 'var(--rr-border-strong)',
                    color: 'var(--rr-text)',
                  }}
                  className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                />
              </label>
            </div>

            <label className="block space-y-1.5 text-xs font-medium">
              <span>Details</span>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Gear to bring, safety notes, or agenda..."
                style={{
                  backgroundColor: 'var(--rr-surface-elevated)',
                  borderColor: 'var(--rr-border-strong)',
                  color: 'var(--rr-text)',
                }}
                className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
              />
            </label>

            <div className="flex justify-end gap-2">
              <BouncyButton type="button" variant="ghost" onClick={() => setShowForm(false)}>
                Cancel
              </BouncyButton>
              <BouncyButton type="submit" variant="primary" sparkOnClick>
                Add to Calendar
              </BouncyButton>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Category Filter */}
      <div
        style={{ backgroundColor: 'var(--rr-surface-elevated)' }}
        className="inline-flex flex-wrap items-center gap-1 rounded-lg p-1"
      >
        {CATEGORIES.map((cat) => {
          const active = categoryFilter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              style={{
                backgroundColor: active ? 'var(--rr-surface)' : 'transparent',
                color: active ? 'var(--rr-text)' : 'var(--rr-muted)',
              }}
              className="cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filtered.length === 0 ? (
          <div
            style={{
              backgroundColor: 'var(--rr-surface)',
              borderColor: 'var(--rr-border)',
            }}
            className="rounded-xl border p-10 text-center lg:col-span-2"
          >
            <p className="text-sm font-semibold">No events scheduled in this category</p>
            <p style={{ color: 'var(--rr-muted)' }} className="mt-1 text-xs">
              Switch categories or schedule a new build session.
            </p>
          </div>
        ) : (
          filtered.map((ev) => {
            const going = ev.rsvps.includes(currentUser.email.toLowerCase());
            const dateParts = ev.date.split('-');
            const dayNum = dateParts[2] ?? '01';
            const monthLabel = new Date(`${ev.date}T12:00:00`).toLocaleString('en-US', {
              month: 'short',
            });

            return (
              <motion.div
                key={ev.id}
                layout={effectiveEnabled}
                initial={effectiveEnabled ? { opacity: 0, y: 10 } : false}
                animate={{ opacity: 1, y: 0 }}
              >
                <TiltCard className="flex h-full flex-col justify-between p-5">
                  <div className="flex items-start gap-4">
                    <div
                      style={{
                        backgroundColor: 'var(--rr-accent-soft)',
                        color: 'var(--rr-accent)',
                      }}
                      className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl"
                    >
                      <span className="text-[11px] font-semibold uppercase">{monthLabel}</span>
                      <span className="font-mono-num text-xl leading-none font-bold">{dayNum}</span>
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div
                        style={{ color: 'var(--rr-muted)' }}
                        className="flex flex-wrap items-center gap-x-2 text-xs"
                      >
                        <span style={{ color: 'var(--rr-accent)' }} className="font-semibold">
                          {ev.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">{ev.time}</span>
                      </div>

                      <h3 className="font-display text-base font-semibold">{ev.title}</h3>
                      {ev.description && (
                        <p
                          style={{ color: 'var(--rr-text-secondary)' }}
                          className="text-xs leading-relaxed"
                        >
                          {ev.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div
                    style={{ borderColor: 'var(--rr-border)' }}
                    className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4"
                  >
                    <div
                      style={{ color: 'var(--rr-muted)' }}
                      className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs"
                    >
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {ev.location}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-num">
                        <Users className="h-3.5 w-3.5" />
                        {ev.rsvps.length} going
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <BouncyButton
                        variant={going ? 'secondary' : 'primary'}
                        onClick={(e) => onToggleRsvp(ev.id, e)}
                        className="px-3.5 py-1.5 text-xs"
                      >
                        {going ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Going
                          </>
                        ) : (
                          <>
                            <CalendarDays className="h-3.5 w-3.5" />
                            RSVP
                          </>
                        )}
                      </BouncyButton>

                      {canPost && (
                        <button
                          type="button"
                          onClick={() => onDeleteEvent(ev.id)}
                          aria-label={`Delete event ${ev.title}`}
                          style={{ color: 'var(--rr-muted)' }}
                          className="cursor-pointer rounded-lg p-1.5 transition-colors hover:text-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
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
