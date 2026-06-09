import React from 'react';
import { useApp } from '../context/AppContext';
import { Wifi, WifiOff, Zap, ZapOff, Languages, ArrowLeft, Shield } from 'lucide-react';

export const Header: React.FC = () => {
  const { 
    language, 
    setLanguage, 
    isOnline, 
    setIsOnline, 
    lowBandwidthMode, 
    setLowBandwidthMode,
    activeTab,
    setActiveTab,
    t 
  } = useApp();

  const handleNavClick = (e: React.MouseEvent, tab: string) => {
    e.preventDefault();
    setActiveTab(tab);
  };

  return (
    <nav className="custom-nav border-b border-card-border/60">
      {/* Header Left Area: Back arrow when in Wizard, Logo otherwise */}
      {activeTab === 'report' ? (
        <button 
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-1.5 text-slate-300 hover:text-cyan py-1.5 px-3 rounded-lg bg-slate-900 border border-slate-700/60 transition-all hover:scale-105 active:scale-95 duration-150 cursor-pointer"
          title="Exit Report Wizard"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-cyan" />
          <span className="text-[11px] font-bold tracking-wide">{language === 'en' ? 'Exit' : 'باہر'}</span>
        </button>
      ) : (
        <div className="logo cursor-pointer font-space" onClick={() => setActiveTab('home')}>
          <span className="logo-dot"></span>
          {t('brandName')}
        </div>
      )}

      {/* Center Nav Links - hidden on mobile */}
      <ul className="nav-links flex items-center gap-1">
        <li>
          <a 
            href="#" 
            onClick={(e) => handleNavClick(e, 'home')}
            className={activeTab === 'home' ? 'active font-bold text-cyan' : 'hover:text-slate-200'}
          >
            {language === 'en' ? 'Home' : 'ہوم'}
          </a>
        </li>
        <li>
          <a 
            href="#" 
            onClick={(e) => handleNavClick(e, 'map')}
            className={activeTab === 'map' ? 'active font-bold text-cyan' : 'hover:text-slate-200'}
          >
            {language === 'en' ? 'Live Map' : 'لائیو نقشہ'}
          </a>
        </li>
        <li>
          <a 
            href="#" 
            onClick={(e) => handleNavClick(e, 'predictions')}
            className={activeTab === 'predictions' ? 'active font-bold text-cyan' : 'hover:text-slate-200'}
          >
            {language === 'en' ? 'Flood Prediction' : 'سیلاب پیشن گوئی'}
          </a>
        </li>
        <li>
          <a 
            href="#" 
            onClick={(e) => handleNavClick(e, 'community')}
            className={activeTab === 'community' ? 'active font-bold text-cyan' : 'hover:text-slate-200'}
          >
            {t('communityLeaderboard')}
          </a>
        </li>
        <li>
          <a 
            href="#" 
            onClick={(e) => handleNavClick(e, 'admin')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all ${
              activeTab === 'admin' 
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/40 shadow-yellow-glow font-bold' 
                : 'border-amber-500/20 hover:bg-slate-800 text-slate-300 hover:text-amber-400'
            }`}
            title="Municipal Authority View"
          >
            <Shield className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-xs font-semibold">{language === 'en' ? 'Authority' : 'بلدیات'}</span>
          </a>
        </li>
      </ul>

      {/* Right controls: Bilingual, Offline-Simulator, Low-Bandwidth, CTA */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Network status */}
        <button
          onClick={() => setIsOnline(!isOnline)}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition hover:scale-[1.03] duration-150 cursor-pointer ${
            isOnline 
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 hover:bg-emerald-500/20' 
              : 'bg-red-500/10 text-red-400 border border-red-500/25 hover:bg-red-500/20'
          }`}
          title="Simulate network connectivity"
        >
          {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5 text-red-400" />}
          <span className="hidden sm:inline text-[10px]">
            {isOnline ? t('connectionOnline') : t('connectionOffline')}
          </span>
        </button>

        {/* Low-BW switch */}
        <button
          onClick={() => setLowBandwidthMode(!lowBandwidthMode)}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition hover:scale-[1.03] duration-150 cursor-pointer ${
            lowBandwidthMode 
              ? 'bg-amber-500/15 text-amber-400 border border-amber-500/25' 
              : 'bg-slate-800 text-slate-400 border border-slate-700 hover:text-slate-300'
          }`}
          title="Toggle low-bandwidth fallback mode"
        >
          {lowBandwidthMode ? <ZapOff className="w-3.5 h-3.5 text-amber-400" /> : <Zap className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline text-[10px]">
            {lowBandwidthMode ? 'Low-BW' : 'Standard'}
          </span>
        </button>

        {/* Language selector */}
        <button
          onClick={() => setLanguage(language === 'en' ? 'ur' : 'en')}
          className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 hover:scale-[1.03] duration-150 rounded-lg text-xs font-semibold transition font-sans cursor-pointer"
        >
          <Languages className="w-3.5 h-3.5 text-cyan" />
          <span className="text-[10px]">{language === 'en' ? 'اردو' : 'English'}</span>
        </button>

        <button className="nav-cta hidden md:block cursor-pointer" onClick={() => setActiveTab('report')}>
          {t('ctaReport')}
        </button>
      </div>
    </nav>
  );
};
