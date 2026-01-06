import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileSpreadsheet, Zap, AlertTriangle, CheckCircle, ArrowRight, Layers } from 'lucide-react';
import { WorkerProfile, Project, MissionStatus, Mission } from '../types';

interface Props {
  workers: WorkerProfile[];
  projects: Project[];
  onCommitBatch: (newMissions: Mission[], updatedWorkers: WorkerProfile[]) => void;
}

interface ManifestRow {
  ProjectCode: string; // matches Project ID
  Task: string;
  Qty: number; // How many people needed
  Hours: number;
  Zone?: string;
  Priority?: string;
}

export const ManifestIngestor: React.FC<Props> = ({ workers, projects, onCommitBatch }) => {
  const [fileData, setFileData] = useState<ManifestRow[]>([]);
  const [previewMissions, setPreviewMissions] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json<ManifestRow>(ws);
      setFileData(data);
      generatePreview(data);
    };
    reader.readAsBinaryString(file);
  };

  const generatePreview = (rows: ManifestRow[]) => {
    setIsProcessing(true);
    // Simulate "AI" processing delay
    setTimeout(() => {
      let tempWorkers = JSON.parse(JSON.stringify(workers)) as WorkerProfile[];
      let generated: any[] = [];

      rows.forEach((row, idx) => {
        const targetProject = projects.find(p => p.id === row.ProjectCode || p.clientName.includes(row.ProjectCode)) || projects[0];
        
        for (let i = 0; i < row.Qty; i++) {
          // SMART ASSIGNMENT LOGIC: Find best worker
          // Criteria: 1. Status Active/Offline (Not on mission) 2. Lowest Compliance Risk
          
          // Sort available workers by hours (Ascending)
          const candidates = tempWorkers
            .filter(w => w.status !== 'on-mission')
            .sort((a, b) => a.currentMonthHours - b.currentMonthHours);

          const candidate = candidates[0];

          if (candidate && (candidate.currentMonthHours + row.Hours <= candidate.otLimit)) {
             // Assign
             generated.push({
               id: `auto-${idx}-${i}`,
               workerId: candidate.id,
               workerName: candidate.name,
               projectId: targetProject.id,
               projectName: targetProject.clientName,
               description: row.Task,
               durationHours: row.Hours,
               status: 'MATCHED',
               zone: row.Zone || 'General',
               priority: row.Priority || 'Normal'
             });
             
             // Update temp worker state for next iteration
             candidate.currentMonthHours += row.Hours;
             candidate.status = 'on-mission';
          } else {
             // Failed to match -> Create PENDING Mission (Backlog)
             generated.push({
               id: `pending-${idx}-${i}`,
               projectId: targetProject.id,
               projectName: targetProject.clientName,
               description: row.Task,
               durationHours: row.Hours,
               status: 'PENDING',
               zone: row.Zone || 'General',
               priority: row.Priority || 'Normal'
             });
          }
        }
      });

      setPreviewMissions(generated);
      setIsProcessing(false);
    }, 800);
  };

  const handleCommit = () => {
    // Both MATCHED and PENDING are saved
    const newMissions: Mission[] = previewMissions.map(m => ({
      id: Math.random().toString(36).substr(2, 9),
      workerId: m.workerId || undefined,
      projectId: m.projectId,
      status: m.status === 'MATCHED' ? MissionStatus.ASSIGNED : MissionStatus.PENDING,
      durationHours: m.durationHours,
      description: m.description,
      zone: m.zone,
      priority: m.priority,
      // Only Snapshot for assigned
      complianceSnapshot: m.workerId ? { hoursAtAssignment: 0, limit: 72 } : undefined, 
      timestamp: Date.now()
    }));

    // Calculate updated workers map for the matched ones
    const workersToUpdate = [...workers];
    previewMissions.filter(m => m.status === 'MATCHED').forEach(m => {
       const w = workersToUpdate.find(x => x.id === m.workerId);
       if (w) {
         w.status = 'on-mission';
       }
    });

    onCommitBatch(newMissions, workersToUpdate);
  };

  const matchedCount = previewMissions.filter(m => m.status === 'MATCHED').length;
  const pendingCount = previewMissions.filter(m => m.status === 'PENDING').length;

  return (
    <div className="h-full flex flex-col gap-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
         <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
               <Zap className="text-amber-500" fill="currentColor" />
               Mission Ingestion Engine
            </h2>
            <p className="text-sm text-slate-500">Upload Excel Manifest (.xlsx) to auto-allocate resources.</p>
         </div>
         <button 
           onClick={() => {
              // Create a dummy file for the user to try
              const data = [
                { ProjectCode: 'p1', Task: 'Unloading Container 404', Qty: 5, Hours: 4, Zone: 'Dock A', Priority: 'High' },
                { ProjectCode: 'p3', Task: 'Prime Sorting Loop', Qty: 3, Hours: 8, Zone: 'Mezzanine', Priority: 'Normal' },
                { ProjectCode: 'p2', Task: 'Express Van Loading', Qty: 2, Hours: 4, Zone: 'Dispatch', Priority: 'Low' }
              ];
              const ws = XLSX.utils.json_to_sheet(data);
              const wb = XLSX.utils.book_new();
              XLSX.utils.book_append_sheet(wb, ws, "Manifest");
              XLSX.writeFile(wb, "OpsFlow_Manifest_Template_v2.xlsx");
           }}
           className="text-xs font-medium text-blue-600 hover:underline"
         >
            Download v2 Template
         </button>
      </div>

      {/* Upload Zone */}
      {fileData.length === 0 && (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 flex flex-col items-center justify-center cursor-pointer hover:bg-blue-50 hover:border-blue-300 transition-colors group"
        >
           <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".xlsx,.csv" />
           <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
             <Upload className="text-slate-400 group-hover:text-blue-500" size={32} />
           </div>
           <h3 className="text-lg font-bold text-slate-700">Drop Client Manifest Here</h3>
           <p className="text-slate-400">Supports columns: Task, Qty, Hours, Zone, Priority</p>
        </div>
      )}

      {/* Preview Zone */}
      {fileData.length > 0 && (
        <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
           <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-4">
                 <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                    <FileSpreadsheet size={16} />
                    <span>Parsed {fileData.length} Rows</span>
                 </div>
                 <ArrowRight size={16} className="text-slate-300" />
                 <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                    <Zap size={16} className={isProcessing ? "text-amber-500 animate-pulse" : "text-slate-400"} />
                    <span>Generated {previewMissions.length} Missions</span>
                 </div>
              </div>
              
              <div className="flex gap-2">
                 <button onClick={() => {setFileData([]); setPreviewMissions([])}} className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-700">Reset</button>
                 <button 
                   onClick={handleCommit}
                   disabled={isProcessing}
                   className="bg-slate-900 text-white px-6 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-slate-800 disabled:opacity-50"
                 >
                    <CheckCircle size={16} />
                    Commit All
                 </button>
              </div>
           </div>

           <div className="flex-1 overflow-auto p-4">
             {isProcessing ? (
               <div className="h-full flex items-center justify-center flex-col text-slate-400 animate-pulse">
                  <Zap size={48} className="mb-4 text-amber-400" />
                  <p>AI Engine Matching Workers...</p>
               </div>
             ) : (
               <table className="w-full text-left text-sm">
                 <thead className="bg-slate-50 text-slate-500 text-xs uppercase sticky top-0">
                    <tr>
                       <th className="p-3 rounded-l-lg">Status</th>
                       <th className="p-3">Task</th>
                       <th className="p-3">Details</th>
                       <th className="p-3">Assigned Agent</th>
                       <th className="p-3 rounded-r-lg text-right">Dur</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100">
                    {previewMissions.map((m) => (
                       <tr key={m.id} className={m.status === 'MATCHED' ? 'bg-white' : 'bg-slate-50'}>
                          <td className="p-3">
                             {m.status === 'MATCHED' ? (
                               <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-100 text-emerald-700 text-xs font-bold">
                                  <CheckCircle size={12} /> Ready
                               </span>
                             ) : (
                               <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-100 text-amber-700 text-xs font-bold">
                                  <Layers size={12} /> Backlog
                               </span>
                             )}
                          </td>
                          <td className="p-3 font-medium text-slate-800">{m.description}</td>
                          <td className="p-3 text-xs text-slate-500">
                            <div>{m.projectName}</div>
                            <div>{m.zone} • {m.priority}</div>
                          </td>
                          <td className="p-3">
                             {m.status === 'MATCHED' ? (
                                <div className="flex items-center gap-2">
                                   <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600">
                                      {m.workerName.charAt(0)}
                                   </div>
                                   <span className="text-slate-700">{m.workerName}</span>
                                </div>
                             ) : (
                                <span className="text-slate-400 italic">Unassigned (To Mission Board)</span>
                             )}
                          </td>
                          <td className="p-3 text-right font-mono text-slate-600">{m.durationHours}h</td>
                       </tr>
                    ))}
                 </tbody>
               </table>
             )}
           </div>
           
           <div className="p-3 bg-slate-50 border-t border-slate-200 text-xs flex gap-4 font-medium text-slate-600">
              <span>Summary:</span>
              <span className="text-emerald-600">{matchedCount} Auto-Assigned</span>
              <span className="text-amber-600">{pendingCount} sent to Backlog Queue</span>
           </div>
        </div>
      )}
    </div>
  );
};