import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Plus, Search, Trash2 } from 'lucide-react';
import type { ClubTask, ClubTeam, Member, TaskPriority, TaskStatus } from '../types';
import { canManageAnyTask, canMarkTaskComplete } from '../lib/permissions';
import { CLUB_TEAMS } from '../lib/storage';
import { BouncyButton, TiltCard } from '../effects/PlayfulPrimitives';
import { usePlayfulEffects } from '../effects/PlayfulEffectsContext';

interface TasksViewProps {
  currentUser: Member;
  members: Member[];
  tasks: ClubTask[];
  onCreateTask: (task: Omit<ClubTask, 'id' | 'createdAt' | 'assignedByEmail'>) => void;
  onUpdateStatus: (taskId: string, status: TaskStatus, e: React.MouseEvent) => void;
  onDeleteTask: (taskId: string) => void;
}

const STATUSES: ('All' | TaskStatus)[] = ['All', 'To Do', 'In Progress', 'Completed'];

export function TasksView({
  currentUser,
  members,
  tasks,
  onCreateTask,
  onUpdateStatus,
  onDeleteTask,
}: TasksViewProps) {
  const { effectiveEnabled } = usePlayfulEffects();
  const [statusFilter, setStatusFilter] = useState<'All' | TaskStatus>('All');
  const [scopeFilter, setScopeFilter] = useState<'all' | 'mine'>('all');
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);

  const activeMembers = useMemo(
    () => members.filter((m) => m.approved && m.status === 'Active'),
    [members]
  );

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assigneeEmail, setAssigneeEmail] = useState(activeMembers[0]?.email ?? currentUser.email);
  const [team, setTeam] = useState<ClubTeam>(currentUser.team);
  const [dueDate, setDueDate] = useState('2026-12-19');
  const [priority, setPriority] = useState<TaskPriority>('Medium');

  const canManageAll = canManageAnyTask(currentUser);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks
      .filter((t) => (statusFilter === 'All' ? true : t.status === statusFilter))
      .filter((t) =>
        scopeFilter === 'mine'
          ? t.assigneeEmail.toLowerCase() === currentUser.email.toLowerCase()
          : true
      )
      .filter((t) =>
        q
          ? t.title.toLowerCase().includes(q) ||
            t.description.toLowerCase().includes(q) ||
            t.team.toLowerCase().includes(q)
          : true
      )
      .sort((a, b) => {
        if (a.status === 'Completed' && b.status !== 'Completed') return 1;
        if (a.status !== 'Completed' && b.status === 'Completed') return -1;
        return a.dueDate.localeCompare(b.dueDate);
      });
  }, [tasks, statusFilter, scopeFilter, query, currentUser.email]);

  const completedCount = tasks.filter((t) => t.status === 'Completed').length;
  const pct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const memberName = (email: string) =>
    members.find((m) => m.email.toLowerCase() === email.toLowerCase())?.name ?? email;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreateTask({
      title: title.trim(),
      description: description.trim(),
      assigneeEmail,
      team,
      dueDate,
      status: 'To Do',
      priority,
    });
    setTitle('');
    setDescription('');
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Progress Bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight">Tasks & Deadlines</h1>
          <p style={{ color: 'var(--rr-text-secondary)' }} className="text-sm">
            {canManageAll
              ? 'Assign milestones, adjust any task status, and track build readiness.'
              : 'View club build tasks and mark your assigned tasks complete.'}
          </p>
        </div>

        {canManageAll && (
          <BouncyButton
            variant="primary"
            sparkOnClick
            onClick={() => setShowForm((v) => !v)}
          >
            <Plus className="h-4 w-4" />
            {showForm ? 'Close Form' : 'Assign Task'}
          </BouncyButton>
        )}
      </div>

      {/* Animated Progress Strip */}
      <div
        style={{
          backgroundColor: 'var(--rr-surface)',
          borderColor: 'var(--rr-border)',
        }}
        className="rounded-xl border p-4"
      >
        <div className="flex items-center justify-between text-xs">
          <span style={{ color: 'var(--rr-text-secondary)' }} className="font-medium">
            Build Season Completion
          </span>
          <span className="font-mono-num font-semibold">
            {completedCount}/{tasks.length} completed ({pct}%)
          </span>
        </div>
        <div
          style={{ backgroundColor: 'var(--rr-surface-elevated)' }}
          className="mt-2.5 h-2 w-full overflow-hidden rounded-full"
        >
          <motion.div
            initial={false}
            animate={{ scaleX: pct / 100 }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            style={{
              backgroundColor: 'var(--rr-accent)',
              transformOrigin: 'left center',
            }}
            className="h-full w-full rounded-full"
          />
        </div>
      </div>

      {/* New Task Drawer */}
      <AnimatePresence>
        {showForm && canManageAll && (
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
            <h2 className="font-display text-base font-semibold">Assign a New Club Task</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="block space-y-1.5 text-xs font-medium">
                <span>Task Title</span>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Machine spare 7075 motor mount plate"
                  style={{
                    backgroundColor: 'var(--rr-surface-elevated)',
                    borderColor: 'var(--rr-border-strong)',
                    color: 'var(--rr-text)',
                  }}
                  className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5 text-xs font-medium">
                <span>Assignee</span>
                <select
                  value={assigneeEmail}
                  onChange={(e) => setAssigneeEmail(e.target.value)}
                  style={{
                    backgroundColor: 'var(--rr-surface-elevated)',
                    borderColor: 'var(--rr-border-strong)',
                    color: 'var(--rr-text)',
                  }}
                  className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                >
                  {activeMembers.map((m) => (
                    <option key={m.email} value={m.email}>
                      {m.name} ({m.team})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5 text-xs font-medium">
                <span>Team</span>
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

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1.5 text-xs font-medium">
                  <span>Due Date</span>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    style={{
                      backgroundColor: 'var(--rr-surface-elevated)',
                      borderColor: 'var(--rr-border-strong)',
                      color: 'var(--rr-text)',
                    }}
                    className="font-mono-num w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5 text-xs font-medium">
                  <span>Priority</span>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    style={{
                      backgroundColor: 'var(--rr-surface-elevated)',
                      borderColor: 'var(--rr-border-strong)',
                      color: 'var(--rr-text)',
                    }}
                    className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </label>
              </div>
            </div>

            <label className="block space-y-1.5 text-xs font-medium">
              <span>Notes & Acceptance Criteria</span>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Specs, test parameters, or safety checks..."
                style={{
                  backgroundColor: 'var(--rr-surface-elevated)',
                  borderColor: 'var(--rr-border-strong)',
                  color: 'var(--rr-text)',
                }}
                className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
              />
            </label>

            <div className="flex items-center justify-end gap-3">
              <BouncyButton type="button" variant="ghost" onClick={() => setShowForm(false)}>
                Cancel
              </BouncyButton>
              <BouncyButton type="submit" variant="primary" sparkOnClick>
                Create Task
              </BouncyButton>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div
            style={{ backgroundColor: 'var(--rr-surface-elevated)' }}
            className="inline-flex items-center gap-1 rounded-lg p-1"
          >
            {STATUSES.map((st) => {
              const active = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  style={{
                    backgroundColor: active ? 'var(--rr-surface)' : 'transparent',
                    color: active ? 'var(--rr-text)' : 'var(--rr-muted)',
                  }}
                  className="cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                >
                  {st}
                </button>
              );
            })}
          </div>

          <div
            style={{ backgroundColor: 'var(--rr-surface-elevated)' }}
            className="inline-flex items-center gap-1 rounded-lg p-1"
          >
            {[
              { id: 'all', label: 'All Club' },
              { id: 'mine', label: 'My Tasks' },
            ].map((opt) => {
              const active = scopeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setScopeFilter(opt.id as 'all' | 'mine')}
                  style={{
                    backgroundColor: active ? 'var(--rr-surface)' : 'transparent',
                    color: active ? 'var(--rr-text)' : 'var(--rr-muted)',
                  }}
                  className="cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative w-full lg:w-64">
          <Search
            style={{ color: 'var(--rr-muted)' }}
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter tasks..."
            aria-label="Filter tasks"
            style={{
              backgroundColor: 'var(--rr-surface)',
              borderColor: 'var(--rr-border)',
              color: 'var(--rr-text)',
            }}
            className="w-full rounded-lg border py-2 pr-3 pl-9 text-sm focus:outline-none"
          />
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div
            style={{
              backgroundColor: 'var(--rr-surface)',
              borderColor: 'var(--rr-border)',
            }}
            className="rounded-xl border p-10 text-center"
          >
            <p className="text-sm font-semibold">No tasks match this filter</p>
            <p style={{ color: 'var(--rr-muted)' }} className="mt-1 text-xs">
              Try switching status tabs or clearing your search query.
            </p>
          </div>
        ) : (
          filtered.map((task) => {
            const isMine = task.assigneeEmail.toLowerCase() === currentUser.email.toLowerCase();
            const canFinishOwn = canMarkTaskComplete(currentUser, task);

            return (
              <motion.div
                key={task.id}
                layout={effectiveEnabled}
                initial={effectiveEnabled ? { opacity: 0, y: 8 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <TiltCard className="p-5">
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                    <div className="min-w-0 space-y-1.5">
                      <h3
                        className={`text-base font-semibold ${
                          task.status === 'Completed' ? 'line-through opacity-60' : ''
                        }`}
                      >
                        {task.title}
                      </h3>
                      {task.description && (
                        <p
                          style={{ color: 'var(--rr-text-secondary)' }}
                          className="text-sm leading-relaxed"
                        >
                          {task.description}
                        </p>
                      )}
                      <div
                        style={{ color: 'var(--rr-muted)' }}
                        className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-xs"
                      >
                        <span style={{ color: isMine ? 'var(--rr-accent)' : undefined }}>
                          {memberName(task.assigneeEmail)}
                          {isMine ? ' (You)' : ''}
                        </span>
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
                        <span aria-hidden="true">·</span>
                        <span
                          style={{
                            color:
                              task.status === 'Completed'
                                ? 'var(--rr-success)'
                                : task.status === 'In Progress'
                                  ? 'var(--rr-accent)'
                                  : 'var(--rr-text-secondary)',
                          }}
                          className="font-medium"
                        >
                          {task.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {canManageAll ? (
                        <>
                          <div
                            style={{ backgroundColor: 'var(--rr-surface-elevated)' }}
                            className="inline-flex items-center gap-1 rounded-lg p-1"
                          >
                            {(['To Do', 'In Progress', 'Completed'] as TaskStatus[]).map((st) => {
                              const selected = task.status === st;
                              return (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={(e) => onUpdateStatus(task.id, st, e)}
                                  style={{
                                    backgroundColor: selected ? 'var(--rr-accent)' : 'transparent',
                                    color: selected ? 'var(--rr-accent-fg)' : 'var(--rr-muted)',
                                  }}
                                  className="cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                                >
                                  {st}
                                </button>
                              );
                            })}
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteTask(task.id)}
                            aria-label={`Delete task ${task.title}`}
                            style={{ color: 'var(--rr-muted)' }}
                            className="cursor-pointer rounded-lg p-2 transition-colors hover:text-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      ) : canFinishOwn ? (
                        <BouncyButton
                          variant="primary"
                          onClick={(e) => onUpdateStatus(task.id, 'Completed', e)}
                          className="px-3.5 py-1.5 text-xs"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Mark Complete
                        </BouncyButton>
                      ) : (
                        <span style={{ color: 'var(--rr-muted)' }} className="text-xs font-medium">
                          {task.status === 'Completed' ? 'Completed' : 'Read only'}
                        </span>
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
