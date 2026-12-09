export type MemberLevel = 1 | 2 | 3;

export type MemberStatus = 'Active' | 'Pending' | 'Rejected';

export type ClubTeam =
  | 'Combat Chassis'
  | 'Autonomy & Vision'
  | 'Embedded & Firmware'
  | 'Power & Wiring'
  | 'Operations & Media';

export interface Member {
  id: string;
  email: string;
  name: string;
  rollNo: string;
  team: ClubTeam;
  level: MemberLevel;
  isMaster?: boolean;
  approved: boolean;
  status: MemberStatus;
  about: string;
  joinedAt: string;
}

export type TaskStatus = 'To Do' | 'In Progress' | 'Completed';
export type TaskPriority = 'High' | 'Medium' | 'Low';

export interface ClubTask {
  id: string;
  title: string;
  description: string;
  assigneeEmail: string;
  assignedByEmail: string;
  team: ClubTeam;
  dueDate: string;
  status: TaskStatus;
  priority: TaskPriority;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  authorEmail: string;
  team: ClubTeam | 'All Teams';
  pinned: boolean;
  createdAt: string;
  readBy: string[];
}

export interface ClubEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  category: 'Build Sprint' | 'Competition' | 'Workshop' | 'General Meeting';
  createdByEmail: string;
  rsvps: string[];
}

export interface ClubResource {
  id: string;
  title: string;
  url: string;
  category: 'CAD & Mechanics' | 'Firmware & Code' | 'Safety & Rules' | 'Wiring & BOM';
  team: ClubTeam | 'All Teams';
  notes: string;
  addedByEmail: string;
  createdAt: string;
}

export type ThemeId =
  | 'forge-obsidian'
  | 'blueprint-day'
  | 'solar-arena'
  | 'circuit-emerald'
  | 'crimson-pit'
  | 'arctic-lab'
  | 'copper-servo'
  | 'midnight-lidar';

export interface SiteConfig {
  clubName: string;
  seasonLabel: string;
  motto: string;
  themeId: ThemeId;
  logoDataUrl: string | null;
}

export type NavView =
  | 'dashboard'
  | 'announcements'
  | 'tasks'
  | 'calendar'
  | 'resources'
  | 'members'
  | 'settings';

export interface EffectsSettings {
  enabled: boolean;
  ambientParticles: boolean;
  cursorSparks: boolean;
  celebrations: boolean;
  mascotVisible: boolean;
  cardTilt: boolean;
  intensity: 'subtle' | 'lively' | 'party';
}
