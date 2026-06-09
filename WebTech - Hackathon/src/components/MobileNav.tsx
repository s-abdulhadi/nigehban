import React from 'react';
import { useApp } from '../context/AppContext';

export const MobileNav: React.FC = () => {
  const { activeTab, setActiveTab, language } = useApp();

  const navItems = [
    { id: 'home', icon: '🏙️', label: language === 'en' ? 'Home' : 'ہوم' },
    { id: 'map', icon: '🗺️', label: language === 'en' ? 'Map' : 'نقشہ' },
    { id: 'report', icon: '+', label: language === 'en' ? 'Report' : 'رپورٹ', highlight: true },
    { id: 'predictions', icon: '🌊', label: language === 'en' ? 'Flood' : 'سیلاب' },
    { id: 'community', icon: '🏆', label: language === 'en' ? 'Rankings' : 'رینکنگ' },
    { id: 'admin', icon: '🛡️', label: language === 'en' ? 'Authority' : 'بلدیات' },
  ];

  return (
    <div className="bottom-nav border-t border-card-border/60">
      {navItems.map((item) => {
        const isActive = activeTab === item.id;
        const isAuth = item.id === 'admin';
        
        const content = item.highlight ? (
          <div
            onClick={() => setActiveTab(item.id)}
            className={`nav-item flex flex-col items-center justify-center cursor-pointer min-h-[44px] min-w-[44px] ${isActive ? 'active' : ''}`}
          >
            <div className="nav-item-fab shadow-cyan-glow bg-cyan text-navy font-bold">
              {item.icon}
            </div>
            <span className="font-bold text-[9px] mt-0.5">
              {item.label}
            </span>
          </div>
        ) : (
          <div
            onClick={() => setActiveTab(item.id)}
            className={`nav-item cursor-pointer hover:text-cyan transition min-h-[44px] min-w-[44px] ${isActive ? 'active text-cyan' : ''}`}
          >
            <div className="nav-item-icon">
              {item.icon}
            </div>
            <span className="font-bold text-[9px] mt-0.5">
              {item.label}
            </span>
          </div>
        );

        return (
          <React.Fragment key={item.id}>
            {isAuth && <div className="h-8 w-px bg-slate-800 self-center mx-1" />}
            {content}
          </React.Fragment>
        );
      })}
    </div>
  );
};
