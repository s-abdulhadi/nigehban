import React from 'react';
import { useApp } from '../context/AppContext';
import { Home, Map, PlusSquare, BarChart2, User, Landmark, Shield } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, t } = useApp();

  const navItems = [
    { id: 'home', icon: Home, label: t('navHome') },
    { id: 'map', icon: Map, label: t('navMap') },
    { id: 'report', icon: PlusSquare, label: t('navReport'), highlight: true },
    { id: 'predictions', icon: BarChart2, label: t('navAlerts') },
    { id: 'profile', icon: User, label: t('navProfile') },
    { id: 'admin', icon: Landmark, label: t('navAdmin') },
  ];

  return (
    <aside className="w-64 border-r border-navy-border bg-[#07111F] hidden lg:flex flex-col justify-between p-4 min-h-[calc(100vh-64px)]">
      <div className="space-y-6">
        <div className="text-[10px] uppercase font-bold text-slate-500 tracking-widest px-3">
          Karachi Civic Grid
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  item.highlight
                    ? isActive
                      ? 'bg-cyan text-navy-dark shadow-cyan-glow'
                      : 'bg-cyan/10 text-cyan border border-cyan/25 hover:bg-cyan/20'
                    : isActive
                      ? 'bg-navy-light text-cyan border-l-2 border-cyan shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-navy-light/50'
                }`}
              >
                <Icon className={`w-4.5 h-4.5 ${isActive && !item.highlight ? 'text-cyan' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Info Card footer */}
      <div className="bg-navy-card border border-navy-border p-3.5 rounded-xl text-center space-y-2">
        <div className="inline-flex bg-cyan/10 p-1.5 rounded-lg text-cyan">
          <Shield className="w-4 h-4" />
        </div>
        <div className="text-xs font-semibold text-neutral">NIGEHBAN Shield</div>
        <div className="text-[10px] text-slate-400">
          Crowdsourced surveillance protecting Karachi neighborhoods.
        </div>
      </div>
    </aside>
  );
};
