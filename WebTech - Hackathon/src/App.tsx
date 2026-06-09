import React, { useState, useEffect } from 'react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import type { Report, IssueType } from './context/AppContext';
import { Header } from './components/Header';
import { MobileNav } from './components/MobileNav';
import { OfflineBanner } from './components/OfflineBanner';
import { HomeScreen } from './components/HomeScreen';
import { ReportWizard } from './components/ReportWizard';
import { ReportDetails } from './components/ReportDetails';
import { FloodPrediction } from './components/FloodPrediction';
import { AuthorityDashboard } from './components/AuthorityDashboard';
import { IssueMap } from './components/IssueMap';
import { CommunityLeaderboard } from './components/CommunityLeaderboard';
import { EmergencySOS } from './components/EmergencySOS';

function AppContent() {
  const { activeTab, setActiveTab, language, reports, toasts, removeToast, isOnline, t } = useApp();
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [mapFilter, setMapFilter] = useState<IssueType | 'all'>('all');
  const [mapSearchQuery, setMapSearchQuery] = useState<string>('');

  const handleSelectReport = (report: Report) => {
    setSelectedReport(report);
  };

  const handleBackToTab = () => {
    setSelectedReport(null);
    window.scrollTo(0, 0);
  };

  // When a trending card is clicked, navigate to Live Map with pre-applied location filter
  const handleSelectAreaCard = (areaName: string) => {
    setSelectedReport(null);
    setMapFilter('all');
    setMapSearchQuery(areaName);
    setActiveTab('map');
  };

  // Scroll to top instantly whenever the active tab changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab]);

  // Track banner visibility state to adjust main content spacing
  const [prevOnline, setPrevOnline] = useState(isOnline);
  const [isBannerVisible, setIsBannerVisible] = useState(!isOnline);
  const queuedCount = reports.filter(r => r.isOfflineQueued).length;

  useEffect(() => {
    if (!isOnline) {
      setIsBannerVisible(true);
    } else {
      if (prevOnline === false && queuedCount > 0) {
        setIsBannerVisible(true);
        const timer = setTimeout(() => {
          setIsBannerVisible(false);
        }, 5000); // 2s sync + 3s success display
        return () => clearTimeout(timer);
      } else {
        setIsBannerVisible(false);
      }
    }
    setPrevOnline(isOnline);
  }, [isOnline, reports, queuedCount, prevOnline]);

  return (
    <div
      className="flex flex-col min-h-screen bg-navy text-slate-100 transition-all duration-300"
      dir={language === 'ur' ? 'rtl' : 'ltr'}
    >
      {/* Universal Horizontal Nav */}
      <Header />

      {/* Connection simulator sync messages */}
      <OfflineBanner />

      {/* Global Toast Stack Container */}
      <style>{`
        @keyframes toast-slide-in {
          from { opacity: 0; transform: translateX(110%); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes toast-shrink {
          from { width: 100%; }
          to   { width: 0%; }
        }
        .toast-enter { animation: toast-slide-in 0.32s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .toast-bar   { animation: toast-shrink 5s linear forwards; }
      `}</style>
      <div
        className={`fixed top-20 z-[120] flex flex-col gap-2.5 w-[340px] max-w-[calc(100vw-2rem)] pointer-events-none ${
          language === 'ur' ? 'left-4' : 'right-4'
        }`}
      >
        {toasts.map((toast) => {
          type ToastCfg = { icon: React.ReactNode; bar: string; card: string; iconWrap: string; label: string };
          const cfg: Record<string, ToastCfg> = {
            info:    { icon: <Info    className="w-4 h-4 shrink-0" />, bar: 'bg-cyan',         card: 'border-cyan/30    bg-[#071828]', iconWrap: 'bg-cyan/10    text-cyan',    label: 'Info' },
            success: { icon: <CheckCircle2 className="w-4 h-4 shrink-0" />, bar: 'bg-emerald-400', card: 'border-emerald-500/30 bg-[#071828]', iconWrap: 'bg-emerald-500/10 text-emerald-400', label: 'Done' },
            warn:    { icon: <AlertTriangle className="w-4 h-4 shrink-0" />, bar: 'bg-amber-400',  card: 'border-amber-500/30  bg-[#071828]', iconWrap: 'bg-amber-500/10  text-amber-400',  label: 'Alert' },
            error:   { icon: <XCircle  className="w-4 h-4 shrink-0" />, bar: 'bg-red-400',     card: 'border-red-500/30    bg-[#071828]', iconWrap: 'bg-red-500/10    text-red-400',   label: 'Error' },
          };
          const c = cfg[toast.type] || cfg.info;
          return (
            <div
              key={toast.id}
              className={`toast-enter pointer-events-auto rounded-xl border shadow-2xl overflow-hidden ${c.card}`}
            >
              <div className="flex items-start gap-3 px-4 py-3.5">
                <div className={`mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${c.iconWrap}`}>
                  {c.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-0.5">{c.label}</div>
                  <p className="text-xs font-semibold text-slate-200 leading-snug font-sans">{toast.message}</p>
                </div>
                <button
                  onClick={() => removeToast(toast.id)}
                  className="mt-0.5 shrink-0 w-6 h-6 rounded-md flex items-center justify-center text-slate-500 hover:text-slate-200 hover:bg-slate-700/60 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="h-[3px] w-full bg-slate-800">
                <div className={`h-full toast-bar ${c.bar} opacity-70`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Container */}
      <main
        className="page-main flex-1 w-full max-w-6xl mx-auto self-center px-4 transition-all duration-300"
        style={{
          paddingTop: isBannerVisible
            ? 'calc(var(--nav-h) + 48px + 1rem)'
            : 'calc(var(--nav-h) + 1rem)',
        }}
      >
        {selectedReport ? (
          <ReportDetails report={selectedReport} onBack={handleBackToTab} />
        ) : (
          <>
            {activeTab === 'home' && (
              <HomeScreen onSelectAreaCard={handleSelectAreaCard} />
            )}

            {activeTab === 'map' && (
              <div className="fade-up space-y-6 text-left pt-6">
                <div>
                  <div className="section-tag">{language === 'en' ? 'Interactive Heatmap' : 'انٹرایکٹو ہیٹ میپ'}</div>
                  <h2 className="section-h2 text-neutral">{language === 'en' ? 'Live Issue Map' : 'لائیو ایشو نقشہ'}</h2>
                  <p className="section-desc">
                    {language === 'en' ? 'Zoom, filter, and explore reported issues across Karachi in real-time.' : 'کراچی بھر میں رپورٹ کردہ مسائل کا نقشہ۔ ہاور کریں یا کیٹیگری تبدیل کریں۔'}
                  </p>
                </div>
                
                <div className="map-wrapper shadow-cyan-glow">
                  {/* Dynamic Location Search Input */}
                  <div className="px-4 pt-4 flex flex-col sm:flex-row gap-3 items-center justify-between border-b border-card-border/30 pb-3">
                    <input
                      type="text"
                      value={mapSearchQuery}
                      onChange={(e) => setMapSearchQuery(e.target.value)}
                      placeholder={language === 'en' ? 'Search by neighborhood (e.g. Gulshan, DHA)...' : 'علاقے کے لحاظ سے تلاش کریں...'}
                      className="bg-navy2 border border-card-border rounded-xl px-4 py-2 text-xs text-slate-200 outline-none focus:border-cyan w-full sm:max-w-xs font-sans"
                    />
                    {mapSearchQuery && (
                      <button
                        onClick={() => setMapSearchQuery('')}
                        className="text-xs text-cyan hover:text-cyan/80 font-bold transition flex items-center gap-1 select-none py-1.5 px-3 bg-cyan/10 border border-cyan/20 rounded-lg cursor-pointer"
                      >
                        ✕ {language === 'en' ? 'Clear Filter' : 'فلٹر ختم کریں'}
                      </button>
                    )}
                  </div>

                  <div className="map-filters">
                    {(['all', 'water', 'flood', 'sewer', 'light', 'road', 'garbage'] as const).map((f) => (
                      <button
                        key={f}
                        onClick={() => setMapFilter(f)}
                        className={`filter-btn ${mapFilter === f ? 'active' : ''}`}
                      >
                        {f === 'all' && (language === 'en' ? 'All' : 'سب')}
                        {f === 'water' && '💧 Water'}
                        {f === 'flood' && '🌊 Flood'}
                        {f === 'sewer' && '🚧 Sewer'}
                        {f === 'light' && '💡 Light'}
                        {f === 'road' && '🛣️ Road'}
                        {f === 'garbage' && '🗑️ Garbage'}
                      </button>
                    ))}
                  </div>

                  <IssueMap filterType={mapFilter} searchQuery={mapSearchQuery} onSelectReport={handleSelectReport} />

                  <div className="map-legend">
                    <div className="legend-item">
                      <div className="legend-dot" style={{ background: '#EF4444' }}></div>
                      <span>{language === 'en' ? '🚨 SOS / Emergency' : 'ہنگامی الرٹ (SOS)'}</span>
                    </div>
                    <div className="legend-item">
                      <div className="legend-dot" style={{ background: '#94A3B8' }}></div>
                      <span>{t('statusReported')}</span>
                    </div>
                    <div className="legend-item">
                      <div className="legend-dot" style={{ background: '#00D4FF' }}></div>
                      <span>{t('statusVerified')}</span>
                    </div>
                    <div className="legend-item">
                      <div className="legend-dot" style={{ background: '#F59E0B' }}></div>
                      <span>{t('statusAssigned')}</span>
                    </div>
                    <div className="legend-item">
                      <div className="legend-dot" style={{ background: '#10B981' }}></div>
                      <span>{t('statusResolved')}</span>
                    </div>
                    <div className="hidden sm:block" style={{ marginLeft: 'auto', marginRight: 'auto', fontSize: '0.72rem', color: 'var(--text3)' }}>
                      {language === 'en' ? 'Hover spots for labels · Click hotspot to view details' : 'تفصیلات کے لیے ہاور کریں · جائزہ کے لیے کلک کریں'}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'report' && (
              <ReportWizard />
            )}

            {activeTab === 'predictions' && (
              <FloodPrediction />
            )}

            {activeTab === 'community' && (
              <CommunityLeaderboard />
            )}

            {activeTab === 'admin' && (
              <AuthorityDashboard />
            )}
          </>
        )}
      </main>

      {/* Floating Emergency SOS Escalate panel */}
      <EmergencySOS />

      {/* Mobile Sticky Nav */}
      <MobileNav />
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
