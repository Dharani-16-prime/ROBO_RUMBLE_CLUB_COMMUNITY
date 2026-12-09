import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ExternalLink, Plus, Search, Trash2 } from 'lucide-react';
import type { ClubResource, ClubTeam, Member } from '../types';
import { canAddResources, canManageAnyTask } from '../lib/permissions';
import { CLUB_TEAMS } from '../lib/storage';
import { BouncyButton, TiltCard } from '../effects/PlayfulPrimitives';
import { usePlayfulEffects } from '../effects/PlayfulEffectsContext';

interface ResourcesViewProps {
  currentUser: Member;
  members: Member[];
  resources: ClubResource[];
  onAddResource: (res: Omit<ClubResource, 'id' | 'addedByEmail' | 'createdAt'>) => void;
  onDeleteResource: (id: string) => void;
}

const CATEGORIES: ('All' | ClubResource['category'])[] = [
  'All',
  'CAD & Mechanics',
  'Firmware & Code',
  'Safety & Rules',
  'Wiring & BOM',
];

export function ResourcesView({
  currentUser,
  members,
  resources,
  onAddResource,
  onDeleteResource,
}: ResourcesViewProps) {
  const { effectiveEnabled } = usePlayfulEffects();
  const canAdd = canAddResources(currentUser);
  const canDeleteAny = canManageAnyTask(currentUser);

  const [categoryFilter, setCategoryFilter] = useState<'All' | ClubResource['category']>('All');
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<ClubResource['category']>('CAD & Mechanics');
  const [team, setTeam] = useState<ClubTeam | 'All Teams'>(currentUser.team);
  const [notes, setNotes] = useState('');
  const [urlError, setUrlError] = useState('');

  const memberName = (email: string) =>
    members.find((m) => m.email.toLowerCase() === email.toLowerCase())?.name ?? email;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources
      .filter((r) => (categoryFilter === 'All' ? true : r.category === categoryFilter))
      .filter((r) =>
        q
          ? r.title.toLowerCase().includes(q) ||
            r.notes.toLowerCase().includes(q) ||
            r.team.toLowerCase().includes(q)
          : true
      );
  }, [resources, categoryFilter, query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedUrl = url.trim();
    if (!cleanedUrl.startsWith('https://')) {
      setUrlError('Resource URL must start with https://');
      return;
    }
    setUrlError('');
    if (!title.trim()) return;
    onAddResource({
      title: title.trim(),
      url: cleanedUrl,
      category,
      team,
      notes: notes.trim(),
    });
    setTitle('');
    setUrl('');
    setNotes('');
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight">Resources Vault</h1>
          <p style={{ color: 'var(--rr-text-secondary)' }} className="text-sm">
            CAD assemblies, firmware repositories, wiring diagrams, and arena safety manuals. All approved members can contribute HTTPS links.
          </p>
        </div>

        {canAdd && (
          <BouncyButton variant="primary" sparkOnClick onClick={() => setShowForm((v) => !v)}>
            <Plus className="h-4 w-4" />
            {showForm ? 'Close Form' : 'Add Resource'}
          </BouncyButton>
        )}
      </div>

      <AnimatePresence>
        {showForm && canAdd && (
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
            <h2 className="font-display text-base font-semibold">Share a Club Resource</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="block space-y-1.5 text-xs font-medium">
                <span>Resource Name</span>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Brushless Drive Motor Datasheet"
                  style={{
                    backgroundColor: 'var(--rr-surface-elevated)',
                    borderColor: 'var(--rr-border-strong)',
                    color: 'var(--rr-text)',
                  }}
                  className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5 text-xs font-medium">
                <span>HTTPS Link</span>
                <input
                  type="url"
                  required
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    if (urlError) setUrlError('');
                  }}
                  placeholder="https://..."
                  style={{
                    backgroundColor: 'var(--rr-surface-elevated)',
                    borderColor: urlError ? 'var(--rr-danger)' : 'var(--rr-border-strong)',
                    color: 'var(--rr-text)',
                  }}
                  className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                />
                {urlError && (
                  <span style={{ color: 'var(--rr-danger)' }} className="block text-xs">
                    {urlError}
                  </span>
                )}
              </label>

              <label className="block space-y-1.5 text-xs font-medium">
                <span>Category</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ClubResource['category'])}
                  style={{
                    backgroundColor: 'var(--rr-surface-elevated)',
                    borderColor: 'var(--rr-border-strong)',
                    color: 'var(--rr-text)',
                  }}
                  className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none"
                >
                  <option value="CAD & Mechanics">CAD & Mechanics</option>
                  <option value="Firmware & Code">Firmware & Code</option>
                  <option value="Safety & Rules">Safety & Rules</option>
                  <option value="Wiring & BOM">Wiring & BOM</option>
                </select>
              </label>

              <label className="block space-y-1.5 text-xs font-medium">
                <span>Team</span>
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
              <span>Notes</span>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Revision numbers, access notes, or summary..."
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
                Save Resource
              </BouncyButton>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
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

        <div className="relative w-full lg:w-64">
          <Search
            style={{ color: 'var(--rr-muted)' }}
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search resources..."
            aria-label="Search resources"
            style={{
              backgroundColor: 'var(--rr-surface)',
              borderColor: 'var(--rr-border)',
              color: 'var(--rr-text)',
            }}
            className="w-full rounded-lg border py-2 pr-3 pl-9 text-sm focus:outline-none"
          />
        </div>
      </div>

      {/* Resource Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.length === 0 ? (
          <div
            style={{
              backgroundColor: 'var(--rr-surface)',
              borderColor: 'var(--rr-border)',
            }}
            className="rounded-xl border p-10 text-center md:col-span-2"
          >
            <p className="text-sm font-semibold">No resources found</p>
            <p style={{ color: 'var(--rr-muted)' }} className="mt-1 text-xs">
              Adjust your filter or share a new reference link above.
            </p>
          </div>
        ) : (
          filtered.map((res) => {
            const canDelete =
              canDeleteAny || res.addedByEmail.toLowerCase() === currentUser.email.toLowerCase();

            return (
              <motion.div
                key={res.id}
                layout={effectiveEnabled}
                initial={effectiveEnabled ? { opacity: 0, y: 8 } : false}
                animate={{ opacity: 1, y: 0 }}
              >
                <TiltCard className="flex h-full flex-col justify-between p-5">
                  <div className="space-y-2">
                    <div
                      style={{ color: 'var(--rr-muted)' }}
                      className="flex flex-wrap items-center gap-x-2 text-xs"
                    >
                      <span style={{ color: 'var(--rr-accent)' }} className="font-semibold">
                        {res.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{res.team}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">{res.createdAt}</span>
                    </div>

                    <h3 className="font-display text-base font-semibold">{res.title}</h3>
                    {res.notes && (
                      <p
                        style={{ color: 'var(--rr-text-secondary)' }}
                        className="text-xs leading-relaxed"
                      >
                        {res.notes}
                      </p>
                    )}
                  </div>

                  <div
                    style={{ borderColor: 'var(--rr-border)' }}
                    className="mt-5 flex items-center justify-between gap-3 border-t pt-4"
                  >
                    <span style={{ color: 'var(--rr-muted)' }} className="truncate text-xs">
                      Added by {memberName(res.addedByEmail)}
                    </span>

                    <div className="flex shrink-0 items-center gap-2">
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: 'var(--rr-accent)' }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline whitespace-nowrap shrink-0"
                      >
                        Open Link
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => onDeleteResource(res.id)}
                          aria-label={`Remove resource ${res.title}`}
                          style={{ color: 'var(--rr-muted)' }}
                          className="cursor-pointer rounded-lg p-1.5 transition-colors hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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
