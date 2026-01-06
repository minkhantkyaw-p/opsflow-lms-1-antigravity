import React, { useState } from 'react';
import { LayoutDashboard, ClipboardList, Users, Smartphone, ShieldCheck, Zap, Globe, Briefcase } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { MissionBoard } from './components/MissionBoard';
import { WorkerPortal } from './components/WorkerPortal';
import { ManifestIngestor } from './components/ManifestIngestor';
import { ClientPortal } from './components/ClientPortal';
import { ProjectManager } from './components/ProjectManager';
import { RosterManager } from './components/RosterManager';
import { ToastContainer, ToastMessage } from './components/Toast';
import { MOCK_WORKERS, MOCK_PROJECTS, MOCK_MISSIONS } from './constants';
import { Role, MissionStatus, Mission, WorkerProfile } from './types';

// Extended Router Type
type View = 'dashboard' | 'missions' | 'roster' | 'ingest' | 'worker-pwa' | 'projects' | 'client-portal';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [workers, setWorkers] = useState(MOCK_WORKERS);
  const [missions, setMissions] = useState(MOCK_MISSIONS);
  const [projects, setProjects] = useState(MOCK_PROJECTS);
  
  // Toast State
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // For Client Portal Demo
  const [selectedClientPortalId, setSelectedClientPortalId] = useState<string>(MOCK_PROJECTS[0].id);

  // --- Helper: Add Toast ---
  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // --- Actions ---

  const handleUpdateWorker = (updatedWorker: WorkerProfile) => {
     setWorkers(prev => prev.map(w => w.id === updatedWorker.id ? updatedWorker : w));
     addToast(`Updated profile for ${updatedWorker.name}`, 'success');
  };

  const handleCreateOrder = (projectId: string, description: string, hours: number, count: number, zone?: string, priority?: 'High'|'Normal') => {
     const newOrders: Mission[] = Array(count).fill(null).map(() => ({
        id: Math.random().toString(36).substr(2, 9),
        projectId,
        status: MissionStatus.PENDING,
        durationHours: hours,
        description,
        zone,
        priority: priority || 'Normal',
        timestamp: Date.now()
     }));

     setMissions(prev => [...prev, ...newOrders]);
     addToast(`${count} Orders added to Backlog`, 'success');
  };

  const handleAssignMission = (workerIds: string[], projectId: string, hours: number, description: string, consumedMissionIds?: string[]) => {
    let updatedMissions = [...missions];
    const newMissions: Mission[] = [];
    const workersToAssign = [...workerIds];

    // 1. Process Backlog Claims
    if (consumedMissionIds && consumedMissionIds.length > 0) {
       for (const missionId of consumedMissionIds) {
          if (workersToAssign.length === 0) break;
          const workerId = workersToAssign.shift()!;
          updatedMissions = updatedMissions.map(m => {
             if (m.id === missionId) {
                const worker = workers.find(w => w.id === workerId)!;
                return {
                   ...m,
                   status: MissionStatus.ASSIGNED,
                   workerId: workerId,
                   complianceSnapshot: { hoursAtAssignment: worker.currentMonthHours, limit: worker.otLimit },
                   timestamp: Date.now()
                };
             }
             return m;
          });
       }
    }

    // 2. Process Remaining Workers (Create New Missions)
    if (workersToAssign.length > 0) {
       workersToAssign.forEach(wId => {
          const worker = workers.find(w => w.id === wId)!;
          newMissions.push({
             id: Math.random().toString(36).substr(2, 9),
             workerId: wId,
             projectId,
             status: MissionStatus.ASSIGNED,
             durationHours: hours,
             description,
             complianceSnapshot: { hoursAtAssignment: worker.currentMonthHours, limit: worker.otLimit },
             timestamp: Date.now()
          });
       });
    }

    setMissions([...updatedMissions, ...newMissions]);
    
    // Update Project Burned Hours
    if (newMissions.length > 0) {
       setProjects(prev => prev.map(p => 
          p.id === projectId ? { ...p, burnedHours: p.burnedHours + (hours * newMissions.length) } : p
       ));
    }

    // Update worker status
    setWorkers(prev => prev.map(w => 
      workerIds.includes(w.id) ? { ...w, status: 'on-mission' } : w
    ));

    const claimedCount = consumedMissionIds ? Math.min(consumedMissionIds.length, workerIds.length) : 0;
    const createdCount = newMissions.length;
    addToast(`Deployed: ${claimedCount} from Backlog, ${createdCount} New Missions`, 'success');
  };

  const handleBatchCommit = (newMissions: Mission[], updatedWorkers: WorkerProfile[]) => {
    setMissions(prev => [...newMissions, ...prev]);
    setWorkers(updatedWorkers);
    
    const projectHoursMap: {[key: string]: number} = {};
    newMissions.forEach(m => {
       projectHoursMap[m.projectId] = (projectHoursMap[m.projectId] || 0) + m.durationHours;
    });

    setProjects(prev => prev.map(p => 
       projectHoursMap[p.id] ? { ...p, burnedHours: p.burnedHours + projectHoursMap[p.id] } : p
    ));

    addToast(`Batch Processed: ${newMissions.length} Missions Created`, 'success');
    setCurrentView('missions');
  };

  const handleCompleteMission = (missionId: string, remarks?: string) => {
    const mission = missions.find(m => m.id === missionId);
    if(!mission) return;

    setMissions(prev => prev.map(m => 
      m.id === missionId ? { ...m, status: MissionStatus.COMPLETED, workerRemarks: remarks } : m
    ));

    if (mission.workerId) {
      setWorkers(prev => prev.map(w => 
        w.id === mission.workerId ? { 
          ...w, 
          currentMonthHours: w.currentMonthHours + mission.durationHours,
          status: 'active' 
        } : w
      ));
    }
    
    addToast("Mission Completed & Verified", 'success');
  };

  const openClientPortal = (projectId: string) => {
     setSelectedClientPortalId(projectId);
     setCurrentView('client-portal');
     addToast("Entering Secure Client Environment...", 'info');
  };

  // --- Views ---

  if (currentView === 'client-portal') {
     const project = projects.find(p => p.id === selectedClientPortalId)!;
     return (
        <>
          <ClientPortal 
             project={project} 
             missions={missions} 
             onBack={() => setCurrentView('projects')} 
          />
          <ToastContainer toasts={toasts} onDismiss={removeToast} />
        </>
     );
  }

  if (currentView === 'worker-pwa') {
    return (
      <>
         <div className="fixed top-0 left-0 right-0 h-1 z-50 hover:h-8 transition-all bg-transparent hover:bg-black/80 flex justify-center items-center">
            <button onClick={() => setCurrentView('dashboard')} className="text-xs text-white underline">Back to Admin</button>
         </div>
         <WorkerPortal 
            worker={workers[1]} 
            missions={missions} 
            onCompleteMission={handleCompleteMission} 
         />
         <ToastContainer toasts={toasts} onDismiss={removeToast} />
      </>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800 font-sans">
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
      
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col flex-shrink-0 transition-all duration-300">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-blue-900/50">
            O
          </div>
          <div>
            <h1 className="text-white font-bold tracking-tight">OpsFlow</h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest">Enterprise v2.2</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <SidebarItem 
            icon={<LayoutDashboard size={20} />} 
            label="Command Center" 
            active={currentView === 'dashboard'} 
            onClick={() => setCurrentView('dashboard')}
          />
          <SidebarItem 
            icon={<Zap size={20} />} 
            label="Ingestion Engine" 
            active={currentView === 'ingest'} 
            onClick={() => setCurrentView('ingest')}
            badge="New"
          />
          <SidebarItem 
            icon={<ClipboardList size={20} />} 
            label="Mission Board" 
            active={currentView === 'missions'} 
            onClick={() => setCurrentView('missions')}
          />
           <SidebarItem 
            icon={<Briefcase size={20} />} 
            label="Project Command" 
            active={currentView === 'projects'} 
            onClick={() => setCurrentView('projects')}
          />
          <SidebarItem 
            icon={<Users size={20} />} 
            label="Roster & Profiles" 
            active={currentView === 'roster'} 
            onClick={() => setCurrentView('roster')}
          />
          
          <div className="pt-8 pb-2 pl-4 text-xs font-bold text-slate-600 uppercase tracking-wider">
            Dev Tools
          </div>
           <SidebarItem 
            icon={<Smartphone size={20} />} 
            label="Simulate Worker PWA" 
            active={false} 
            onClick={() => setCurrentView('worker-pwa')}
          />
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
             <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold mb-2">
               <ShieldCheck size={14} />
               <span>SYSTEM SECURE</span>
             </div>
             <p className="text-[10px] text-slate-500">MOM Compliance Audit ready. 0 Critical Violations.</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shadow-sm z-10">
          <div className="text-sm text-slate-500">
            Organization: <span className="font-semibold text-slate-800">Global Logistics Ltd.</span>
          </div>
          <div className="flex items-center gap-4">
             <div className="text-right hidden md:block">
               <div className="text-xs font-bold text-slate-800">Admin User</div>
               <div className="text-[10px] text-slate-400">Operations Director</div>
             </div>
             <div className="w-8 h-8 rounded-full bg-slate-200 border border-slate-300"></div>
          </div>
        </header>

        {/* Viewport */}
        <div className="flex-1 overflow-y-auto p-8 relative">
           {currentView === 'dashboard' && <Dashboard workers={workers} projects={projects} missions={missions} />}
           {currentView === 'ingest' && (
              <ManifestIngestor 
                 workers={workers} 
                 projects={projects} 
                 onCommitBatch={handleBatchCommit} 
              />
           )}
           {currentView === 'missions' && (
             <MissionBoard 
                workers={workers} 
                projects={projects} 
                missions={missions} 
                onAssignMission={handleAssignMission}
                onCreateOrder={handleCreateOrder}
             />
           )}
           {currentView === 'projects' && (
             <ProjectManager 
                projects={projects} 
                onOpenPortal={openClientPortal} 
             />
           )}
           {currentView === 'roster' && (
             <RosterManager 
               workers={workers} 
               onUpdateWorker={handleUpdateWorker} 
             />
           )}
        </div>
      </main>
    </div>
  );
}

const SidebarItem = ({ icon, label, active, onClick, badge }: any) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 relative
      ${active 
        ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30' 
        : 'text-slate-400 hover:text-white hover:bg-slate-800'}
    `}
  >
    {icon}
    <span>{label}</span>
    {badge && (
       <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] bg-blue-500 text-white px-1.5 py-0.5 rounded font-bold">
         {badge}
       </span>
    )}
  </button>
);