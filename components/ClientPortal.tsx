import React, { useState } from 'react';
import { Project, Mission, MissionStatus } from '../types';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Download, ExternalLink, Calendar, CheckCircle, FileCheck, MessageSquare } from 'lucide-react';

interface Props {
  project: Project;
  missions: Mission[];
  onBack: () => void;
}

export const ClientPortal: React.FC<Props> = ({ project, missions, onBack }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  
  const projectMissions = missions.filter(m => m.projectId === project.id);
  const completedCount = projectMissions.filter(m => m.status === MissionStatus.COMPLETED).length;
  const inProgressCount = projectMissions.filter(m => m.status === MissionStatus.IN_PROGRESS || m.status === MissionStatus.ASSIGNED).length;
  
  const budgetUsed = Math.round((project.burnedHours / project.budgetHours) * 100);

  const dailyActivity = [
     { day: 'Mon', hours: 120 },
     { day: 'Tue', hours: 145 },
     { day: 'Wed', hours: 90 },
     { day: 'Thu', hours: 210 },
     { day: 'Fri', hours: 180 },
     { day: 'Sat', hours: 60 },
     { day: 'Sun', hours: 40 },
  ];

  const handleDownload = () => {
    setIsDownloading(true);
    setTimeout(() => {
       setIsDownloading(false);
       alert("Report downloaded successfully (Simulation)");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans">
       {/* Top Bar for "Unauthenticated" feel but secure */}
       <div className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center sticky top-0 z-50 shadow-sm">
          <div className="flex items-center gap-4">
             <div className="w-10 h-10 bg-slate-900 rounded flex items-center justify-center text-white font-bold text-xl shadow-lg">
                {project.clientName.charAt(0)}
             </div>
             <div>
                <h1 className="text-lg font-bold text-slate-800">{project.clientName}</h1>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                   <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-bold animate-pulse">LIVE ACCESS</span>
                   <span className="font-mono">ID: {project.id.toUpperCase()}</span>
                </div>
             </div>
          </div>
          <button onClick={onBack} className="text-sm text-slate-500 hover:text-slate-800 font-medium">
             Close Preview
          </button>
       </div>

       <div className="max-w-6xl mx-auto p-8 space-y-8 animate-fade-in">
          
          {/* Executive Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             {/* Budget Card */}
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-slate-50 rounded-bl-full -mr-4 -mt-4"></div>
                <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-4 relative z-10">Budget Utilization</h3>
                <div className="flex items-end gap-2 mb-2 relative z-10">
                   <span className="text-4xl font-bold text-slate-800">{budgetUsed}%</span>
                   <span className="text-sm text-slate-400 mb-1">used</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden relative z-10">
                   <div 
                     className={`h-full rounded-full ${budgetUsed > 90 ? 'bg-rose-500' : 'bg-slate-900'}`} 
                     style={{ width: `${budgetUsed}%` }} 
                   />
                </div>
                <div className="mt-4 flex justify-between text-xs text-slate-500 relative z-10">
                   <span>{project.burnedHours.toLocaleString()} hrs burned</span>
                   <span>{project.budgetHours.toLocaleString()} hrs total</span>
                </div>
             </div>

             {/* Activity Card */}
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                 <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-4">Real-time Status</h3>
                 <div className="flex items-center justify-center h-32">
                    <ResponsiveContainer width="100%" height="100%">
                       <PieChart>
                          <Pie
                             data={[
                                { name: 'Done', value: completedCount, color: '#10b981' },
                                { name: 'Active', value: inProgressCount, color: '#3b82f6' }
                             ]}
                             innerRadius={40}
                             outerRadius={55}
                             dataKey="value"
                          >
                             <Cell fill="#10b981" />
                             <Cell fill="#3b82f6" />
                          </Pie>
                          <Tooltip />
                       </PieChart>
                    </ResponsiveContainer>
                    <div className="ml-4 space-y-2 text-xs font-medium">
                       <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                          <span>{completedCount} Verified</span>
                       </div>
                       <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                          <span>{inProgressCount} Active</span>
                       </div>
                    </div>
                 </div>
             </div>

             {/* Action Card */}
             <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-lg flex flex-col justify-center items-center text-center text-white">
                 <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mb-3">
                    <FileCheck className="text-emerald-400" />
                 </div>
                 <h3 className="font-bold">Weekly Audit Ready</h3>
                 <p className="text-xs text-slate-400 mt-1 mb-4">156 Missions verified and ready for payroll approval.</p>
                 <button 
                   onClick={handleDownload}
                   disabled={isDownloading}
                   className="w-full px-4 py-3 bg-white text-slate-900 text-xs font-bold rounded-lg hover:bg-slate-100 transition-colors flex items-center justify-center gap-2"
                 >
                    {isDownloading ? (
                      <span className="animate-pulse">Generating PDF...</span>
                    ) : (
                      <>
                        <Download size={14} />
                        Download Certified Report
                      </>
                    )}
                 </button>
             </div>
          </div>

          {/* Activity Chart */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
             <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-6">Velocity (Last 7 Days)</h3>
             <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={dailyActivity}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                      <Tooltip 
                         cursor={{fill: '#f1f5f9'}}
                         contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} 
                      />
                      <Bar dataKey="hours" fill="#0f172a" radius={[4, 4, 0, 0]} barSize={40} />
                   </BarChart>
                </ResponsiveContainer>
             </div>
          </div>

          {/* Proof of Work Ledger */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
             <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                <h3 className="text-slate-800 font-bold">Mission Ledger (Auditable)</h3>
                <div className="flex gap-2">
                   <button className="text-xs font-medium text-slate-500 hover:text-slate-800">Filter by Date</button>
                   <button className="text-xs font-medium text-slate-500 hover:text-slate-800">Filter by Status</button>
                </div>
             </div>
             <div className="max-h-[400px] overflow-y-auto">
                <table className="w-full text-left text-sm">
                   <thead className="bg-slate-50 text-slate-500 text-xs uppercase sticky top-0">
                      <tr>
                         <th className="p-4 font-semibold">ID</th>
                         <th className="p-4 font-semibold">Description</th>
                         <th className="p-4 font-semibold">Status</th>
                         <th className="p-4 font-semibold">Proof of Work</th>
                         <th className="p-4 font-semibold text-right">Date</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                      {projectMissions.map(m => (
                         <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-4 font-mono text-slate-500 text-xs">#{m.id}</td>
                            <td className="p-4 font-medium text-slate-800">
                                {m.description}
                                {(m.zone || m.priority) && <div className="text-[10px] text-slate-400 mt-1">{m.zone} • {m.priority} Priority</div>}
                            </td>
                            <td className="p-4">
                               {m.status === MissionStatus.COMPLETED ? (
                                  <span className="flex items-center gap-1 text-emerald-600 font-bold text-xs">
                                     <CheckCircle size={14} /> Verified
                                  </span>
                               ) : m.status === MissionStatus.ASSIGNED || m.status === MissionStatus.IN_PROGRESS ? (
                                  <span className="text-blue-600 font-bold text-xs bg-blue-50 px-2 py-1 rounded">In Progress</span>
                               ) : (
                                  <span className="text-amber-600 font-bold text-xs bg-amber-50 px-2 py-1 rounded">Pending</span>
                               )}
                            </td>
                            <td className="p-4">
                               {m.workerRemarks ? (
                                 <div className="flex items-center gap-2 text-slate-600 text-xs bg-slate-100 p-2 rounded max-w-[200px]">
                                    <MessageSquare size={12} className="flex-shrink-0 text-slate-400" />
                                    <span className="truncate italic">"{m.workerRemarks}"</span>
                                 </div>
                               ) : (
                                 <span className="text-slate-300 text-xs">-</span>
                               )}
                            </td>
                            <td className="p-4 text-right text-slate-400 text-xs">
                               {new Date(m.timestamp).toLocaleDateString()}
                            </td>
                         </tr>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>
       </div>
    </div>
  );
};