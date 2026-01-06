import React, { useState } from 'react';
import { WorkerProfile, Mission, MissionStatus } from '../types';
import { CheckCircle, Clock, MapPin, Archive, MessageSquare } from 'lucide-react';

interface WorkerPortalProps {
  worker: WorkerProfile;
  missions: Mission[];
  onCompleteMission: (missionId: string, remarks?: string) => void;
}

export const WorkerPortal: React.FC<WorkerPortalProps> = ({ worker, missions, onCompleteMission }) => {
  const [remarks, setRemarks] = useState('');
  const [activeMissionId, setActiveMissionId] = useState<string | null>(null);

  const activeMissions = missions.filter(m => m.workerId === worker.id && m.status !== MissionStatus.COMPLETED);
  const completedMissions = missions.filter(m => m.workerId === worker.id && m.status === MissionStatus.COMPLETED);
  
  const percentageUsed = (worker.currentMonthHours / worker.otLimit) * 100;

  const handleSwipe = (id: string) => {
    onCompleteMission(id, remarks);
    setRemarks('');
    setActiveMissionId(null);
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Header */}
      <div className="bg-slate-900 text-white p-6 rounded-b-[2rem] shadow-xl relative overflow-hidden">
         <div className="relative z-10 flex items-center justify-between">
           <div>
             <h1 className="text-2xl font-bold">Good Afternoon,</h1>
             <p className="text-slate-300">{worker.name.split(' ')[0]}</p>
           </div>
           <img src={worker.avatarUrl} alt="Profile" className="w-12 h-12 rounded-full border-2 border-white/20" />
         </div>
         
         {/* Stats */}
         <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10">
               <p className="text-xs text-slate-300 uppercase tracking-wider mb-1">Logged Hours</p>
               <div className="text-2xl font-bold">{worker.currentMonthHours} <span className="text-xs font-normal opacity-60">/ {worker.otLimit}</span></div>
            </div>
             <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10">
               <p className="text-xs text-slate-300 uppercase tracking-wider mb-1">Verified Pay</p>
               <div className="text-2xl font-bold text-emerald-400">$1,240</div>
            </div>
         </div>

         {/* Compliance Progress Bar */}
         <div className="mt-6">
            <div className="flex justify-between text-xs mb-2 opacity-80">
              <span>MOM Compliance Shield</span>
              <span>{Math.round(worker.otLimit - worker.currentMonthHours)}h Remaining</span>
            </div>
            <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
               <div 
                 className={`h-full transition-all duration-1000 ${percentageUsed > 90 ? 'bg-rose-500' : 'bg-emerald-500'}`} 
                 style={{ width: `${percentageUsed}%` }}
               />
            </div>
         </div>
      </div>

      {/* Active Mission Card */}
      <div className="px-6 -mt-6 relative z-20">
        <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-3 pl-2">Active Mission</h2>
        
        {activeMissions.length > 0 ? activeMissions.map(mission => (
          <div key={mission.id} className="bg-white rounded-2xl shadow-lg border border-slate-100 p-6 mb-4 animate-slide-up">
             <div className="flex justify-between items-start mb-4">
               <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wider">
                 Priority
               </span>
               <div className="flex items-center text-slate-400 text-xs gap-1">
                 <Clock size={12} />
                 <span>{mission.durationHours} Hours</span>
               </div>
             </div>
             
             <h3 className="text-xl font-bold text-slate-800 mb-2">{mission.description}</h3>
             
             <div className="flex items-center gap-2 text-slate-500 text-sm mb-6">
               <MapPin size={16} />
               <span>{mission.zone || 'Zone B • Loading Bay 4'}</span>
             </div>

             <div className="mb-4">
               <label className="text-xs font-bold text-slate-500 mb-1 block">Operational Remarks (Proof of Work)</label>
               <div className="relative">
                 <MessageSquare className="absolute top-3 left-3 text-slate-400" size={16} />
                 <textarea 
                   className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50"
                   placeholder="e.g. 50 lines scanned, 2 pallets damaged..."
                   rows={2}
                   value={remarks}
                   onChange={(e) => setRemarks(e.target.value)}
                 />
               </div>
             </div>

             <button 
               onClick={() => handleSwipe(mission.id)}
               className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold shadow-lg shadow-slate-300 hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center gap-2"
             >
               <CheckCircle size={20} />
               Complete & Verify
             </button>
          </div>
        )) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
              <Archive />
            </div>
            <h3 className="text-slate-800 font-bold mb-1">No Active Missions</h3>
            <p className="text-slate-500 text-sm">You are currently on standby. Enjoy your break.</p>
          </div>
        )}
      </div>

      {/* History List */}
      <div className="px-6 mt-8">
        <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-3 pl-2">Recent History</h2>
        <div className="space-y-3">
          {completedMissions.map(mission => (
            <div key={mission.id} className="bg-white p-4 rounded-xl border border-slate-100 opacity-70">
              <div className="flex justify-between items-center mb-1">
                <p className="font-bold text-slate-700 text-sm">{mission.description}</p>
                <div className="text-emerald-600 font-bold text-sm">+{mission.durationHours}h</div>
              </div>
              <div className="flex justify-between items-center">
                 <p className="text-xs text-slate-400">Completed 2h ago</p>
                 {mission.workerRemarks && (
                   <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-500 max-w-[150px] truncate">
                     "{mission.workerRemarks}"
                   </span>
                 )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};