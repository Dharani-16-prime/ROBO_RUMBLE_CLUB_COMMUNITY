import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  Megaphone,
  Menu,
  Settings,
  Sparkles,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type {
  ClubEvent,
  ClubResource,
  ClubTask,
  ClubTeam,
  EffectsSettings,
  Member,
  MemberLevel,
  NavView,
  SiteConfig,
  TaskStatus,
} from './types';
import { canManageMembers, canViewPortal, getRoleLabel } from './lib/permissions';
import { applyThemeToDocument, getThemeById } from './lib/themes';
import { loadHubState, resetHubState, saveHubState, type HubState } from './lib/storage';
import { PlayfulEffectsProvider, usePlayfulEffects } from './effects/PlayfulEffectsContext';
import { AmbientRoboticsCanvas } from './effects/AmbientRoboticsCanvas';
import { CelebrationOverlay } from './effects/CelebrationOverlay';
import { RoboMascot } from './effects/RoboMascot';
import { BouncyButton, PlayfulToastStack, RoboLogoEmblem } from './effects/PlayfulPrimitives';
import { DashboardView } from './views/DashboardView';
import { AnnouncementsView } from './views/AnnouncementsView';
import { TasksView } from './views/TasksView';
import { CalendarView } from './views/CalendarView';
import { ResourcesView } from './views/ResourcesView';
import { MembersView } from './views/MembersView';
import { SiteSettingsView } from './views/SiteSettingsView';
import { OnboardingGate } from './views/OnboardingGate';

const NAV_ITEMS: { id: NavView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'announcements', label: 'Announcements', icon: Megaphone },
  { id: 'tasks', label: 'Tasks', icon: ClipboardList },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'resources', label: 'Resources', icon: BookOpen },
  { id: 'members', label: 'Members', icon: Users },
  { id: 'settings', label: 'Site Settings', icon: Settings },
];

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

interface HubShellProps {
  state: HubState;
  setState: React.Dispatch<React.SetStateAction<HubState>>;
}

function HubShell({ state, setState }: HubShellProps) {
  const {
    settings,
    effectiveEnabled,
    updateSettings,
    burstConfetti,
    sparkAt,
    cheerBot,
    pushToast,
  } = usePlayfulEffects();

  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [newApplicantMode, setNewApplicantMode] = useState(false);

  const currentUser = useMemo<Member | null>(
    () =>
      state.members.find((m) => m.email.toLowerCase() === state.activeEmail.toLowerCase()) ??
      state.members[0] ??
      null,
    [state.members, state.activeEmail]
  );

  const pendingCount = useMemo(
    () => state.members.filter((m) => !m.approved && m.status === 'Pending').length,
    [state.members]
  );

  const unreadCount = useMemo(() => {
    if (!currentUser) return 0;
    const email = currentUser.email.toLowerCase();
    return state.announcements.filter((a) => !a.readBy.includes(email)).length;
  }, [state.announcements, currentUser]);

  // Handlers
  const handleCreateTask = (task: Omit<ClubTask, 'id' | 'createdAt' | 'assignedByEmail'>) => {
    if (!currentUser) return;
    const created: ClubTask = {
      ...task,
      id: `task-${Date.now()}`,
      assignedByEmail: currentUser.email,
      createdAt: todayIso(),
    };
    setState((prev) => ({ ...prev, tasks: [created, ...prev.tasks] }));
    cheerBot('happy', `New build task assigned to ${task.team}!`);
    pushToast('Task assigned to team', 'accent');
  };

  const handleUpdateTaskStatus = (taskId: string, status: TaskStatus, e: React.MouseEvent) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
    }));
    if (status === 'Completed') {
      burstConfetti({ x: e.clientX, y: e.clientY }, 58);
      cheerBot('celebrate', 'Task complete! One step closer to arena day!');
      pushToast('Task marked complete!', 'success');
    } else {
      sparkAt(e.clientX, e.clientY, 14);
      pushToast(`Task moved to ${status}`, 'info');
    }
  };

  const handleDeleteTask = (taskId: string) => {
    setState((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== taskId) }));
    pushToast('Task removed', 'info');
  };

  const handleCreateAnnouncement = (ann: {
    title: string;
    body: string;
    team: ClubTeam | 'All Teams';
    pinned: boolean;
  }) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      announcements: [
        {
          id: `ann-${Date.now()}`,
          title: ann.title,
          body: ann.body,
          team: ann.team,
          pinned: ann.pinned,
          authorEmail: currentUser.email,
          createdAt: todayIso(),
          readBy: [currentUser.email.toLowerCase()],
        },
        ...prev.announcements,
      ],
    }));
    cheerBot('happy', 'Briefing broadcast to the club!');
    pushToast('Announcement published', 'accent');
  };

  const handleToggleAnnouncementRead = (id: string, e: React.MouseEvent) => {
    if (!currentUser) return;
    const email = currentUser.email.toLowerCase();
    let markedRead = false;
    setState((prev) => ({
      ...prev,
      announcements: prev.announcements.map((a) => {
        if (a.id !== id) return a;
        const already = a.readBy.includes(email);
        markedRead = !already;
        return {
          ...a,
          readBy: already ? a.readBy.filter((x) => x !== email) : [...a.readBy, email],
        };
      }),
    }));
    if (markedRead) {
      sparkAt(e.clientX, e.clientY, 18);
      cheerBot('happy', 'Briefing acknowledged!');
    }
  };

  const handleTogglePin = (id: string) => {
    setState((prev) => ({
      ...prev,
      announcements: prev.announcements.map((a) => (a.id === id ? { ...a, pinned: !a.pinned } : a)),
    }));
  };

  const handleDeleteAnnouncement = (id: string) => {
    setState((prev) => ({
      ...prev,
      announcements: prev.announcements.filter((a) => a.id !== id),
    }));
    pushToast('Announcement deleted', 'info');
  };

  const handleCreateEvent = (evt: Omit<ClubEvent, 'id' | 'createdByEmail' | 'rsvps'>) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      events: [
        ...prev.events,
        {
          ...evt,
          id: `evt-${Date.now()}`,
          createdByEmail: currentUser.email,
          rsvps: [currentUser.email.toLowerCase()],
        },
      ],
    }));
    cheerBot('happy', `Event "${evt.title}" added to the club calendar!`);
    pushToast('Event scheduled', 'accent');
  };

  const handleToggleRsvp = (eventId: string, e: React.MouseEvent) => {
    if (!currentUser) return;
    const email = currentUser.email.toLowerCase();
    let nowGoing = false;
    setState((prev) => ({
      ...prev,
      events: prev.events.map((ev) => {
        if (ev.id !== eventId) return ev;
        const already = ev.rsvps.includes(email);
        nowGoing = !already;
        return {
          ...ev,
          rsvps: already ? ev.rsvps.filter((x) => x !== email) : [...ev.rsvps, email],
        };
      }),
    }));
    if (nowGoing) {
      sparkAt(e.clientX, e.clientY, 22);
      cheerBot('happy', 'RSVP confirmed—see you in the pit!');
      pushToast('RSVP confirmed', 'success');
    } else {
      pushToast('RSVP cancelled', 'info');
    }
  };

  const handleDeleteEvent = (eventId: string) => {
    setState((prev) => ({ ...prev, events: prev.events.filter((ev) => ev.id !== eventId) }));
    pushToast('Event removed', 'info');
  };

  const handleAddResource = (res: Omit<ClubResource, 'id' | 'addedByEmail' | 'createdAt'>) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      resources: [
        {
          ...res,
          id: `res-${Date.now()}`,
          addedByEmail: currentUser.email,
          createdAt: todayIso(),
        },
        ...prev.resources,
      ],
    }));
    cheerBot('happy', 'Resource added to the club vault!');
    pushToast('Resource shared with club', 'success');
  };

  const handleDeleteResource = (id: string) => {
    setState((prev) => ({ ...prev, resources: prev.resources.filter((r) => r.id !== id) }));
    pushToast('Resource removed', 'info');
  };

  const handleApproveMember = (
    id: string,
    level: MemberLevel,
    team: ClubTeam,
    e: React.MouseEvent
  ) => {
    const target = state.members.find((m) => m.id === id);
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === id ? { ...m, approved: true, status: 'Active', level, team } : m
      ),
    }));
    burstConfetti({ x: e.clientX, y: e.clientY }, 70);
    cheerBot('celebrate', `Welcome aboard, ${target?.name ?? 'new builder'}!`);
    pushToast(`${target?.name ?? 'Member'} approved!`, 'success');
  };

  const handleRejectMember = (id: string) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === id ? { ...m, approved: false, status: 'Rejected' } : m
      ),
    }));
    pushToast('Application declined', 'info');
  };

  const handleAddPreApprovedMember = (data: {
    name: string;
    email: string;
    rollNo: string;
    team: ClubTeam;
    level: MemberLevel;
    about: string;
  }) => {
    const newMember: Member = {
      id: `mem-${Date.now()}`,
      email: data.email,
      name: data.name,
      rollNo: data.rollNo,
      team: data.team,
      level: data.level,
      approved: true,
      status: 'Active',
      about: data.about,
      joinedAt: todayIso(),
    };
    setState((prev) => ({
      ...prev,
      members: [...prev.members, newMember],
    }));
    burstConfetti(undefined, 48);
    cheerBot('celebrate', `${data.name} pre-approved and ready to build!`);
    pushToast(`${data.name} added to roster`, 'success');
  };

  const handleUpdateMember = (id: string, patch: { level?: MemberLevel; team?: ClubTeam }) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
    pushToast('Member updated', 'info');
  };

  const handleRemoveMember = (id: string) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.filter((m) => m.id !== id),
    }));
    pushToast('Member removed from roster', 'info');
  };

  const handleUpdateConfig = (patch: Partial<SiteConfig>) => {
    setState((prev) => ({
      ...prev,
      config: { ...prev.config, ...patch },
    }));
  };

  const handleResetDemoData = () => {
    const fresh = resetHubState();
    setState(fresh);
    setNewApplicantMode(false);
    setActiveView('dashboard');
    cheerBot('happy', 'Fresh sample club data restored!');
    pushToast('Sample club data restored', 'accent');
  };

  const handleSubmitNewApplicant = (data: {
    name: string;
    email: string;
    rollNo: string;
    team: ClubTeam;
    about: string;
  }) => {
    const applicant: Member = {
      id: `mem-${Date.now()}`,
      email: data.email,
      name: data.name,
      rollNo: data.rollNo,
      team: data.team,
      level: 3,
      approved: false,
      status: 'Pending',
      about: data.about,
      joinedAt: todayIso(),
    };
    setState((prev) => ({
      ...prev,
      members: [...prev.members, applicant],
      activeEmail: applicant.email,
    }));
    setNewApplicantMode(false);
  };

  const handleUpdatePendingDetails = (
    id: string,
    patch: { name: string; rollNo: string; team: ClubTeam; about: string }
  ) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  // Gate unapproved / new applicant views cleanly
  if (newApplicantMode || !canViewPortal(currentUser)) {
    return (
      <OnboardingGate
        config={state.config}
        member={currentUser}
        isNewApplicantMode={newApplicantMode}
        onSubmitNewApplicant={handleSubmitNewApplicant}
        onUpdatePendingDetails={handleUpdatePendingDetails}
        onSwitchToMaster={() => {
          setNewApplicantMode(false);
          setState((prev) => ({ ...prev, activeEmail: 'master@roborumble.club' }));
          setActiveView('members');
        }}
      />
    );
  }

  const approvedUser = currentUser as Member;
  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activeView) ?? NAV_ITEMS[0];

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        {/* Club Brand */}
        <div className="flex items-center gap-3 px-2 py-1">
          {state.config.logoDataUrl ? (
            <img
              src={state.config.logoDataUrl}
              alt={state.config.clubName}
              referrerPolicy="no-referrer"
              className="h-9 w-9 shrink-0 rounded-lg object-cover"
            />
          ) : (
            <RoboLogoEmblem size={36} />
          )}
          <div className="min-w-0">
            <p className="font-display truncate text-sm font-bold tracking-tight">
              {state.config.clubName}
            </p>
            <p style={{ color: 'var(--rr-muted)' }} className="truncate text-xs">
              {state.config.seasonLabel}
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Primary navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            const countHint =
              item.id === 'members' && canManageMembers(approvedUser) && pendingCount > 0
                ? pendingCount
                : item.id === 'announcements' && unreadCount > 0
                  ? unreadCount
                  : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={(e) => {
                  setActiveView(item.id);
                  setMobileNavOpen(false);
                  if (effectiveEnabled) sparkAt(e.clientX, e.clientY, 8);
                }}
                style={{
                  color: active ? 'var(--rr-accent-fg)' : 'var(--rr-text-secondary)',
                }}
                className="relative flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors"
              >
                {active && (
                  <motion.span
                    layoutId={effectiveEnabled ? 'rr-active-nav' : undefined}
                    transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                    style={{ backgroundColor: 'var(--rr-accent)' }}
                    className="absolute inset-0 rounded-lg"
                  />
                )}
                <span className="relative z-10 flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {countHint !== null && (
                  <span
                    style={{
                      color: active ? 'var(--rr-accent-fg)' : 'var(--rr-accent)',
                    }}
                    className="relative z-10 font-mono-num text-xs font-bold"
                  >
                    {countHint}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Interactive Role Preview Switcher (lets users test all README permission levels) */}
      <div
        style={{
          backgroundColor: 'var(--rr-surface-elevated)',
          borderColor: 'var(--rr-border)',
        }}
        className="space-y-2.5 rounded-xl border p-3"
      >
        <div className="flex items-center justify-between gap-2">
          <span style={{ color: 'var(--rr-muted)' }} className="text-[11px] font-semibold">
            Active Account
          </span>
          <span style={{ color: 'var(--rr-accent)' }} className="text-[11px] font-semibold">
            {getRoleLabel(approvedUser)}
          </span>
        </div>

        <select
          aria-label="Switch active member role"
          value={approvedUser.email}
          onChange={(e) => {
            const val = e.target.value;
            if (val === '__new_applicant__') {
              setNewApplicantMode(true);
              setMobileNavOpen(false);
              return;
            }
            setNewApplicantMode(false);
            setState((prev) => ({ ...prev, activeEmail: val }));
            const nextM = state.members.find((m) => m.email === val);
            if (nextM) {
              cheerBot('wave', `Viewing hub as ${nextM.name} (${getRoleLabel(nextM)})`);
            }
          }}
          style={{
            backgroundColor: 'var(--rr-surface)',
            borderColor: 'var(--rr-border-strong)',
            color: 'var(--rr-text)',
          }}
          className="w-full rounded-lg border px-2.5 py-1.5 text-xs font-medium focus:outline-none"
        >
          {state.members.map((m) => (
            <option key={m.id} value={m.email}>
              {m.name} — {getRoleLabel(m)}
            </option>
          ))}
          <option value="__new_applicant__">+ Simulate New Applicant</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setNewApplicantMode(true);
            setMobileNavOpen(false);
          }}
          style={{ color: 'var(--rr-text-secondary)' }}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1 text-xs font-medium transition-opacity hover:opacity-80"
        >
          <UserPlus className="h-3.5 w-3.5" />
          Test Approval Gate
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative z-10 flex min-h-screen">
      {/* Desktop Sidebar */}
      <aside
        style={{
          backgroundColor: 'var(--rr-surface)',
          borderColor: 'var(--rr-border)',
        }}
        className="sticky top-0 hidden h-screen w-[264px] shrink-0 border-r lg:block"
      >
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNavOpen(false)}
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 400, damping: 34 }}
              style={{
                backgroundColor: 'var(--rr-surface)',
                borderColor: 'var(--rr-border)',
              }}
              className="fixed inset-y-0 left-0 z-50 w-[272px] border-r lg:hidden"
            >
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation menu"
                style={{ color: 'var(--rr-muted)' }}
                className="absolute top-4 right-4 cursor-pointer rounded-lg p-1.5"
              >
                <X className="h-5 w-5" />
              </button>
              {SidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Clean SaaS Top Bar */}
        <header
          style={{
            backgroundColor: 'var(--rr-bg)',
            borderColor: 'var(--rr-border)',
          }}
          className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b px-4 sm:px-8"
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              style={{ color: 'var(--rr-text)' }}
              className="cursor-pointer rounded-lg p-2 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span
                style={{ color: 'var(--rr-muted)' }}
                className="hidden whitespace-nowrap sm:inline"
              >
                Robo Rumble
              </span>
              <span
                style={{ color: 'var(--rr-muted)' }}
                aria-hidden="true"
                className="hidden sm:inline"
              >
                /
              </span>
              <span className="font-display truncate font-semibold">{activeNavMeta.label}</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <BouncyButton
              variant="secondary"
              onClick={(e) => {
                const next = !settings.enabled;
                updateSettings({ enabled: next });
                if (next) {
                  sparkAt(e.clientX, e.clientY, 22);
                  cheerBot('happy', 'Playful animations engaged!');
                }
              }}
              className="px-3 py-1.5 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {settings.enabled ? 'Effects On' : 'Effects Off'}
            </BouncyButton>

            <BouncyButton
              variant="primary"
              onClick={(e) => {
                burstConfetti({ x: e.clientX, y: e.clientY }, 62);
                cheerBot('celebrate', 'High-voltage cheer for Robo Rumble!');
              }}
              className="hidden px-3.5 py-1.5 text-xs sm:inline-flex"
            >
              Celebrate
            </BouncyButton>
          </div>
        </header>

        {/* Main Viewport Content */}
        <main className="mx-auto w-full max-w-[1220px] flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={effectiveEnabled ? { opacity: 0, y: 10 } : false}
              animate={{ opacity: 1, y: 0 }}
              exit={effectiveEnabled ? { opacity: 0, y: -6 } : undefined}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeView === 'dashboard' && (
                <DashboardView
                  currentUser={approvedUser}
                  config={state.config}
                  members={state.members}
                  tasks={state.tasks}
                  announcements={state.announcements}
                  events={state.events}
                  onNavigate={setActiveView}
                  onCompleteTask={(id, e) => handleUpdateTaskStatus(id, 'Completed', e)}
                />
              )}

              {activeView === 'announcements' && (
                <AnnouncementsView
                  currentUser={approvedUser}
                  members={state.members}
                  announcements={state.announcements}
                  onCreateAnnouncement={handleCreateAnnouncement}
                  onToggleRead={handleToggleAnnouncementRead}
                  onTogglePin={handleTogglePin}
                  onDeleteAnnouncement={handleDeleteAnnouncement}
                />
              )}

              {activeView === 'tasks' && (
                <TasksView
                  currentUser={approvedUser}
                  members={state.members}
                  tasks={state.tasks}
                  onCreateTask={handleCreateTask}
                  onUpdateStatus={handleUpdateTaskStatus}
                  onDeleteTask={handleDeleteTask}
                />
              )}

              {activeView === 'calendar' && (
                <CalendarView
                  currentUser={approvedUser}
                  events={state.events}
                  onCreateEvent={handleCreateEvent}
                  onToggleRsvp={handleToggleRsvp}
                  onDeleteEvent={handleDeleteEvent}
                />
              )}

              {activeView === 'resources' && (
                <ResourcesView
                  currentUser={approvedUser}
                  members={state.members}
                  resources={state.resources}
                  onAddResource={handleAddResource}
                  onDeleteResource={handleDeleteResource}
                />
              )}

              {activeView === 'members' && (
                <MembersView
                  currentUser={approvedUser}
                  members={state.members}
                  onApproveMember={handleApproveMember}
                  onRejectMember={handleRejectMember}
                  onAddPreApprovedMember={handleAddPreApprovedMember}
                  onUpdateMember={handleUpdateMember}
                  onRemoveMember={handleRemoveMember}
                />
              )}

              {activeView === 'settings' && (
                <SiteSettingsView
                  currentUser={approvedUser}
                  config={state.config}
                  onUpdateConfig={handleUpdateConfig}
                  onResetDemoData={handleResetDemoData}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const [state, setState] = useState<HubState>(() => loadHubState());

  const activeTheme = useMemo(() => getThemeById(state.config.themeId), [state.config.themeId]);

  useEffect(() => {
    applyThemeToDocument(activeTheme);
  }, [activeTheme]);

  useEffect(() => {
    saveHubState(state);
  }, [state]);

  const handleEffectsChange = (next: EffectsSettings) => {
    setState((prev) => ({ ...prev, effects: next }));
  };

  return (
    <PlayfulEffectsProvider
      settings={state.effects}
      onChangeSettings={handleEffectsChange}
      palette={activeTheme.particleColors}
    >
      <AmbientRoboticsCanvas />
      <HubShell state={state} setState={setState} />
      <CelebrationOverlay />
      <RoboMascot />
      <PlayfulToastStack />
    </PlayfulEffectsProvider>
  );
}
