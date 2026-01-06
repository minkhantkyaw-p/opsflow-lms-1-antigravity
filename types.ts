export enum Role {
  ADMIN = 'ADMIN',
  WORKER = 'WORKER',
}

export enum MissionStatus {
  PENDING = 'PENDING', // Unassigned Backlog
  ASSIGNED = 'ASSIGNED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  VERIFIED = 'VERIFIED',
}

export interface WorkerProfile {
  id: string;
  name: string;
  role: Role;
  avatarUrl: string;
  currentMonthHours: number;
  otLimit: number; // Default 72
  status: 'active' | 'offline' | 'on-mission';
  skills: string[];
}

export interface Project {
  id: string;
  clientName: string;
  budgetHours: number;
  burnedHours: number;
  accessKey?: string; // For the magic link
  lastAuditDate?: number;
}

export interface Mission {
  id: string;
  workerId?: string; // Optional for PENDING missions
  projectId: string;
  status: MissionStatus;
  durationHours: number; // 4, 8, 12
  description: string;
  
  // Rich Data Fields
  zone?: string;
  priority?: 'High' | 'Normal' | 'Low';
  workerRemarks?: string; // "Proof of work" from the PWA
  
  complianceSnapshot?: {
    hoursAtAssignment: number;
    limit: number;
  };
  outcomeData?: string;
  timestamp: number;
}

export interface DashboardStats {
  totalWorkers: number;
  activeMissions: number;
  complianceRisk: number; // Count of workers > 90% limit
  monthlyBurnRate: number; // Percentage
}