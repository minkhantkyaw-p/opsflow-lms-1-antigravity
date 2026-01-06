import { WorkerProfile, Project, Mission, Role, MissionStatus } from './types';

export const MOCK_PROJECTS: Project[] = [
  { id: 'p1', clientName: 'Nike Regional Hub', budgetHours: 5000, burnedHours: 3240 },
  { id: 'p2', clientName: 'DHL Express Zone', budgetHours: 2000, burnedHours: 450 },
  { id: 'p3', clientName: 'Amazon Prime Air', budgetHours: 10000, burnedHours: 8900 },
];

export const MOCK_WORKERS: WorkerProfile[] = [
  {
    id: 'w1',
    name: 'Alex Rivera',
    role: Role.WORKER,
    avatarUrl: 'https://picsum.photos/100/100?random=1',
    currentMonthHours: 68,
    otLimit: 72,
    status: 'active',
    skills: ['Forklift', 'Picker'],
  },
  {
    id: 'w2',
    name: 'Sarah Chen',
    role: Role.WORKER,
    avatarUrl: 'https://picsum.photos/100/100?random=2',
    currentMonthHours: 24,
    otLimit: 72,
    status: 'on-mission',
    skills: ['Packer', 'Lead'],
  },
  {
    id: 'w3',
    name: 'Marcus Johnson',
    role: Role.WORKER,
    avatarUrl: 'https://picsum.photos/100/100?random=3',
    currentMonthHours: 71.5,
    otLimit: 72,
    status: 'active',
    skills: ['Driver', 'Loader'],
  },
  {
    id: 'w4',
    name: 'Emily Davis',
    role: Role.WORKER,
    avatarUrl: 'https://picsum.photos/100/100?random=4',
    currentMonthHours: 10,
    otLimit: 72,
    status: 'offline',
    skills: ['Picker'],
  },
  {
    id: 'w5',
    name: 'David Kim',
    role: Role.WORKER,
    avatarUrl: 'https://picsum.photos/100/100?random=5',
    currentMonthHours: 55,
    otLimit: 72,
    status: 'on-mission',
    skills: ['Forklift'],
  },
];

export const MOCK_MISSIONS: Mission[] = [
  {
    id: 'm1',
    workerId: 'w2',
    projectId: 'p1',
    status: MissionStatus.IN_PROGRESS,
    durationHours: 8,
    description: 'Zone B Pallet Clearing',
    complianceSnapshot: { hoursAtAssignment: 24, limit: 72 },
    timestamp: Date.now() - 3600000,
  },
  {
    id: 'm2',
    workerId: 'w5',
    projectId: 'p3',
    status: MissionStatus.ASSIGNED,
    durationHours: 4,
    description: 'Manifest Check - Lane 4',
    complianceSnapshot: { hoursAtAssignment: 55, limit: 72 },
    timestamp: Date.now() - 7200000,
  },
];

export const SHIFT_OPTIONS = [
  { label: 'Half Shift', value: 4 },
  { label: 'Full Shift', value: 8 },
  { label: 'OT Spike', value: 12 },
];