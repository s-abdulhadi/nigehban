import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FloodCanvasMap } from './FloodCanvasMap';

export const FloodPrediction: React.FC = () => {
  const { language, t, reports } = useApp();
  const [selectedArea, setSelectedArea] = useState<string>('Gulistan-e-Johar');

  // Baseline data for flood zones
  const floodZones = [
    {
      name: 'Gulistan-e-Johar',
      urName: 'گلستانِ جوہر',
      baseRisk: 75,
      factors: ['Monsoon forecast', 'Low drainage'],
      urFactors: ['مون سون پیشن گوئی', 'کم نکاسی آب']
    },
    {
      name: 'Korangi Town',
      urName: 'کورنگی ٹاؤن',
      baseRisk: 80,
      factors: ['Historical flooding', 'Near Korangi Crossing Nullah'],
      urFactors: ['تاریخی سیلاب', 'کورنگی کراسنگ نالے کے قریب']
    },
    {
      name: 'Lyari Riverbed',
      urName: 'لیاری ندی',
      baseRisk: 65,
      factors: ['River proximity', 'Old infrastructure'],
      urFactors: ['ندی سے قربت', 'پرانا انفراسٹرکچر']
    },
    {
      name: 'DHA Phase 8',
      urName: 'ڈی ایچ اے فیز 8',
      baseRisk: 45,
      factors: ['Rainfall forecast', 'Good drainage network'],
      urFactors: ['بارش کی پیشن گوئی', 'بہتر نکاسی']
    },
    {
      name: 'North Nazimabad',
      urName: 'شمالی ناظم آباد',
      baseRisk: 55,
      factors: ['Historical trend', 'Blocked local drains'],
      urFactors: ['تاریخی رجحان', 'بند نالے']
    }
  ];

  const getDynamicRisk = (zoneName: string, baseRisk: number) => {
    // Filter Water/Flood reports in that sector in last 7 days
    const oneWeekAgo = Date.now() - 7 * 24 * 3600 * 1000;
    const count = reports.filter(r => {
      const isWaterOrFlood = r.type === 'water' || r.type === 'flood';
      const submittedTime = new Date(r.dateSubmitted).getTime();
      const isRecent = submittedTime > oneWeekAgo;
      
      let matchesSector = false;
      const loc = r.locationName.toLowerCase();
      if (zoneName === 'Gulistan-e-Johar') {
        matchesSector = loc.includes('johar') || loc.includes('iqbal') || loc.includes('gulshan');
      } else if (zoneName === 'Korangi Town') {
        matchesSector = loc.includes('korangi');
      } else if (zoneName === 'Lyari Riverbed') {
        matchesSector = loc.includes('lyari');
      } else if (zoneName === 'DHA Phase 8') {
        matchesSector = loc.includes('dha') || loc.includes('clifton');
      } else if (zoneName === 'North Nazimabad') {
        matchesSector = loc.includes('nazimabad');
      }
      
      return isWaterOrFlood && isRecent && matchesSector;
    }).length;

    const increase = count * 3;
    const finalRisk = Math.min(98, baseRisk + increase);
    const level = finalRisk >= 80 ? 'critical' : finalRisk >= 65 ? 'high' : 'med';
    return {
      risk: finalRisk,
      increase,
      count,
      level
    };
  };

  const getBadgeClass = (level: string) => {
    if (level === 'critical') return 'badge-critical';
    if (level === 'high') return 'badge-high';
    return 'badge-med';
  };

  const getBadgeText = (level: string) => {
    if (level === 'critical') return language === 'en' ? 'CRITICAL' : 'خطرناک';
    if (level === 'high') return language === 'en' ? 'HIGH' : 'زیادہ';
    return language === 'en' ? 'MODERATE' : 'معتدل';
  };

  const getHexColor = (risk: number) => {
    if (risk >= 80) return '#EF4444';
    if (risk >= 65) return '#F59E0B';
    return '#22C55E';
  };

  return (
    <div className="fade-up space-y-6 pb-12 text-left pt-6">
      <div>
        <div className="section-tag">{t('floodPredTitle')}</div>
        <h2 className="section-h2 text-neutral">{language === 'en' ? 'Flood Risk Forecast' : 'سیلاب کے خطرے کی پیش گوئی'}</h2>
        <p className="section-desc">
          {t('floodPredDesc')}
        </p>
      </div>

      {/* Grid: Map Left, Cards Right */}
      <div className="flood-grid">
        {/* Left column: Vector canvas prediction map */}
        <div className="flood-map-wrap">
          <FloodCanvasMap />
        </div>

        {/* Right column: Dynamic area list cards */}
        <div className="flood-cards">
          {floodZones.map((z) => {
            const { risk, increase, count, level } = getDynamicRisk(z.name, z.baseRisk);
            const isSelected = selectedArea === z.name;
            const badgeClass = getBadgeClass(level);
            const badgeText = getBadgeText(level);
            const hexColor = getHexColor(risk);
            
            // Format factors: prepend the count of active reports dynamically
            const reportText = language === 'en' ? `${count} active reports` : `${count} فعال شکایات`;
            const factorsList = [reportText, ...(language === 'en' ? z.factors : z.urFactors)];

            return (
              <div
                key={z.name}
                className="flood-card hover:scale-[1.01] transition-all duration-300"
                onClick={() => setSelectedArea(z.name)}
                style={{
                  borderColor: isSelected ? 'var(--cyan)' : 'var(--card-border)',
                  backgroundColor: isSelected ? 'rgba(0,212,255,0.06)' : 'var(--card)',
                  transform: isSelected ? 'translateX(4px)' : 'none'
                }}
              >
                <div className="flood-card-top flex justify-between items-center mb-1">
                  <div className="flood-area text-neutral font-bold text-sm">
                    {language === 'en' ? z.name : z.urName}
                  </div>
                  <div className={`flood-badge ${badgeClass} text-[9px] font-bold px-1.5 py-0.5 rounded`}>
                    {badgeText}
                  </div>
                </div>
                
                <div className="flex items-baseline gap-2">
                  <div className="flood-pct font-space font-bold text-xl sm:text-2xl" style={{ color: hexColor }}>
                    {risk}%
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium">
                    {language === 'en' ? 'Flood Risk Index' : 'سیلاب کا خطرہ انڈیکس'}
                  </div>
                </div>

                {/* Dynamic alert badge when elevated */}
                {increase > 0 && (
                  <div className="mt-1">
                    <span className="text-[9px] text-critical bg-critical/10 border border-critical/20 px-2 py-0.5 rounded font-bold inline-block animate-pulse">
                      +{increase}% {language === 'en' ? 'from recent reports' : 'حالیہ شکایات کی وجہ سے'}
                    </span>
                  </div>
                )}

                <div className="flood-factor-tags flex flex-wrap gap-1.5 mt-3 border-t border-card-border/40 pt-2">
                  {factorsList.map((f, i) => (
                    <span key={i} className="factor-tag bg-[#07111F] text-slate-300 text-[9px] px-2 py-0.5 rounded border border-card-border/40 font-semibold">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
