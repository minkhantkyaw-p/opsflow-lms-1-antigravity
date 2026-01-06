import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Activity, Users, AlertTriangle, TrendingUp, DollarSign, Clock, CheckCircle2, ArrowRight } from 'lucide-react';
import { WorkerProfile, Project, Mission, MissionStatus } from '../types';

interface DashboardProps {
  workers: WorkerProfile[];
  projects: Project[];
  missions: Mission[];
}

export const Dashboard: React.FC<DashboardProps> = ({ workers, projects, missions }) => {
  // Calculate Compliance Data
  const safeWorkers = workers.filter(w => (w.currentMonthHours / w.otLimit) < 0.9).length;
  const riskWorkers = workers.filter(w => (w.currentMonthHours / w.otLimit) >= 0.9 && (w.currentMonthHours / w.otLimit) < 1).length;
  const lockedWorkers = workers.filter(w => w.currentMonthHours >= w.otLimit).length;

  const complianceData = [
    { name: 'Safe', value: safeWorkers, color: '#10b981' }, // Emerald 500
    { name: 'Risk', value: riskWorkers, color: '#f59e0b' }, // Amber 500
    { name: 'Locked', value: lockedWorkers, color: '#ef4444' }, // Rose 500
  ];

  // Calculate Budget Burn
  const totalBudget = projects.reduce((acc, p) => acc + p.budgetHours, 0);
  const totalBurned = projects.reduce((acc, p) => acc + p.burnedHours, 0);
  const burnPercentage = Math.round((totalBurned / totalBudget) * 100);

  // Derive Activity Feed
  const recentActivity = [...missions]
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 5);

  const activeMissionCount = missions.filter(m => m.status === MissionStatus.IN_PROGRESS || m.status === MissionStatus.ASSIGNED).length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard 
          title="Active Missions" 
          value={activeMissionCount.toString()}
          subValue="Real-time Operations"
          icon={<Activity className="text-blue-600" />} 
          bg="bg-blue-50"
        />
        <StatsCard 
          title="Total Workforce" 
          value={workers.length.toString()}
          subValue={`${workers.filter(w => w.status === 'active').length} currently active`}
          icon={<Users className="text-emerald-600" />} 
          bg="bg-emerald-50"
        />
        <StatsCard 
          title="Compliance Risk" 
          value={riskWorkers.toString()}
          subValue={`${lockedWorkers} Locked (Over Limit)`}
          icon={<AlertTriangle className="text-amber-600" />} 
          bg="bg-amber-50"
        />
        <StatsCard 
          title="Budget Burn" 
          value={`${burnPercentage}%`}
          subValue={`${totalBurned.toLocaleString()} / ${totalBudget.toLocaleString()} Hours`}
          icon={<TrendingUp className="text-rose-600" />} 
          bg="bg-rose-50"
        />
      </div>

      {/* Main Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Compliance Watchtower */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm lg:col-span-1">
           <h3 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
             <Clock size={18} className="text-slate-400" />
             Compliance Watchtower
           </h3>
           <p className="text-xs text-slate-500 mb-6">MOM Regulation Adherence (OT Limits)</p>
           
           <div className="h-48 relative">
              <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                    <Pie
                       data={complianceData}
                       innerRadius={60}
                       outerRadius={80}
                       paddingAngle={5}
                       dataKey="value"
                    >
                       {complianceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                       ))}
                    </Pie>
                    <Tooltip />
                 </PieChart>
              </ResponsiveContainer>
              {/* Center Text */}
              <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                 <span className="text-3xl font-bold text-slate-800">{Math.round((safeWorkers / workers.length) * 100)}%</span>
                 <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Compliant</span>
              </div>
           </div>
           
           <div className="mt-4 space-y-2">
              <div className="flex justify-between text-xs text-slate-600">
                 <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500"></div>Safe</div>
                 <span className="font-bold">{safeWorkers}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-600">
                 <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-amber-500"></div>At Risk</div>
                 <span className="font-bold">{riskWorkers}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-600">
                 <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-rose-500"></div>Locked</div>
                 <span className="font-bold">{lockedWorkers}</span>
              </div>
           </div>
        </div>

        {/* Financial & Activity Feed */}
        <div className="lg:col-span-2 flex flex-col gap-6">
           
           {/* Financial Health */}
           <div className="bg-slate-900 rounded-xl p-6 text-white shadow-lg relative overflow-hidden">
              <div className="relative z-10 flex justify-between items-start">
                 <div>
                    <h3 className="font-bold text-lg flex items-center gap-2 mb-1">
                       <DollarSign className="text-emerald-400" />
                       Projected Revenue
                    </h3>
                    <p className="text-slate-400 text-sm">Based on active contracts</p>
                 </div>
                 <div className="text-right">
                    <h2 className="text-3xl font-bold">$142,500</h2>
                    <p className="text-emerald-400 text-sm font-bold">+12% vs last month</p>
                 </div>
              </div>
              
              <div className="mt-8">
                 <div className="flex justify-between text-xs text-slate-400 mb-2">
                    <span>Contract Fulfillment</span>
                    <span>{burnPercentage}%</span>
                 </div>
                 <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-blue-500 to-emerald-400 w-[64%]"></div>
                 </div>
              </div>

              {/* Decorative BG */}
              <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-blue-600 rounded-full blur-3xl opacity-20"></div>
           </div>

           {/* Live Feed */}
           <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex-1 overflow-hidden flex flex-col">
              <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                 <h3 className="font-bold text-slate-700 text-sm">Live Operations Feed</h3>
                 <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-1 rounded-full animate-pulse">LIVE</span>
              </div>
              <div className="overflow-y-auto p-2">
                 {recentActivity.map(mission => (
                    <div key={mission.id} className="flex items-start gap-3 p-3 hover:bg-slate-50 rounded-lg transition-colors border-b border-slate-50 last:border-0">
                       <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${
                          mission.status === 'COMPLETED' ? 'bg-emerald-500' :
                          mission.status === 'PENDING' ? 'bg-amber-500' : 'bg-blue-500'
                       }`} />
                       <div className="flex-1">
                          <div className="flex justify-between items-start">
                             <p className="text-sm font-bold text-slate-800">{mission.description}</p>
                             <span className="text-[10px] text-slate-400 whitespace-nowrap">{new Date(mission.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                             {mission.status === 'PENDING' ? 'New order received via Ingestion' : 
                              mission.status === 'COMPLETED' ? `Completed by ${workers.find(w => w.id === mission.workerId)?.name || 'Agent'}` :
                              `Assigned to ${workers.find(w => w.id === mission.workerId)?.name || 'Agent'}`}
                          </p>
                       </div>
                    </div>
                 ))}
                 {recentActivity.length === 0 && (
                    <div className="p-8 text-center text-slate-400 text-sm">System Quiet. No recent activity.</div>
                 )}
              </div>
              <div className="p-3 border-t border-slate-100 bg-slate-50 text-center">
                 <button className="text-xs font-bold text-blue-600 flex items-center justify-center gap-1 hover:underline">
                    View Full Audit Log <ArrowRight size={12} />
                 </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

// Internal Component for Stats Card
const StatsCard = ({ title, value, subValue, icon, bg }: any) => (
  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-start justify-between">
    <div>
      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
      <p className="text-xs text-slate-400 mt-1">{subValue}</p>
    </div>
    <div className={`p-3 rounded-lg ${bg}`}>
      {icon}
    </div>
  </div>
);
