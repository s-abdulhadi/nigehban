import React from 'react';
import { useApp } from '../context/AppContext';
import type { Report } from '../context/AppContext';

interface StatusBadgeProps {
  status: Report['status'];
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  const { t } = useApp();
  
  const statusColors = {
    reported: 'bg-slate-800/80 text-slate-300 border-slate-700/60',
    verified: 'bg-cyan/10 text-cyan border-cyan/25',
    assigned: 'bg-amber-500/10 text-amber-500 border-amber-500/25',
    resolved: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/25'
  };

  return (
    <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase border tracking-wider transition-all duration-300 ${statusColors[status] || ''} ${className}`}>
      {t(`status${status.charAt(0).toUpperCase() + status.slice(1)}`)}
    </span>
  );
};
