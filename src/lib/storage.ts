import type {
  Announcement,
  ClubEvent,
  ClubResource,
  ClubTask,
  ClubTeam,
  EffectsSettings,
  Member,
  SiteConfig,
} from '../types';

export const CLUB_TEAMS: ClubTeam[] = [
  'Combat Chassis',
  'Autonomy & Vision',
  'Embedded & Firmware',
  'Power & Wiring',
  'Operations & Media',
];

export interface HubState {
  members: Member[];
  tasks: ClubTask[];
  announcements: Announcement[];
  events: ClubEvent[];
  resources: ClubResource[];
  config: SiteConfig;
  effects: EffectsSettings;
  activeEmail: string;
}

const STORAGE_KEY = 'robo_rumble_command_hub_v1';

export const DEFAULT_EFFECTS: EffectsSettings = {
  enabled: true,
  ambientParticles: true,
  cursorSparks: true,
  celebrations: true,
  mascotVisible: true,
  cardTilt: true,
  intensity: 'lively',
};

export function createSeedState(): HubState {
  const members: Member[] = [
    {
      id: 'mem-master',
      email: 'master@roborumble.club',
      name: 'Aarav Kulkarni',
      rollNo: 'ME22B014',
      team: 'Combat Chassis',
      level: 1,
      isMaster: true,
      approved: true,
      status: 'Active',
      about: 'Club Captain & 15kg vertical spinner lead. CNC fixtures and weapon balancing.',
      joinedAt: '2024-08-12',
    },
    {
      id: 'mem-l1',
      email: 'priya.nair@roborumble.club',
      name: 'Priya Nair',
      rollNo: 'EE23B042',
      team: 'Power & Wiring',
      level: 1,
      approved: true,
      status: 'Active',
      about: 'Vice-Captain overseeing LiPo safety, ESC telemetry, and competition logistics.',
      joinedAt: '2024-09-04',
    },
    {
      id: 'mem-l2',
      email: 'dev.sharma@roborumble.club',
      name: 'Dev Sharma',
      rollNo: 'CS23B108',
      team: 'Autonomy & Vision',
      level: 2,
      approved: true,
      status: 'Active',
      about: 'ROS2 navigation coordinator. Working on stereo depth tracking and arena mapping.',
      joinedAt: '2024-10-18',
    },
    {
      id: 'mem-l3',
      email: 'meera.iyer@roborumble.club',
      name: 'Meera Iyer',
      rollNo: 'EC24B055',
      team: 'Embedded & Firmware',
      level: 3,
      approved: true,
      status: 'Active',
      about: 'STM32 motor controller tuning, CAN bus diagnostics, and PID loop testing.',
      joinedAt: '2025-01-20',
    },
    {
      id: 'mem-l3b',
      email: 'kabir.menon@roborumble.club',
      name: 'Kabir Menon',
      rollNo: 'ME24B089',
      team: 'Operations & Media',
      level: 3,
      approved: true,
      status: 'Active',
      about: 'Sponsor decks, arena photography, pit-crew checklists, and event media.',
      joinedAt: '2025-02-02',
    },
    {
      id: 'mem-pending-1',
      email: 'ananya.rao@roborumble.club',
      name: 'Ananya Rao',
      rollNo: 'CS25B019',
      team: 'Autonomy & Vision',
      level: 3,
      approved: false,
      status: 'Pending',
      about: 'Built a line-follower and OpenCV target tracker in freshman robotics bootcamp. Eager to join Autonomy!',
      joinedAt: '2026-12-06',
    },
    {
      id: 'mem-pending-2',
      email: 'rohan.verma@roborumble.club',
      name: 'Rohan Verma',
      rollNo: 'ME25B073',
      team: 'Combat Chassis',
      level: 3,
      approved: false,
      status: 'Pending',
      about: 'SolidWorks and sheet-metal fabrication experience. Would love to help machine wedge armor.',
      joinedAt: '2026-12-07',
    },
  ];

  const tasks: ClubTask[] = [
    {
      id: 'task-1',
      title: 'Balance 15kg Hardox drum beater on test rig',
      description: 'Run vibration test up to 9,000 RPM inside the polycarbonate test box and log accelerometer peaks.',
      assigneeEmail: 'master@roborumble.club',
      assignedByEmail: 'master@roborumble.club',
      team: 'Combat Chassis',
      dueDate: '2026-12-12',
      status: 'In Progress',
      priority: 'High',
      createdAt: '2026-12-01',
    },
    {
      id: 'task-2',
      title: 'Calibrate STM32 failsafe cutoff under signal loss',
      description: 'Verify weapon ESC and drive motors zero out within 250ms when RC transmitter powers off.',
      assigneeEmail: 'meera.iyer@roborumble.club',
      assignedByEmail: 'dev.sharma@roborumble.club',
      team: 'Embedded & Firmware',
      dueDate: '2026-12-11',
      status: 'To Do',
      priority: 'High',
      createdAt: '2026-12-03',
    },
    {
      id: 'task-3',
      title: 'Solder XT90 anti-spark harness & main removable link',
      description: 'Assemble dual 6S LiPo parallel loom with silicone 10AWG wire and bright orange safety link.',
      assigneeEmail: 'priya.nair@roborumble.club',
      assignedByEmail: 'master@roborumble.club',
      team: 'Power & Wiring',
      dueDate: '2026-12-14',
      status: 'In Progress',
      priority: 'High',
      createdAt: '2026-12-04',
    },
    {
      id: 'task-4',
      title: 'Train AprilTag arena beacon detector on arena lighting',
      description: 'Capture 120 sample frames under overhead arena LEDs and benchmark latency on Jetson Orin Nano.',
      assigneeEmail: 'dev.sharma@roborumble.club',
      assignedByEmail: 'priya.nair@roborumble.club',
      team: 'Autonomy & Vision',
      dueDate: '2026-12-16',
      status: 'To Do',
      priority: 'Medium',
      createdAt: '2026-12-05',
    },
    {
      id: 'task-5',
      title: 'Flash telemetry bootloader onto spare VESC 6 boards',
      description: 'Update firmware to v6.05 and export motor detection XML profiles to the club resources vault.',
      assigneeEmail: 'meera.iyer@roborumble.club',
      assignedByEmail: 'priya.nair@roborumble.club',
      team: 'Embedded & Firmware',
      dueDate: '2026-12-18',
      status: 'To Do',
      priority: 'Medium',
      createdAt: '2026-12-06',
    },
    {
      id: 'task-6',
      title: 'Finalize sponsor pit banner and bot spec sheets',
      description: 'Export print-ready PDF specs for Pit Bay #4 inspection table.',
      assigneeEmail: 'kabir.menon@roborumble.club',
      assignedByEmail: 'priya.nair@roborumble.club',
      team: 'Operations & Media',
      dueDate: '2026-12-10',
      status: 'Completed',
      priority: 'Low',
      createdAt: '2026-11-28',
    },
  ];

  const announcements: Announcement[] = [
    {
      id: 'ann-1',
      title: 'Winter Arena Tech Inspection Checklist Published',
      body: 'All combat and autonomous bots must pass weight, removable link, and 250ms radio failsafe checks by Friday 18:00 in Workshop Bay B. Bring charged LiPo bags and weapon locks.',
      authorEmail: 'master@roborumble.club',
      team: 'All Teams',
      pinned: true,
      createdAt: '2026-12-07',
      readBy: ['master@roborumble.club', 'priya.nair@roborumble.club'],
    },
    {
      id: 'ann-2',
      title: 'New CNC Milling Slots Open for Chassis Wedges',
      body: 'Machine shop granted us three evening blocks this week (Tue/Thu/Sat 17:00-21:00). Upload STEP files to Resources before reserving a vise.',
      authorEmail: 'priya.nair@roborumble.club',
      team: 'Combat Chassis',
      pinned: false,
      createdAt: '2026-12-06',
      readBy: ['master@roborumble.club'],
    },
    {
      id: 'ann-3',
      title: 'ROS2 Arena Simulator Docker Image Updated',
      body: 'Gazebo arena floor friction now matches the new painted steel deck. Pull the latest tag before running PID waypoint tests.',
      authorEmail: 'dev.sharma@roborumble.club',
      team: 'Autonomy & Vision',
      pinned: false,
      createdAt: '2026-12-05',
      readBy: ['dev.sharma@roborumble.club', 'meera.iyer@roborumble.club'],
    },
  ];

  const events: ClubEvent[] = [
    {
      id: 'evt-1',
      title: 'Full-Speed Spin-Up & Safety Box Dry Run',
      description: 'Live weapon spin-up test inside the polycarbonate arena box, followed by drive-train heat soak checks.',
      date: '2026-12-12',
      time: '17:30',
      location: 'Robotics Lab Bay B',
      category: 'Build Sprint',
      createdByEmail: 'master@roborumble.club',
      rsvps: ['master@roborumble.club', 'priya.nair@roborumble.club', 'meera.iyer@roborumble.club'],
    },
    {
      id: 'evt-2',
      title: 'VESC Telemetry & PID Tuning Hands-On Clinic',
      description: 'Bring your laptops and USB-C cables. We will tune current limits, regen braking, and live CAN plotting.',
      date: '2026-12-15',
      time: '18:00',
      location: 'Electronics Bench 3',
      category: 'Workshop',
      createdByEmail: 'dev.sharma@roborumble.club',
      rsvps: ['dev.sharma@roborumble.club', 'meera.iyer@roborumble.club'],
    },
    {
      id: 'evt-3',
      title: 'Robo Rumble Regional Qualifiers — Pit Load-In',
      description: 'Tool chests, spare batteries, and both 15kg bots load onto the campus van at 07:30 sharp.',
      date: '2026-12-20',
      time: '07:30',
      location: 'Main Innovation Arena',
      category: 'Competition',
      createdByEmail: 'priya.nair@roborumble.club',
      rsvps: ['master@roborumble.club', 'priya.nair@roborumble.club', 'dev.sharma@roborumble.club', 'kabir.menon@roborumble.club'],
    },
  ];

  const resources: ClubResource[] = [
    {
      id: 'res-1',
      title: '15kg Vertical Spinner CAD Assembly (Rev 4.2)',
      url: 'https://cad.onshape.com',
      category: 'CAD & Mechanics',
      team: 'Combat Chassis',
      notes: 'Includes updated titanium wedge mounts and 20mm shaft tolerance callouts.',
      addedByEmail: 'master@roborumble.club',
      createdAt: '2026-12-01',
    },
    {
      id: 'res-2',
      title: 'STM32 Radio Failsafe & Watchdog Firmware Repo',
      url: 'https://github.com',
      category: 'Firmware & Code',
      team: 'Embedded & Firmware',
      notes: 'SBUS decoder with hardware watchdog cutoff verified under 220ms.',
      addedByEmail: 'meera.iyer@roborumble.club',
      createdAt: '2026-12-04',
    },
    {
      id: 'res-3',
      title: '2026 Combat Arena Safety & LiPo Handling Rulebook',
      url: 'https://sparc.tools',
      category: 'Safety & Rules',
      team: 'All Teams',
      notes: 'Mandatory reading for every pit-crew member before regional qualifiers.',
      addedByEmail: 'priya.nair@roborumble.club',
      createdAt: '2026-11-26',
    },
    {
      id: 'res-4',
      title: '6S Power Distribution Schematic & Fuse Sizing Chart',
      url: 'https://kicad.org',
      category: 'Wiring & BOM',
      team: 'Power & Wiring',
      notes: 'Updated with XT90-S anti-spark connectors and 120A Midi fuse ratings.',
      addedByEmail: 'priya.nair@roborumble.club',
      createdAt: '2026-12-02',
    },
  ];

  const config: SiteConfig = {
    clubName: 'Robo Rumble Command Hub',
    seasonLabel: '2026 Build Season',
    motto: 'Design bold, test safe, rumble hard.',
    themeId: 'forge-obsidian',
    logoDataUrl: null,
  };

  return {
    members,
    tasks,
    announcements,
    events,
    resources,
    config,
    effects: { ...DEFAULT_EFFECTS },
    activeEmail: 'master@roborumble.club',
  };
}

export function loadHubState(): HubState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw) as Partial<HubState>;
    const seed = createSeedState();
    return {
      members: Array.isArray(parsed.members) && parsed.members.length > 0 ? parsed.members : seed.members,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : seed.tasks,
      announcements: Array.isArray(parsed.announcements) ? parsed.announcements : seed.announcements,
      events: Array.isArray(parsed.events) ? parsed.events : seed.events,
      resources: Array.isArray(parsed.resources) ? parsed.resources : seed.resources,
      config: parsed.config ? { ...seed.config, ...parsed.config } : seed.config,
      effects: parsed.effects ? { ...DEFAULT_EFFECTS, ...parsed.effects } : seed.effects,
      activeEmail: typeof parsed.activeEmail === 'string' ? parsed.activeEmail : seed.activeEmail,
    };
  } catch {
    return createSeedState();
  }
}

export function saveHubState(state: HubState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetHubState(): HubState {
  const seed = createSeedState();
  saveHubState(seed);
  return seed;
}
