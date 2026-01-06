import React, { useState } from 'react';
import { WorkerProfile, Role } from '../types';
import { Search, Filter, MoreVertical, Shield, UserCog, Battery, BatteryCharging, BatteryWarning } from 'lucide-react';

interface Props {
  workers: WorkerProfile[];
  onUpdateWorker: (updatedWorker: WorkerProfile) => void;
}

export const RosterManager: React.FC<Props> = ({ workers, onUpdateWorker }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'on-mission' | 'offline'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLimit, setEditLimit] = useState<number>(72);

  const filteredWorkers = workers.filter(w => {
    const matchesSearch = w.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          w.skills.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = filterStatus === 'all' || w.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const startEdit = (worker: WorkerProfile) => {
    setEditingId(worker.id);
    setEditLimit(worker.otLimit);
  };

  const saveEdit = (worker: WorkerProfile) => {
    onUpdateWorker({ ...worker, otLimit: editLimit });
    setEditingId(null);
  };

  return (
    <div className="space-y-6 animate-fade-in h-full flex flex-col">
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <UserCog className="text-blue-600" />
            Workforce Command
          </h2>
          <p className="text-sm text-slate-500">Manage compliance limits, skills, and roster status.</p>
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Search agent..." 
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-500">
            <Filter size={18} />
          </button>
        </div>
      </div>

      {/* Roster Table */}
      <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-y-auto flex-1">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="p-4 font-semibold">Agent Profile</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold">Utilization (Current Month)</th>
                <th className="p-4 font-semibold">Compliance Shield (Max OT)</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredWorkers.map(worker => {
                const utilization = (worker.currentMonthHours / worker.otLimit) * 100;
                let batteryColor = 'text-emerald-500';
                let BatteryIcon = Battery;
                
                if (utilization > 90) {
                   batteryColor = 'text-rose-500';
                   BatteryIcon = BatteryWarning;
                } else if (utilization > 60) {
                   batteryColor = 'text-amber-500';
                   BatteryIcon = BatteryCharging;
                }

                const isEditing = editingId === worker.id;

                return (
                  <tr key={worker.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img src={worker.avatarUrl} alt={worker.name} className="w-10 h-10 rounded-full bg-slate-200 border border-slate-200" />
                        <div>
                          <div className="font-bold text-slate-800">{worker.name}</div>
                          <div className="flex gap-1 mt-1">
                            {worker.skills.map(skill => (
                              <span key={skill} className="px-1.5 py-0.5 bg-slate-100 text-slate-500 text-[10px] rounded border border-slate-200">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                       <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                         ${worker.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 
                           worker.status === 'on-mission' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-600'}
                       `}>
                         {worker.status.replace('-', ' ')}
                       </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                         <BatteryIcon className={`${batteryColor}`} size={20} />
                         <div className="flex-1">
                            <div className="flex justify-between text-xs mb-1">
                               <span className="font-medium text-slate-700">{worker.currentMonthHours} hrs</span>
                               <span className="text-slate-400">{Math.round(utilization)}%</span>
                            </div>
                            <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
                               <div 
                                 className={`h-full rounded-full ${utilization > 90 ? 'bg-rose-500' : utilization > 60 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                                 style={{ width: `${Math.min(utilization, 100)}%` }}
                               />
                            </div>
                         </div>
                      </div>
                    </td>
                    <td className="p-4">
                      {isEditing ? (
                        <div className="flex items-center gap-2">
                           <input 
                             type="number" 
                             className="w-16 p-1 text-sm border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                             value={editLimit}
                             onChange={(e) => setEditLimit(Number(e.target.value))}
                           />
                           <button onClick={() => saveEdit(worker)} className="text-xs bg-blue-600 text-white px-2 py-1 rounded">Save</button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-slate-600">
                           <Shield size={16} className="text-slate-400" />
                           <span className="font-mono font-medium">{worker.otLimit}h</span>
                           {worker.otLimit !== 72 && (
                             <span className="text-[10px] bg-amber-100 text-amber-800 px-1 rounded">MODIFIED</span>
                           )}
                        </div>
                      )}
                    </td>
                    <td className="p-4 text-right">
                       <button 
                         onClick={() => isEditing ? setEditingId(null) : startEdit(worker)}
                         className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                       >
                         {isEditing ? "Cancel" : <MoreVertical size={16} />}
                       </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-slate-200 bg-slate-50 text-xs text-slate-500 flex justify-between items-center">
           <span>Showing {filteredWorkers.length} Agents</span>
           <span>Compliance Rule: MOM Employment Act 2024</span>
        </div>
      </div>
    </div>
  );
};