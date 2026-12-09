import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CalendarDays, CheckCircle2, ClipboardList, Megaphone, Sparkles, Users } from 'lucide-react';
import type { Announcement, ClubEvent, ClubTask, Member, NavView, SiteConfig } from '../types';
import { canManageMembers, canMarkTaskComplete, getRoleLabel } from '../lib/permissions';
import { AnimatedCounter, BouncyButton, TiltCard } from '../effects/PlayfulPrimitives';
import { usePlayfulEffects } from '../effects/PlayfulEffectsContext';

interface DashboardViewProps {
  currentUser: Member;
  config: SiteConfig;
  members: Member[];
  tasks: ClubTask[];
  announcements: Announcement[];
  events: ClubEvent[];
  onNavigate: (view: NavView) => void;
  onCompleteTask: (taskId: string, e: React.MouseEvent) => void;
}

export function DashboardView({
  currentUser,
  config,
  members,
  tasks,
  announcements,
  events,
  onNavigate,
  onCompleteTask,
}: DashboardViewProps) {
  const { burstConfetti, cheerBot, effectiveEnabled } = usePlayfulEffects();

  const activeMembers = members.filter((m) => m.approved && m.status === 'Active');
  const pendingMembers = members.filter((m) => !m.approved && m.status === 'Pending');
  const myOpenTasks = tasks.filter(
    (t) => t.assigneeEmail.toLowerCase() === currentUser.email.toLowerCase() && t.status !== 'Completed'
  );
  const completedCount = tasks.filter((t) => t.status === 'Completed').length;
  const completionPct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const unreadAnnouncements = announcements.filter(
    (a) => !a.readBy.includes(currentUser.email.toLowerCase())
  );

  const sortedUpcomingTasks = [...tasks]
    .filter((t) => t.status !== 'Completed')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 4);

  const nextEvent = [...events].sort((a, b) => a.date.localeCompare(b.date))[0];
  const pinnedAnnouncements = [...announcements]
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3);

  const memberNameByEmail = (email: string) =>
    members.find((m) => m.email.toLowerCase() === email.toLowerCase())?.name ?? email;

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <TiltCard className="relative overflow-hidden p-6 sm:p-8">
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at 85% 20%, var(--rr-accent-soft), transparent 60%)',
          }}
          className="pointer-events-none absolute inset-0"
        />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2.5">
            <p
              style={{ color: 'var(--rr-muted)' }}
              className="text-xs font-medium tracking-wide"
            >
              {config.seasonLabel} <span aria-hidden="true">·</span> {getRoleLabel(currentUser)}{' '}
              <span aria-hidden="true">·</span> {currentUser.team}
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome back, {currentUser.name.split(' ')[0]}
            </h1>
            <p style={{ color: 'var(--rr-text-secondary)' }} className="text-sm leading-relaxed sm:text-base">
              {config.motto} You have{' '}
              <span style={{ color: 'var(--rr-text)' }} className="font-mono-num font-semibold">
                {myOpenTasks.length}
              </span>{' '}
              open {myOpenTasks.length === 1 ? 'task' : 'tasks'} and{' '}
              <span style={{ color: 'var(--rr-text)' }} className="font-mono-num font-semibold">
                {unreadAnnouncements.length}
              </span>{' '}
              unread club {unreadAnnouncements.length === 1 ? 'update' : 'updates'}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <BouncyButton
              variant="primary"
              sparkOnClick
              onClick={() => onNavigate('tasks')}
            >
              <ClipboardList className="h-4 w-4" />
              Open Tasks
            </BouncyButton>
            <BouncyButton
              variant="secondary"
              onClick={(e) => {
                burstConfetti({ x: e.clientX, y: e.clientY }, 65);
                cheerBot('celebrate', 'Pit crew energy boosted! Go Robo Rumble!');
              }}
            >
              <Sparkles className="h-4 w-4" />
              Launch Sparks
            </BouncyButton>
          </div>
        </div>
      </TiltCard>

      {/* 4-Column KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: 'Club Task Progress',
            value: completionPct,
            suffix: '%',
            detail: `${completedCount} of ${tasks.length} tasks done`,
            icon: CheckCircle2,
            action: () => onNavigate('tasks'),
          },
          {
            label: 'Active Members',
            value: activeMembers.length,
            suffix: '',
            detail:
              canManageMembers(currentUser) && pendingMembers.length > 0
                ? `${pendingMembers.length} waiting for review`
                : 'Across 5 build teams',
            icon: Users,
            action: () => onNavigate('members'),
          },
          {
            label: 'Unread Briefings',
            value: unreadAnnouncements.length,
            suffix: '',
            detail: `${announcements.length} total announcements`,
            icon: Megaphone,
            action: () => onNavigate('announcements'),
          },
          {
            label: 'Upcoming Events',
            value: events.length,
            suffix: '',
            detail: nextEvent ? `Next: ${nextEvent.date}` : 'No events scheduled',
            icon: CalendarDays,
            action: () => onNavigate('calendar'),
          },
        ].map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={effectiveEnabled ? { opacity: 0, y: 12 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.25 }}
            >
              <TiltCard className="p-5">
                <button
                  type="button"
                  onClick={kpi.action}
                  className="flex w-full cursor-pointer flex-col text-left focus-visible:outline-none"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span style={{ color: 'var(--rr-muted)' }} className="text-xs font-medium">
                      {kpi.label}
                    </span>
                    <Icon style={{ color: 'var(--rr-accent)' }} className="h-4 w-4 shrink-0" />
                  </div>
                  <div className="mt-3 text-3xl font-bold tracking-tight">
                    <AnimatedCounter value={kpi.value} suffix={kpi.suffix} />
                  </div>
                  <p style={{ color: 'var(--rr-text-secondary)' }} className="mt-1.5 text-xs">
                    {kpi.detail}
                  </p>
                </button>
              </TiltCard>
            </motion.div>
          );
        })}
      </div>

      {/* Main Split: Upcoming Deadlines & Announcements / Next Event */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Upcoming Deadlines */}
        <section className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-semibold">Upcoming Deadlines</h2>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              style={{ color: 'var(--rr-accent)' }}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold hover:underline whitespace-nowrap shrink-0"
            >
              View all tasks
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div
            style={{
              backgroundColor: 'var(--rr-surface)',
              borderColor: 'var(--rr-border)',
            }}
            className="divide-y rounded-xl border"
          >
            {sortedUpcomingTasks.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm font-medium">Every club task is complete!</p>
                <p style={{ color: 'var(--rr-muted)' }} className="mt-1 text-xs">
                  Add a new build milestone from the Tasks board whenever you’re ready.
                </p>
              </div>
            ) : (
              sortedUpcomingTasks.map((task) => {
                const canFinish = canMarkTaskComplete(currentUser, task);
                return (
                  <div
                    key={task.id}
                    style={{ borderColor: 'var(--rr-border)' }}
                    className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="truncate text-sm font-semibold">{task.title}</p>
                      <div
                        style={{ color: 'var(--rr-muted)' }}
                        className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs"
                      >
                        <span>{memberNameByEmail(task.assigneeEmail)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{task.team}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">Due {task.dueDate}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          style={{
                            color:
                              task.priority === 'High'
                                ? 'var(--rr-danger)'
                                : task.priority === 'Medium'
                                  ? 'var(--rr-warning)'
                                  : 'var(--rr-text-secondary)',
                          }}
                          className="font-medium"
                        >
                          {task.priority} priority
                        </span>
                      </div>
                    </div>

                    {canFinish && (
                      <BouncyButton
                        variant="secondary"
                        onClick={(e) => onCompleteTask(task.id, e)}
                        className="self-start px-3 py-1.5 text-xs sm:self-center"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Done
                      </BouncyButton>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Right Column: Latest Announcements & Next Event */}
        <section className="space-y-6 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-semibold">Latest Briefings</h2>
              <button
                type="button"
                onClick={() => onNavigate('announcements')}
                style={{ color: 'var(--rr-accent)' }}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold hover:underline whitespace-nowrap shrink-0"
              >
                All updates
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div
              style={{
                backgroundColor: 'var(--rr-surface)',
                borderColor: 'var(--rr-border)',
              }}
              className="divide-y rounded-xl border"
            >
              {pinnedAnnouncements.map((ann) => {
                const isRead = ann.readBy.includes(currentUser.email.toLowerCase());
                return (
                  <button
                    key={ann.id}
                    type="button"
                    onClick={() => onNavigate('announcements')}
                    style={{ borderColor: 'var(--rr-border)' }}
                    className="block w-full cursor-pointer p-4 text-left transition-colors hover:opacity-90"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold">{ann.title}</p>
                      {!isRead && (
                        <span
                          style={{ color: 'var(--rr-accent)' }}
                          className="shrink-0 text-xs font-semibold"
                        >
                          Unread
                        </span>
                      )}
                    </div>
                    <p
                      style={{ color: 'var(--rr-text-secondary)' }}
                      className="mt-1 line-clamp-2 text-xs leading-relaxed"
                    >
                      {ann.body}
                    </p>
                    <p style={{ color: 'var(--rr-muted)' }} className="mt-2 text-xs">
                      {ann.team} <span aria-hidden="true">·</span>{' '}
                      <span className="font-mono-num">{ann.createdAt}</span>
                      {ann.pinned && (
                        <>
                          {' '}
                          <span aria-hidden="true">·</span> Pinned
                        </>
                      )}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {nextEvent && (
            <TiltCard className="p-5">
              <div className="flex items-center justify-between gap-2">
                <span style={{ color: 'var(--rr-muted)' }} className="text-xs font-medium">
                  Next Club Event
                </span>
                <span style={{ color: 'var(--rr-accent)' }} className="font-mono-num text-xs font-semibold">
                  {nextEvent.date} · {nextEvent.time}
                </span>
              </div>
              <h3 className="font-display mt-2 text-base font-semibold">{nextEvent.title}</h3>
              <p style={{ color: 'var(--rr-text-secondary)' }} className="mt-1 text-xs leading-relaxed">
                {nextEvent.location} <span aria-hidden="true">·</span> {nextEvent.category}{' '}
                <span aria-hidden="true">·</span>{' '}
                <span className="font-mono-num">{nextEvent.rsvps.length}</span> attending
              </p>
              <div className="mt-4">
                <BouncyButton
                  variant="secondary"
                  onClick={() => onNavigate('calendar')}
                  className="px-3.5 py-1.5 text-xs"
                >
                  Open Calendar & RSVP
                </BouncyButton>
              </div>
            </TiltCard>
          )}
        </section>
      </div>
    </div>
  );
}
