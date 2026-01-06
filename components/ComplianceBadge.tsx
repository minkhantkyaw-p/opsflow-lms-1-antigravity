import React from 'react';
import { AlertTriangle, CheckCircle, AlertOctagon } from 'lucide-react';

interface Props {
  current: number;
  limit: number;
  mini?: boolean;
}

export const ComplianceBadge: React.FC<Props> = ({ current, limit, mini = false }) => {
  const percentage = (current / limit) * 100;
  
  let colorClass = 'bg-emerald-100 text-emerald-700 border-emerald-200';
  let Icon = CheckCircle;
  let text = 'Safe';

  if (percentage >= 100) {
    colorClass = 'bg-rose-100 text-rose-700 border-rose-200';
    Icon = AlertOctagon;
    text = 'LOCKED';
  } else if (percentage >= 90) {
    colorClass = 'bg-amber-100 text-amber-700 border-amber-200';
    Icon = AlertTriangle;
    text = 'Critical';
  }

  if (mini) {
    return (
      <div className={`flex items-center justify-center w-8 h-8 rounded-full border ${colorClass}`} title={`${current}/${limit} Hours`}>
        <Icon size={14} />
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${colorClass}`}>
      <Icon size={14} />
      <span>{text} ({current}h)</span>
    </div>
  );
};