import React from 'react';
import { Project } from '../types';
import { Share2, Edit3, TrendingUp, AlertCircle, CheckCircle, Lock } from 'lucide-react';

interface Props {
  projects: Project[];
  onOpenPortal: (projectId: string) => void;
}

export const ProjectManager: React.FC<Props> = ({ projects, onOpenPortal }) => {
  
  const copyLink = (id: string) => {
    // Simulate copying a secure tokenized URL
    const token = Math.random().toString(36).substr(2);
    const url = `https://opsflow.app/portal/v2/${id}?token=${token}`;
    navigator.clipboard.writeText(url);
    alert(`Secure Client Link copied to clipboard:\n${url}`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Project Command</h2>
           <p className="text-slate-500">Manage budgets, contracts, and client transparency access.</p>
        </div>
        <button className="bg-slate-900 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-lg hover:bg-slate-800 transition-transform active:scale-95">
           + New Contract
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {projects.map(project => {
          const burnPercent = Math.round((project.burnedHours / project.budgetHours) * 100);
          const isCritical = burnPercent > 90;

          return (
            <div key={project.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col md:flex-row">
               {/* Left: Status Stripe */}
               <div className={`w-full md:w-2 ${isCritical ? 'bg-rose-500' : 'bg-emerald-500'}`}></div>
               
               {/* Main Content */}
               <div className="p-6 flex-1">
                 <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                       <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center text-xl font-bold text-slate-700">
                          {project.clientName.charAt(0)}
                       </div>
                       <div>
                          <h3 className="text-lg font-bold text-slate-800">{project.clientName}</h3>
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                             <span>ID: {project.id.toUpperCase()}</span>
                             <span className="text-slate-300">•</span>
                             <span className="flex items-center gap-1">
                                {isCritical ? <AlertCircle size={12} className="text-rose-500"/> : <CheckCircle size={12} className="text-emerald-500"/>}
                                {isCritical ? 'Budget Critical' : 'Healthy'}
                             </span>
                          </div>
                       </div>
                    </div>
                    <div className="flex gap-2">
                       <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors">
                          <Edit3 size={18} />
                       </button>
                    </div>
                 </div>

                 {/* Budget Meter */}
                 <div className="space-y-2 mb-6">
                    <div className="flex justify-between text-sm font-medium">
                       <span className="text-slate-600">Budget Utilization</span>
                       <span className={isCritical ? 'text-rose-600' : 'text-slate-800'}>{burnPercent}%</span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                       <div 
                         className={`h-full rounded-full transition-all duration-1000 ${isCritical ? 'bg-rose-500' : 'bg-slate-900'}`} 
                         style={{ width: `${burnPercent}%` }} 
                       />
                    </div>
                    <div className="flex justify-between text-xs text-slate-400">
                       <span>{project.burnedHours.toLocaleString()} hrs used</span>
                       <span>{project.budgetHours.toLocaleString()} hrs cap</span>
                    </div>
                 </div>

                 {/* Actions */}
                 <div className="flex flex-col sm:flex-row gap-3 border-t border-slate-100 pt-4">
                    <button 
                      onClick={() => onOpenPortal(project.id)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                       <Lock size={16} className="text-slate-400" />
                       Simulate Client View
                    </button>
                    <button 
                      onClick={() => copyLink(project.id)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 border border-blue-100 rounded-lg text-sm font-bold text-blue-700 hover:bg-blue-100 transition-colors"
                    >
                       <Share2 size={16} />
                       Copy Magic Link
                    </button>
                 </div>
               </div>

               {/* Right: Stats (Desktop) */}
               <div className="hidden md:flex flex-col justify-center gap-4 p-6 bg-slate-50 border-l border-slate-200 min-w-[200px]">
                  <div>
                     <p className="text-xs text-slate-400 uppercase tracking-wider font-bold">Projected Overrun</p>
                     <p className="text-lg font-bold text-slate-700 flex items-center gap-1">
                        <TrendingUp size={16} className="text-slate-400" />
                        {isCritical ? '+120 hrs' : '0 hrs'}
                     </p>
                  </div>
                   <div>
                     <p className="text-xs text-slate-400 uppercase tracking-wider font-bold">Next Audit</p>
                     <p className="text-sm font-medium text-slate-600">Oct 24, 2023</p>
                  </div>
               </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};