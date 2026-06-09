import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { HeroCanvas } from './HeroCanvas';

interface HomeScreenProps {
  onSelectAreaCard?: (areaName: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onSelectAreaCard }) => {
  const { setActiveTab, language, t, reports } = useApp();

  // Compute stats dynamically from the actual reports array
  const totalReports = reports.length;
  const resolvedReports = reports.filter(r => r.status === 'resolved').length;
  const activeAlerts = reports.filter(r => r.isEscalated && r.status !== 'resolved').length;
  const verifiedPercent = totalReports > 0 
    ? Math.round(reports.filter(r => ['verified', 'assigned', 'resolved'].includes(r.status)).length / totalReports * 100) 
    : 0;

  // Animated counters state
  const [stats, setStats] = useState({
    submitted: 0,
    resolved: 0,
    alerts: 0,
    verified: 0
  });

  useEffect(() => {
    const duration = 1200;
    const steps = 40;
    const stepTime = duration / steps;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      setStats({
        submitted: Math.floor((totalReports / steps) * currentStep),
        resolved: Math.floor((resolvedReports / steps) * currentStep),
        alerts: Math.floor((activeAlerts / steps) * currentStep),
        verified: Math.min(verifiedPercent, Math.floor((verifiedPercent / steps) * currentStep))
      });

      if (currentStep >= steps) {
        setStats({
          submitted: totalReports,
          resolved: resolvedReports,
          alerts: activeAlerts,
          verified: verifiedPercent
        });
        clearInterval(timer);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [totalReports, resolvedReports, activeAlerts, verifiedPercent]);

  // High-risk zone cards metadata
  const areas = [
    { 
      name: 'Gulshan-e-Iqbal', 
      urName: 'گلشنِ اقبال',
      type: 'Water Shortage Risk', 
      urType: 'پانی کی قلت کا خطرہ'
    },
    { 
      name: 'DHA', 
      urName: 'ڈی ایچ اے',
      type: 'Sewer & Road Risk', 
      urType: 'سیوریج و سڑک کا خطرہ'
    },
    { 
      name: 'Korangi', 
      urName: 'کورنگی',
      type: 'Sewer Overflow Risk', 
      urType: 'سیوریج کے بہاؤ کا خطرہ'
    },
    { 
      name: 'Lyari', 
      urName: 'لیاری',
      type: 'Flash Flood Risk', 
      urType: 'طوفانی سیلاب کا خطرہ'
    },
    { 
      name: 'North Nazimabad', 
      urName: 'نارتھ ناظم آباد',
      type: 'Water Shortage Risk', 
      urType: 'پانی کی قلت کا خطرہ'
    },
    { 
      name: 'Malir', 
      urName: 'ملیر',
      type: 'Flood Vulnerability', 
      urType: 'سیلاب کی حساسیت'
    }
  ];

  return (
    <div className="fade-up -mx-4 md:-mx-6 lg:-mx-8 -mt-6 md:-mt-6 lg:-mt-8">
      {/* HERO SECTION */}
      <div className="hero">
        <div className="hero-map">
          <HeroCanvas />
        </div>
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <div className="hero-badge">
            <span className="live-dot animate-ping"></span>
            {language === 'en' 
              ? `${stats.alerts} Active Emergency Alerts` 
              : `${stats.alerts} فعال ہنگامی الرٹس`}
          </div>
          <h1 className="hero-h1 text-neutral tracking-tight leading-tight">
            {language === 'en' 
              ? "Every broken pipe, every flooded street — reported, tracked, fixed." 
              : "ہر ٹوٹی ہوئی پائپ، ہر سیلابی سڑک — رپورٹ شدہ، ٹریک شدہ، درست شدہ۔"}
          </h1>
          <p className="hero-sub font-medium max-w-xl mx-auto leading-relaxed text-sm md:text-base">
            {language === 'en'
              ? "NIGEHBAN connects Karachi's citizens with the municipal systems that serve them. Report in seconds. Track in real time. Build trust together."
              : "نگہبان کراچی کے شہریوں کو ان کے بلدیاتی اداروں سے جوڑتا ہے۔ چند سیکنڈ میں رپورٹ کریں۔ لائیو ٹریک کریں۔ مل کر اعتماد قائم کریں۔"}
          </p>
          <div className="hero-ctas">
            <button className="btn-primary" onClick={() => setActiveTab('report')}>
              {t('ctaReport')}
            </button>
            <button className="btn-secondary" onClick={() => setActiveTab('map')}>
              {t('ctaExplore')}
            </button>
          </div>
        </div>
      </div>

      {/* STATS STRIP */}
      <div className="stats-strip bg-[#07111F] border-y border-card-border/60">
        <div className="stats-inner">
          <div className="stat-item">
            <div className="stat-num text-cyan shadow-cyan-glow font-space">{stats.submitted}</div>
            <div className="stat-label">{t('statsSubmitted')}</div>
            <div className="stat-sub">{language === 'en' ? 'Karachi Civic Grid' : 'کراچی بلدیاتی گرڈ'}</div>
          </div>
          <div className="stat-item">
            <div className="stat-num text-emerald-400 font-space">{stats.resolved}</div>
            <div className="stat-label">{t('statsResolved')}</div>
            <div className="stat-sub">
              {totalReports > 0 
                ? (language === 'en' ? `${Math.round((resolvedReports / totalReports) * 100)}% resolution rate` : `${Math.round((resolvedReports / totalReports) * 100)}% حل کی شرح`)
                : '—'
              }
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-num text-critical font-space">{stats.alerts}</div>
            <div className="stat-label">{t('statsAlerts')}</div>
            <div className="stat-sub">{language === 'en' ? 'Escalated SOS' : 'فوری ہنگامی کارروائی'}</div>
          </div>
          <div className="stat-item">
            <div className="stat-num text-amber-400 font-space">{stats.verified}%</div>
            <div className="stat-label">{t('statsVerified')}</div>
            <div className="stat-sub">{language === 'en' ? 'Crowdsourced trust' : 'عوامی تعاون پر مبنی'}</div>
          </div>
        </div>
      </div>

      {/* TRENDING AREAS */}
      <section className="custom-section py-20 px-6 max-w-6xl mx-auto">
        <div className="section-inner text-left">
          <div className="section-tag">{language === 'en' ? 'Active Sectors' : 'سرگرم سیکٹرز'}</div>
          <h2 className="section-h2 text-neutral">{t('trendingTitle')}</h2>
          <p className="section-desc">
            {t('trendingSub')}
          </p>
          
          <div className="cards-grid mt-8">
            {areas.map((areaItem) => {
              // Dynamically extract report details for this neighborhood
              const activeSewerFloodRoadWaterGarbageList = reports.filter(r => 
                r.locationName.toLowerCase().includes(areaItem.name.toLowerCase()) ||
                r.locationName.toLowerCase().includes(areaItem.urName.toLowerCase())
              );
              const activeReports = activeSewerFloodRoadWaterGarbageList.filter(r => r.status !== 'resolved');
              const activeCount = activeReports.length;

              // Risk score calculated dynamically: baseline + (active reports * 12)
              const baseRisk = areaItem.name === 'Lyari' ? 50 
                : areaItem.name === 'Korangi' ? 45 
                : areaItem.name === 'Gulshan-e-Iqbal' ? 35 
                : areaItem.name === 'DHA' ? 30 
                : areaItem.name === 'Malir' ? 25 
                : 20;
              const pct = Math.min(98, baseRisk + (activeCount * 12));
              
              const level = pct >= 75 ? 'critical' : pct >= 50 ? 'warn' : 'ok';
              const color = level === 'critical' ? 'var(--critical)' : level === 'warn' ? 'var(--warn)' : 'var(--success)';

              // Compute breakdown
              const breakdown: Record<string, number> = {};
              activeReports.forEach(r => {
                breakdown[r.type] = (breakdown[r.type] || 0) + 1;
              });

              const typeLabels: Record<string, string> = {
                water: language === 'en' ? 'Water' : 'پانی',
                flood: language === 'en' ? 'Flood' : 'سیلاب',
                sewer: language === 'en' ? 'Sewer' : 'سیوریج',
                light: language === 'en' ? 'Light' : 'بجلی',
                road: language === 'en' ? 'Road' : 'سڑک',
                garbage: language === 'en' ? 'Garbage' : 'کچرا'
              };

              const breakdownStr = Object.entries(breakdown)
                .map(([type, count]) => `${count} ${typeLabels[type] || type}`)
                .join(' · ');

              return (
                <div 
                  key={areaItem.name} 
                  className={`area-card group ${level} hover:scale-[1.02] active:scale-[0.98] transition-all duration-300`}
                  onClick={() => onSelectAreaCard && onSelectAreaCard(areaItem.name)}
                >
                  <div className="area-name text-neutral">
                    {language === 'en' ? areaItem.name : areaItem.urName}
                  </div>
                  <div className="area-type">
                    {language === 'en' ? areaItem.type : areaItem.urType}
                  </div>
                  <div className="risk-bar-wrap">
                    <div 
                      className="risk-bar" 
                      style={{ width: `${pct}%`, background: color }}
                    ></div>
                  </div>
                  <div className="risk-label flex justify-between items-center text-xs">
                    <span style={{ color }}>
                      {language === 'en' ? 'Dynamic Risk Level' : 'خطرے کا تناسب'}
                    </span>
                    <span className="risk-pct font-bold font-space" style={{ color }}>
                      {pct}%
                    </span>
                  </div>
                  
                  {/* Open reports count */}
                  <div className="mt-4 text-[11px] text-slate-400 font-medium">
                    {activeCount === 1 
                      ? (language === 'en' ? '1 active report' : '۱ فعال شکایت') 
                      : (language === 'en' ? `${activeCount} active reports` : `${activeCount} فعال شکایات`)
                    }
                  </div>

                  {/* Breakdown on hover with sliding height */}
                  <div className="mt-2.5 h-0 overflow-hidden opacity-0 group-hover:h-auto group-hover:opacity-100 transition-all duration-300 text-[10px] text-cyan font-semibold border-t border-card-border/40 pt-1.5 flex items-center gap-1.5">
                    <span className="inline-block w-1 h-1 rounded-full bg-cyan animate-pulse"></span>
                    <span>{breakdownStr || (language === 'en' ? 'No active issues' : 'کوئی فعال شکایت نہیں')}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
