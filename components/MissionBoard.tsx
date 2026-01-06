import React, { useState, useMemo } from 'react';
import { WorkerProfile, Project, MissionStatus, Mission } from '../types';
import { SHIFT_OPTIONS } from '../constants';
import { ComplianceBadge } from './ComplianceBadge';
import { Search, Rocket, Clock, ShieldAlert, Check, Layers, X, PlusCircle } from 'lucide-react';

interface MissionBoardProps {
  workers: WorkerProfile[];
  projects: Project[];
  missions: Mission[];
  onAssignMission: (workerIds: string[], projectId: string, hours: number, description: string, consumedMissionIds?: string[]) => void;
  onCreateOrder?: (projectId: string, description: string, hours: number, count: number) => void;
}

export const MissionBoard: React.FC<MissionBoardProps> = ({ workers, projects, missions, onAssignMission, onCreateOrder }) => {
  const [selectedWorkers, setSelectedWorkers] = useState<string[]>([]);
  const [selectedProject, setSelectedProject] = useState<string>(projects[0]?.id || '');
  const [selectedDuration, setSelectedDuration] = useState<number>(4);
  const [missionDescription, setMissionDescription] = useState('General Warehouse Duties');
  const [search, setSearch] = useState('');
  
  // Create Order Modal State
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [newOrderCount, setNewOrderCount] = useState(1);
  
  // Backlog Logic
  const [selectedBacklogGroup, setSelectedBacklogGroup] = useState<string | null>(null);

  // Group pending missions by (Project + Description + Duration)
  const backlogGroups = useMemo(() => {
    const pending = missions.filter(m => m.status === MissionStatus.PENDING);
    const groups: {[key: string]: { key: string, missionIds: string[], description: string, projectId: string, duration: number, zone?: string, priority?: string }} = {};
    
    pending.forEach(m => {
       const key = `${m.projectId}|${m.description}|${m.durationHours}`;
       if (!groups[key]) {
         groups[key] = {
           key,
           missionIds: [],
           description: m.description,
           projectId: m.projectId,
           duration: m.durationHours,
           zone: m.zone,
           priority: m.priority
         };
       }
       groups[key].missionIds.push(m.id);
    });
    return Object.values(groups);
  }, [missions]);

  // Handle Backlog Selection
  const handleSelectBacklog = (groupKey: string) => {
     const group = backlogGroups.find(g => g.key === groupKey);
     if (group) {
        setSelectedBacklogGroup(groupKey);
        // Pre-fill form
        setSelectedProject(group.projectId);
        setSelectedDuration(group.duration);
        setMissionDescription(group.description);
     }
  };

  const handleClearBacklogSelection = () => {
    setSelectedBacklogGroup(null);
    setMissionDescription('General Warehouse Duties');
  };

  const toggleWorker = (id: string) => {
    setSelectedWorkers(prev => 
      prev.includes(id) ? prev.filter(w => w !== id) : [...prev, id]
    );
  };

  const filteredWorkers = workers.filter(w => 
    w.name.toLowerCase().includes(search.toLowerCase()) || 
    w.skills.some(s => s.toLowerCase().includes(search.toLowerCase()))
  );

  const handleExecute = () => {
    if (selectedWorkers.length === 0) return;
    
    let consumedIds: string[] | undefined = undefined;

    if (selectedBacklogGroup) {
       const group = backlogGroups.find(g => g.key === selectedBacklogGroup);
       if (group) {
          // Take N missions from the group where N is number of workers
          consumedIds = group.missionIds.slice(0, selectedWorkers.length);
       }
    }

    onAssignMission(selectedWorkers, selectedProject, selectedDuration, missionDescription, consumedIds);
    setSelectedWorkers([]);
    // Don't clear backlog selection immediately if there are more items? 
    // Actually better to clear to prevent confusion unless we re-calc available count.
    // The re-render will update the count.
    if (selectedBacklogGroup) {
        const group = backlogGroups.find(g => g.key === selectedBacklogGroup);
        // If we consumed all, clear selection
        if (group && group.missionIds.length <= selectedWorkers.length) {
            handleClearBacklogSelection();
        }
    }
  };

  const handleCreateOrderSubmit = () => {
      if (onCreateOrder) {
          onCreateOrder(selectedProject, missionDescription, selectedDuration, newOrderCount);
          setIsCreatingOrder(false);
          setMissionDescription('General Warehouse Duties');
      }
  };

  // Compliance Check for Selected
  const hardBlockedWorkers = selectedWorkers.filter(id => {
    const worker = workers.find(w => w.id === id);
    if (!worker) return false;
    return (worker.currentMonthHours + selectedDuration) > worker.otLimit;
  });
  
  const currentBacklogGroup = backlogGroups.find(g => g.key === selectedBacklogGroup);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-6rem)]">
      
      {/* LEFT: Filter & Selection List */}
      <div className="lg:col-span-8 flex flex-col bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-bold text-slate-800">Roster Selection</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Search name or skill..." 
              className="pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase sticky top-0">
              <tr>
                <th className="p-3 w-10">
                  <input type="checkbox" className="rounded border-slate-300" disabled />
                </th>
                <th className="p-3">Operator</th>
                <th className="p-3">Compliance Shield</th>
                <th className="p-3">Skills</th>
                <th className="p-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filteredWorkers.map(worker => {
                const isSelected = selectedWorkers.includes(worker.id);
                const projectedHours = worker.currentMonthHours + selectedDuration;
                const willExceed = projectedHours > worker.otLimit;
                
                return (
                  <tr 
                    key={worker.id} 
                    onClick={() => !willExceed && toggleWorker(worker.id)}
                    className={`border-b border-slate-50 transition-colors cursor-pointer 
                      ${isSelected ? 'bg-blue-50/50' : 'hover:bg-slate-50'}
                      ${willExceed ? 'opacity-60 bg-red-50/30 cursor-not-allowed' : ''}
                    `}
                  >
                    <td className="p-3">
                      <div 
                        className={`w-5 h-5 rounded border flex items-center justify-center
                          ${isSelected ? 'bg-blue-600 border-blue-600' : 'border-slate-300 bg-white'}
                        `}
                      >
                         {isSelected && <Check size={12} className="text-white" />}
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <img src={worker.avatarUrl} alt={worker.name} className="w-8 h-8 rounded-full bg-slate-200" />
                        <div>
                          <div className="font-medium text-slate-800">{worker.name}</div>
                          <div className="text-xs text-slate-500">{worker.role}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <ComplianceBadge current={worker.currentMonthHours} limit={worker.otLimit} />
                        {willExceed && isSelected && (
                          <span className="text-xs text-rose-600 font-bold flex items-center gap-1">
                            <ShieldAlert size={12} />
                            +{selectedDuration}h BLOCKED
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1">
                        {worker.skills.map(skill => (
                          <span key={skill} className="px-2 py-0.5 rounded text-[10px] bg-slate-100 text-slate-600 border border-slate-200">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3 text-right">
                       <span className={`text-xs px-2 py-1 rounded-full capitalize
                        ${worker.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 
                          worker.status === 'on-mission' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'}
                       `}>
                         {worker.status}
                       </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-between items-center text-xs text-slate-500">
           <span>{filteredWorkers.length} Workers available</span>
           <span>{selectedWorkers.length} selected</span>
        </div>
      </div>

      {/* RIGHT: Command Module */}
      <div className="lg:col-span-4 flex flex-col gap-4 overflow-hidden">
        
        {/* INCOMING ORDERS (Backlog) */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col max-h-[30vh]">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
               <h3 className="font-bold text-slate-700 text-xs uppercase tracking-wide flex items-center gap-2">
                 <Layers size={14} className="text-amber-500" />
                 Incoming Orders
               </h3>
               {isCreatingOrder ? (
                  <button onClick={() => setIsCreatingOrder(false)} className="text-xs text-slate-500 underline">Cancel</button>
               ) : (
                  <button onClick={() => setIsCreatingOrder(true)} className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700">
                     <PlusCircle size={14} /> Add
                  </button>
               )}
            </div>
            
            <div className="overflow-y-auto p-2 space-y-2">
               {isCreatingOrder ? (
                   <div className="p-3 bg-blue-50 rounded-lg border border-blue-100 space-y-3">
                      <div className="text-xs font-bold text-blue-800 mb-1">Quick Add Order</div>
                      <div>
                          <label className="text-[10px] font-bold text-slate-500">Task Name</label>
                          <input 
                             className="w-full p-2 rounded border border-blue-200 text-xs" 
                             value={missionDescription} 
                             onChange={(e) => setMissionDescription(e.target.value)}
                             placeholder="e.g. Unload Truck"
                          />
                      </div>
                      <div className="flex gap-2">
                        <div className="flex-1">
                            <label className="text-[10px] font-bold text-slate-500">Qty</label>
                            <input 
                               type="number" 
                               className="w-full p-2 rounded border border-blue-200 text-xs" 
                               value={newOrderCount}
                               onChange={(e) => setNewOrderCount(Number(e.target.value))}
                               min={1}
                            />
                        </div>
                        <div className="flex-1">
                            <label className="text-[10px] font-bold text-slate-500">Hours</label>
                            <select 
                               className="w-full p-2 rounded border border-blue-200 text-xs"
                               value={selectedDuration}
                               onChange={(e) => setSelectedDuration(Number(e.target.value))}
                            >
                               {SHIFT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.value}h</option>)}
                            </select>
                        </div>
                      </div>
                      <button 
                        onClick={handleCreateOrderSubmit}
                        className="w-full bg-blue-600 text-white text-xs font-bold py-2 rounded shadow-sm"
                      >
                         Create Pending Orders
                      </button>
                   </div>
               ) : (
                   <>
                       {backlogGroups.length === 0 && (
                         <div className="p-4 text-center text-xs text-slate-400">No pending orders. Use "Ingestion Engine" or click "+ Add".</div>
                       )}
                       {backlogGroups.map(group => {
                           const project = projects.find(p => p.id === group.projectId);
                           const isSelected = selectedBacklogGroup === group.key;
                           
                           return (
                             <div 
                               key={group.key}
                               onClick={() => handleSelectBacklog(group.key)}
                               className={`p-3 rounded-lg border cursor-pointer transition-all relative
                                 ${isSelected ? 'bg-amber-50 border-amber-300 ring-1 ring-amber-300' : 'bg-white border-slate-200 hover:border-amber-200 hover:bg-slate-50'}
                               `}
                             >
                                <div className="flex justify-between items-start mb-1">
                                   <div className="flex flex-col">
                                       <span className="font-bold text-slate-800 text-sm line-clamp-1">{group.description}</span>
                                       {group.zone && <span className="text-[10px] text-slate-500">{group.zone} • {group.priority || 'Normal'}</span>}
                                   </div>
                                   <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap">x{group.missionIds.length}</span>
                                </div>
                                <div className="flex justify-between items-center text-xs text-slate-500 mt-1">
                                   <span>{project?.clientName}</span>
                                   <div className="flex items-center gap-1">
                                      <Clock size={10} />
                                      <span>{group.duration}h</span>
                                   </div>
                                </div>
                             </div>
                           );
                       })}
                   </>
               )}
            </div>
        </div>

        {/* Command Module Form */}
        <div className="flex-1 flex flex-col gap-4 overflow-y-auto">
            {/* Project Select */}
            <div className={`bg-white p-5 rounded-xl border shadow-sm transition-colors ${selectedBacklogGroup ? 'bg-slate-50 border-slate-300' : 'border-slate-200'}`}>
               <div className="flex justify-between items-center mb-3">
                  <h3 className="font-bold text-slate-700 text-sm uppercase tracking-wide">1. Select Target</h3>
                  {selectedBacklogGroup && <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded">LOCKED BY ORDER</span>}
               </div>
               <select 
                className="w-full p-3 bg-white border border-slate-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-100 disabled:text-slate-500"
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                disabled={!!selectedBacklogGroup}
               >
                 {projects.map(p => (
                   <option key={p.id} value={p.id}>{p.clientName} (Budget: {p.budgetHours - p.burnedHours}h left)</option>
                 ))}
               </select>
            </div>

            {/* Duration Select */}
            <div className={`bg-white p-5 rounded-xl border shadow-sm transition-colors ${selectedBacklogGroup ? 'bg-slate-50 border-slate-300' : 'border-slate-200'}`}>
               <h3 className="font-bold text-slate-700 mb-3 text-sm uppercase tracking-wide">2. Define Duration</h3>
               <div className="grid grid-cols-3 gap-2">
                 {SHIFT_OPTIONS.map(opt => (
                   <button
                    key={opt.value}
                    disabled={!!selectedBacklogGroup}
                    onClick={() => setSelectedDuration(opt.value)}
                    className={`p-3 rounded-lg text-sm font-medium border transition-all disabled:opacity-50 disabled:cursor-not-allowed
                      ${selectedDuration === opt.value 
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md transform scale-105 disabled:bg-slate-500 disabled:border-slate-500' 
                        : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:bg-blue-50'}
                    `}
                   >
                     <div className="flex flex-col items-center gap-1">
                        <Clock size={16} />
                        <span>{opt.value} Hrs</span>
                     </div>
                   </button>
                 ))}
               </div>
            </div>

            {/* Task Details */}
            <div className={`bg-white p-5 rounded-xl border shadow-sm flex-1 transition-colors ${selectedBacklogGroup ? 'bg-slate-50 border-slate-300' : 'border-slate-200'}`}>
               <div className="flex justify-between items-center mb-3">
                   <h3 className="font-bold text-slate-700 text-sm uppercase tracking-wide">3. Mission Brief</h3>
                   {selectedBacklogGroup && (
                     <button onClick={handleClearBacklogSelection} className="text-xs text-red-500 hover:underline flex items-center gap-1">
                        <X size={12} /> Clear Order
                     </button>
                   )}
               </div>
               <textarea 
                 className="w-full h-32 p-3 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none disabled:bg-slate-100 disabled:text-slate-500"
                 value={missionDescription}
                 onChange={(e) => setMissionDescription(e.target.value)}
                 placeholder="Enter specific instructions, zone assignment, or quotas..."
                 disabled={!!selectedBacklogGroup}
               />
            </div>
        </div>

        {/* Execute Button */}
        <button
          onClick={handleExecute}
          disabled={selectedWorkers.length === 0 || hardBlockedWorkers.length > 0}
          className={`w-full py-4 rounded-xl flex items-center justify-center gap-3 font-bold text-lg shadow-lg transition-all
            ${selectedWorkers.length > 0 && hardBlockedWorkers.length === 0
              ? 'bg-slate-900 text-white hover:bg-slate-800 hover:translate-y-[-2px]' 
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'}
          `}
        >
          <Rocket size={24} />
          {hardBlockedWorkers.length > 0 
             ? 'COMPLIANCE LOCK' 
             : selectedBacklogGroup 
                ? `FULFILL ${Math.min(selectedWorkers.length, currentBacklogGroup?.missionIds.length || 0)} ORDERS` 
                : `DEPLOY ${selectedWorkers.length} UNITS`
          }
        </button>

      </div>
    </div>
  );
};