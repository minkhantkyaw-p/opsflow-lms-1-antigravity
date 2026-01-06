import React, { useEffect } from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastProps> = ({ toasts, onDismiss }) => {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 pointer-events-none">
      {toasts.map(toast => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
};

const ToastItem: React.FC<{ toast: ToastMessage; onDismiss: (id: string) => void }> = ({ toast, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, 4000);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const bg = 
    toast.type === 'success' ? 'bg-slate-900 border-emerald-500' :
    toast.type === 'error' ? 'bg-white border-rose-500 text-slate-800' :
    'bg-white border-blue-500 text-slate-800';

  const icon = 
    toast.type === 'success' ? <CheckCircle className="text-emerald-400" size={20} /> :
    toast.type === 'error' ? <AlertCircle className="text-rose-500" size={20} /> :
    <Info className="text-blue-500" size={20} />;

  const textColor = toast.type === 'success' ? 'text-white' : 'text-slate-800';

  return (
    <div className={`pointer-events-auto min-w-[300px] max-w-md shadow-2xl rounded-lg p-4 border-l-4 flex items-start gap-3 transform transition-all animate-slide-up ${bg}`}>
      <div className="mt-0.5">{icon}</div>
      <div className={`flex-1 text-sm font-medium ${textColor}`}>
        {toast.message}
      </div>
      <button onClick={() => onDismiss(toast.id)} className={`opacity-50 hover:opacity-100 ${textColor}`}>
        <X size={16} />
      </button>
    </div>
  );
};