import type { ClubTask, Member } from '../types';

/**
 * Access-control matrix matching the Robo Rumble Command Hub specification:
 * - Not approved: cannot view club data; can only edit own pending details.
 * - L3 Member: view all, mark own task complete, add resources, RSVP / mark read.
 * - L2 Coordinator: all L3 + assign tasks, change any task status, post announcements & events.
 * - L1 Admin: all L2 + approve/add/edit/remove L2/L3 members, edit site settings & themes.
 * - Master Admin: all L1 + create/edit/remove L1 admins. Nobody can demote/remove Master.
 */

export function isApprovedMember(member: Member | null): boolean {
  return Boolean(member && member.approved && member.status === 'Active');
}

export function getRoleLabel(member: Member | null): string {
  if (!member) return 'Guest';
  if (!member.approved || member.status === 'Pending') return 'Pending Approval';
  if (member.status === 'Rejected') return 'Application Declined';
  if (member.isMaster) return 'Master Admin';
  if (member.level === 1) return 'L1 Admin';
  if (member.level === 2) return 'L2 Coordinator';
  return 'L3 Member';
}

export function canViewPortal(member: Member | null): boolean {
  return isApprovedMember(member);
}

export function canMarkTaskComplete(actor: Member | null, task: ClubTask): boolean {
  if (!isApprovedMember(actor) || !actor) return false;
  if (actor.isMaster || actor.level <= 2) return true;
  return task.assigneeEmail.toLowerCase() === actor.email.toLowerCase() && task.status !== 'Completed';
}

export function canManageAnyTask(actor: Member | null): boolean {
  return Boolean(isApprovedMember(actor) && actor && (actor.isMaster || actor.level <= 2));
}

export function canPostAnnouncementsAndEvents(actor: Member | null): boolean {
  return Boolean(isApprovedMember(actor) && actor && (actor.isMaster || actor.level <= 2));
}

export function canAddResources(actor: Member | null): boolean {
  return isApprovedMember(actor);
}

export function canRsvpOrMarkRead(actor: Member | null): boolean {
  return isApprovedMember(actor);
}

export function canManageMembers(actor: Member | null): boolean {
  return Boolean(isApprovedMember(actor) && actor && (actor.isMaster || actor.level === 1));
}

export function canEditTargetMember(actor: Member | null, target: Member): boolean {
  if (!canManageMembers(actor) || !actor) return false;
  if (target.isMaster) return false;
  if (actor.isMaster) return true;
  // L1 Admins can manage L2/L3 and pending applicants, but not other L1 Admins
  if (!target.approved) return true;
  return target.level > 1;
}

export function canAssignLevel1(actor: Member | null): boolean {
  return Boolean(isApprovedMember(actor) && actor?.isMaster);
}

export function canEditSiteSettings(actor: Member | null): boolean {
  return Boolean(isApprovedMember(actor) && actor && (actor.isMaster || actor.level === 1));
}
