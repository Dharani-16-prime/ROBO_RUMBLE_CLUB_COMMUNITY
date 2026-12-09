import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Search, Trash2, UserPlus, X } from 'lucide-react';
import type { ClubTeam, Member, MemberLevel } from '../types';
import {
  canAssignLevel1,
  canEditTargetMember,
  canManageMembers,
  getRoleLabel,
} from '../lib/permissions';
import { CLUB_TEAMS } from '../lib/storage';
import { BouncyButton, TiltCard } from '../effects/PlayfulPrimitives';
import { usePlayfulEffects } from '../effects/PlayfulEffectsContext';

interface MembersViewProps {
  currentUser: Member;
  members: Member[];
  onApproveMember: (id: string, level: MemberLevel, team: ClubTeam, e: React.MouseEvent) => void;
  onRejectMember: (id: string) => void;
  onAddPreApprovedMember: (member: {
    name: string;
    email: string;
    rollNo: string;
    team: ClubTeam;
    level: MemberLevel;
    about: string;
  }) => void;
  onUpdateMember: (id: string, patch: { level?: MemberLevel; team?: ClubTeam }) => void;
  onRemoveMember: (id: string) => void;
}

export function MembersView({
  currentUser,
  members,
  onApproveMember,
  onRejectMember,
  onAddPreApprovedMember,
  onUpdateMember,
  onRemoveMember,
}: MembersViewProps) {
  const { effectiveEnabled } = usePlayfulEffects();
  const isAdmin = canManageMembers(currentUser);
  const allowL1 = canAssignLevel1(currentUser);

  const [showAddForm, setShowAddForm] = useState(false);
  const [query, setQuery] = useState('');
  const [teamFilter, setTeamFilter] = useState<'All' | ClubTeam>('All');

  // Pending review overrides per applicant id
  const [pendingEdits, setPendingEdits] = useState<
    Record<string, { level: MemberLevel; team: ClubTeam }>
  >({});

  // Pre-add form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [team, setTeam] = useState<ClubTeam>('Combat Chassis');
  const [level, setLevel] = useState<MemberLevel>(3);
  const [about, setAbout] = useState('');

  const pendingMembers = useMemo(
    () => members.filter((m) => !m.approved && m.status === 'Pending'),
    [members]
  );

  const activeRoster = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members
      .filter((m) => m.approved && m.status === 'Active')
      .filter((m) => (teamFilter === 'All' ? true : m.team === teamFilter))
      .filter((m) =>
        q
          ? m.name.toLowerCase().includes(q) ||
            m.email.toLowerCase().includes(q) ||
            m.rollNo.toLowerCase().includes(q) ||
            m.team.toLowerCase().includes(q)
          : true
      )
      .sort((a, b) => Number(Boolean(b.isMaster)) - Number(Boolean(a.isMaster)) || a.level - b.level);
  }, [members, teamFilter, query]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    onAddPreApprovedMember({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      rollNo: rollNo.trim().toUpperCase() || 'NEW26',
      team,
      level: allowL1 ? level : level === 1 ? 2 : level,
      about: about.trim(),
    });
    setName('');
    setEmail('');
    setRollNo('');
    setAbout('');
    setLevel(3);
    setShowAddForm(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight">Members & Roster</h1>
          <p style={{ color: 'var(--rr-text-secondary)' }} className="text-sm">
            {isAdmin
              ? 'Review pending applicants, assign team levels, or pre-add new members.'
              : 'Browse the active Robo Rumble club roster and team leads.'}
          </p>
        </div>

        {isAdmin && (
          <BouncyButton variant="primary" sparkOnClick onClick={() => setShowAddForm((v) => !v)}>
            <UserPlus className="h-4 w-4" />
            {showAddForm ? 'Close Form' : 'Add Member'}
          </BouncyButton>
        )}
      </div>

      {/* Add Pre-Approved Member Form */}
      <AnimatePresence>
        {showAddForm && isAdmin && (
          <motion.form
            onSubmit={handleAddSubmit}
            initial={effectiveEnabled ? { opacity: 0, y: -8 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            style={{
              backgroundColor: 'var(--rr-surface)',
              borderColor: 'var(--rr-border-strong)',
            }}
            className="space-y-4 rounded-xl border p-5"
          >
            <div>
              <h2 className="font-display text-base font-semibold">Pre-Add Approved Member</h2>
              <p style={{ color: 'var(--rr-muted)' }} className="text-xs">
                Pre-added members skip the waiting room and are approved immediately.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <label className="block space-y-1.5 text-xs font-medium">
                <span>Full Name</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Siddharth Joshi"
                  style={{
                    backgroundColor: 'var(--rr-surface-elevated)',
                    borderColor: 'var(--rr-border-strong)',
                    color: 'var(--rr-text)',
                  }}
                  className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5 text-xs font-medium">
                <span>Google Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@roborumble.club"
                  style={{
                    backgroundColor: 'var(--rr-surface-elevated)',
                    borderColor: 'var(--rr-border-strong)',
                    color: 'var(--rr-text)',
                  }}
                  className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5 text-xs font-medium">
                <span>Roll Number</span>
                <input
                  type="text"
                  value={rollNo}
                  onChange={(e) => setRollNo(e.target.value)}
                  placeholder="EE25B041"
                  style={{
                    backgroundColor: 'var(--rr-surface-elevated)',
                    borderColor: 'var(--rr-border-strong)',
                    color: 'var(--rr-text)',
                  }}
                  className="font-mono-num w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                />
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

              <label className="block space-y-1.5 text-xs font-medium">
                <span>Access Level</span>
                <select
                  value={level}
                  onChange={(e) => setLevel(Number(e.target.value) as MemberLevel)}
                  style={{
                    backgroundColor: 'var(--rr-surface-elevated)',
                    borderColor: 'var(--rr-border-strong)',
                    color: 'var(--rr-text)',
                  }}
                  className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                >
                  {allowL1 && <option value={1}>L1 Admin (Master only)</option>}
                  <option value={2}>L2 Coordinator</option>
                  <option value={3}>L3 Member</option>
                </select>
              </label>

              <label className="block space-y-1.5 text-xs font-medium">
                <span>About</span>
                <input
                  type="text"
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  placeholder="Skills or sub-system focus"
                  style={{
                    backgroundColor: 'var(--rr-surface-elevated)',
                    borderColor: 'var(--rr-border-strong)',
                    color: 'var(--rr-text)',
                  }}
                  className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2">
              <BouncyButton type="button" variant="ghost" onClick={() => setShowAddForm(false)}>
                Cancel
              </BouncyButton>
              <BouncyButton type="submit" variant="primary" sparkOnClick>
                Add & Approve Member
              </BouncyButton>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Waiting For Your Review Queue (L1 / Master) */}
      {isAdmin && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">
              Waiting for your review{' '}
              <span style={{ color: 'var(--rr-accent)' }} className="font-mono-num">
                ({pendingMembers.length})
              </span>
            </h2>
          </div>

          {pendingMembers.length === 0 ? (
            <div
              style={{
                backgroundColor: 'var(--rr-surface)',
                borderColor: 'var(--rr-border)',
              }}
              className="rounded-xl border p-6 text-sm"
            >
              <span style={{ color: 'var(--rr-muted)' }}>
                No pending applications right now. Switch to the Pending Applicant view in the sidebar to simulate a new sign-up.
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {pendingMembers.map((applicant) => {
                const edit = pendingEdits[applicant.id] ?? {
                  level: applicant.level,
                  team: applicant.team,
                };
                return (
                  <TiltCard key={applicant.id} className="space-y-4 p-5">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-base font-semibold">{applicant.name}</h3>
                        <span
                          style={{ color: 'var(--rr-muted)' }}
                          className="font-mono-num text-xs"
                        >
                          {applicant.rollNo}
                        </span>
                      </div>
                      <p style={{ color: 'var(--rr-muted)' }} className="text-xs">
                        {applicant.email} <span aria-hidden="true">·</span> Applied{' '}
                        <span className="font-mono-num">{applicant.joinedAt}</span>
                      </p>
                      <p
                        style={{ color: 'var(--rr-text-secondary)' }}
                        className="pt-1 text-xs leading-relaxed"
                      >
                        {applicant.about || 'No introduction provided.'}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <label className="block space-y-1 text-xs">
                        <span style={{ color: 'var(--rr-muted)' }}>Assign Team</span>
                        <select
                          value={edit.team}
                          onChange={(e) =>
                            setPendingEdits((prev) => ({
                              ...prev,
                              [applicant.id]: { ...edit, team: e.target.value as ClubTeam },
                            }))
                          }
                          style={{
                            backgroundColor: 'var(--rr-surface-elevated)',
                            borderColor: 'var(--rr-border-strong)',
                            color: 'var(--rr-text)',
                          }}
                          className="w-full rounded-lg border px-2.5 py-1.5 text-xs focus:outline-none"
                        >
                          {CLUB_TEAMS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block space-y-1 text-xs">
                        <span style={{ color: 'var(--rr-muted)' }}>Assign Level</span>
                        <select
                          value={edit.level}
                          onChange={(e) =>
                            setPendingEdits((prev) => ({
                              ...prev,
                              [applicant.id]: {
                                ...edit,
                                level: Number(e.target.value) as MemberLevel,
                              },
                            }))
                          }
                          style={{
                            backgroundColor: 'var(--rr-surface-elevated)',
                            borderColor: 'var(--rr-border-strong)',
                            color: 'var(--rr-text)',
                          }}
                          className="w-full rounded-lg border px-2.5 py-1.5 text-xs focus:outline-none"
                        >
                          {allowL1 && <option value={1}>L1 Admin</option>}
                          <option value={2}>L2 Coordinator</option>
                          <option value={3}>L3 Member</option>
                        </select>
                      </label>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <BouncyButton
                        variant="danger"
                        onClick={() => onRejectMember(applicant.id)}
                        className="px-3 py-1.5 text-xs"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </BouncyButton>
                      <BouncyButton
                        variant="primary"
                        onClick={(e) => onApproveMember(applicant.id, edit.level, edit.team, e)}
                        className="px-3.5 py-1.5 text-xs"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve
                      </BouncyButton>
                    </div>
                  </TiltCard>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Active Roster Section */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="font-display text-lg font-semibold">
            Active Club Roster{' '}
            <span style={{ color: 'var(--rr-muted)' }} className="font-mono-num text-sm">
              ({activeRoster.length})
            </span>
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={teamFilter}
              onChange={(e) => setTeamFilter(e.target.value as 'All' | ClubTeam)}
              aria-label="Filter roster by team"
              style={{
                backgroundColor: 'var(--rr-surface)',
                borderColor: 'var(--rr-border)',
                color: 'var(--rr-text)',
              }}
              className="rounded-lg border px-3 py-2 text-xs font-medium focus:outline-none"
            >
              <option value="All">All Teams</option>
              {CLUB_TEAMS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <div className="relative w-full sm:w-56">
              <Search
                style={{ color: 'var(--rr-muted)' }}
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search members..."
                aria-label="Search members"
                style={{
                  backgroundColor: 'var(--rr-surface)',
                  borderColor: 'var(--rr-border)',
                  color: 'var(--rr-text)',
                }}
                className="w-full rounded-lg border py-2 pr-3 pl-9 text-xs focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div
          style={{
            backgroundColor: 'var(--rr-surface)',
            borderColor: 'var(--rr-border)',
          }}
          className="overflow-x-auto rounded-xl border"
        >
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr
                style={{
                  borderColor: 'var(--rr-border)',
                  color: 'var(--rr-muted)',
                }}
                className="border-b text-xs font-semibold"
              >
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Roll No.</th>
                <th className="px-4 py-3">Team</th>
                <th className="px-4 py-3">Role</th>
                {isAdmin && <th className="px-4 py-3 text-right">Manage</th>}
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--rr-border)' }}>
              {activeRoster.map((m) => {
                const editable = canEditTargetMember(currentUser, m);
                const isSelf = m.email.toLowerCase() === currentUser.email.toLowerCase();

                return (
                  <tr
                    key={m.id}
                    style={{ borderColor: 'var(--rr-border)' }}
                    className="transition-colors hover:bg-white/[0.02]"
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-semibold">
                        {m.name}
                        {isSelf && (
                          <span
                            style={{ color: 'var(--rr-accent)' }}
                            className="ml-1.5 text-xs font-medium"
                          >
                            (You)
                          </span>
                        )}
                      </p>
                      <p style={{ color: 'var(--rr-muted)' }} className="text-xs">
                        {m.email}
                      </p>
                    </td>
                    <td className="font-mono-num px-4 py-3.5 text-xs">{m.rollNo}</td>
                    <td className="px-4 py-3.5 text-xs">
                      {editable ? (
                        <select
                          value={m.team}
                          aria-label={`Change team for ${m.name}`}
                          onChange={(e) =>
                            onUpdateMember(m.id, { team: e.target.value as ClubTeam })
                          }
                          style={{
                            backgroundColor: 'var(--rr-surface-elevated)',
                            borderColor: 'var(--rr-border)',
                            color: 'var(--rr-text)',
                          }}
                          className="rounded-md border px-2 py-1 text-xs focus:outline-none"
                        >
                          {CLUB_TEAMS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span>{m.team}</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      {editable ? (
                        <select
                          value={m.level}
                          aria-label={`Change role for ${m.name}`}
                          onChange={(e) =>
                            onUpdateMember(m.id, {
                              level: Number(e.target.value) as MemberLevel,
                            })
                          }
                          style={{
                            backgroundColor: 'var(--rr-surface-elevated)',
                            borderColor: 'var(--rr-border)',
                            color: 'var(--rr-text)',
                          }}
                          className="rounded-md border px-2 py-1 text-xs focus:outline-none"
                        >
                          {allowL1 && <option value={1}>L1 Admin</option>}
                          <option value={2}>L2 Coordinator</option>
                          <option value={3}>L3 Member</option>
                        </select>
                      ) : (
                        <span
                          style={{
                            color: m.isMaster ? 'var(--rr-accent)' : 'var(--rr-text-secondary)',
                          }}
                          className="font-semibold"
                        >
                          {getRoleLabel(m)}
                        </span>
                      )}
                    </td>
                    {isAdmin && (
                      <td className="px-4 py-3.5 text-right">
                        {editable ? (
                          <button
                            type="button"
                            onClick={() => onRemoveMember(m.id)}
                            aria-label={`Remove ${m.name}`}
                            style={{ color: 'var(--rr-muted)' }}
                            className="cursor-pointer rounded-lg p-1.5 transition-colors hover:text-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        ) : (
                          <span style={{ color: 'var(--rr-muted)' }} className="text-xs">
                            Protected
                          </span>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
