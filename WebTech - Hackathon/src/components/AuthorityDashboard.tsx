import React from 'react';
import { useApp } from '../context/AppContext';
import { AuthorityCanvasMap } from './AuthorityCanvasMap';
import { Download, AlertOctagon } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

export const AuthorityDashboard: React.FC = () => {
  const { reports, updateReportStatus, language, t } = useApp();

  // Filter out resolved reports for priority queue
  const activeReports = reports.filter((r) => r.status !== 'resolved');

  // Derive counts dynamically
  const activeCount = activeReports.length;
  const pendingCount = reports.filter((r) => r.status === 'reported').length;
  
  // "Resolved Today" counts reports where the resolved timestamp is within the last 24 hours
  const resolvedTodayCount = reports.filter(r => {
    if (r.status !== 'resolved') return false;
    const resolvedItem = r.statusHistory?.find(sh => sh.status === 'resolved');
    if (!resolvedItem) return false;
    return (Date.now() - new Date(resolvedItem.timestamp).getTime()) < 86400000;
  }).length;

  // Check if any escalated emergency SOS report exists
  const hasEscalated = reports.some(r => r.isEscalated && r.status !== 'resolved');

  // SLA Dynamic Metrics Computation: difference between 'assigned' and 'resolved' timestamps
  const computedAvgResponse = () => {
    const resolvedReportsList = reports.filter(r => r.status === 'resolved');
    let totalMs = 0;
    let count = 0;
    
    resolvedReportsList.forEach(r => {
      const assignedItem = r.statusHistory?.find(sh => sh.status === 'assigned');
      const resolvedItem = r.statusHistory?.find(sh => sh.status === 'resolved');
      if (assignedItem && resolvedItem) {
        const diff = new Date(resolvedItem.timestamp).getTime() - new Date(assignedItem.timestamp).getTime();
        if (diff > 0) {
          totalMs += diff;
          count++;
        }
      }
    });

    if (count === 0) return '—';
    
    const avgMs = totalMs / count;
    const avgHours = Math.floor(avgMs / 3600000);
    const avgMins = Math.floor((avgMs % 3600000) / 60000);
    
    if (avgHours > 0) {
      return `${avgHours} hrs ${avgMins} min`;
    }
    return `${avgMins} min`;
  };

  const handleAction = (id: string, actionType: 'assign' | 'resolve') => {
    if (actionType === 'assign') {
      updateReportStatus(id, 'assigned');
    } else {
      updateReportStatus(id, 'resolved');
    }
  };

  const getPriorityColor = (item: typeof reports[0]) => {
    if (item.isEscalated) return 'var(--critical)';
    if (item.type === 'flood' || item.type === 'sewer') return 'var(--critical)';
    return 'var(--warn)';
  };

  // Pure JavaScript CSV Exporter
  const handleExportCSV = () => {
    const headers = ['Report ID', 'Category', 'Location', 'Status', 'Date Submitted', 'Confirmations', 'Escalated'];
    const rows = reports.map(r => [
      r.id,
      r.type,
      `"${r.locationName.replace(/"/g, '""')}"`,
      r.status,
      r.dateSubmitted,
      r.verifications,
      r.isEscalated ? 'YES' : 'NO'
    ]);
    
    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `nigehban_civic_grid_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fade-up space-y-6 pb-12 text-left pt-6 px-2 sm:px-4">
      {/* Escalated Emergency Banner */}
      {hasEscalated && (
        <div className="bg-red-500/10 border border-red-500/40 text-red-400 font-bold px-4 py-3.5 rounded-xl animate-pulse flex items-center justify-between text-xs md:text-sm">
          <div className="flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-red-400 shrink-0" />
            <span>{t('sosEscalatedBanner')}</span>
          </div>
          <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 bg-red-500 text-slate-100 rounded">
            P-1 ACTION REQUIRED
          </span>
        </div>
      )}

      {/* Title block with Export CSV Trigger */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="section-tag">{t('navAuth')}</div>
          <h2 className="section-h2 text-neutral">{t('authTitle')}</h2>
          <p className="section-desc mb-0">
            {t('authSubtitle')}
          </p>
        </div>

        <button 
          onClick={handleExportCSV}
          className="btn-primary flex items-center gap-2 text-xs py-2.5 px-4 shadow-cyan-glow border-none cursor-pointer rounded-lg font-space font-bold"
        >
          <Download className="w-3.5 h-3.5 text-navy" />
          <span>{t('exportCSV')}</span>
        </button>
      </div>

      {/* DASHBOARD WRAPPER */}
      <div className="dash-wrap">
        {/* Dash Header */}
        <div className="dash-header">
          <div className="dash-title text-neutral font-bold font-space">
            {language === 'en' ? 'Karachi Operations Center — Command Feed' : 'بلدیاتی آپریشنز سینٹر — لائیو فیڈ'}
          </div>
          <div className="flex items-center gap-2">
            <span className="live-dot shrink-0 animate-ping" style={{ marginTop: '0' }} />
            <span className="text-[11px] text-slate-400 font-semibold tracking-wide">
              {language === 'en' ? 'Live · Updated 2s ago' : 'لائیو · ۲ سیکنڈ پہلے اپ ڈیٹ'}
            </span>
          </div>
        </div>

        {/* Dash Grid */}
        <div className="dash-grid">
          {/* Map canvas on left */}
          <div className="dash-map-side">
            <AuthorityCanvasMap />
          </div>

          {/* Incident dispatch control queue on right */}
          <div className="flex flex-col justify-between">
            {/* Priority Queue list */}
            <div className="p-5 border-b border-card-border">
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-3.5">
                {language === 'en' ? 'Dispatch Priority Queue' : 'فوری کارروائی کی قطار'}
              </div>
              
              <div className="space-y-3.5 max-h-[200px] overflow-y-auto pr-1">
                {activeReports.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center space-y-2 animate-bounce duration-1000">
                    <span className="text-4xl text-emerald-400">✓</span>
                    <div className="text-xs font-bold text-emerald-400">All issues resolved.</div>
                    <div className="text-[10px] text-slate-400">Karachi thanks you.</div>
                  </div>
                ) : (
                  activeReports.map((item) => {
                    const dotColor = getPriorityColor(item);
                    return (
                      <div key={item.id} className="flex items-center justify-between gap-3 pb-2.5 border-b border-card-border/60 last:border-none last:pb-0">
                        <div 
                          className="w-1.5 h-1.5 rounded-full shrink-0 animate-ping" 
                          style={{ backgroundColor: dotColor }}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-bold text-neutral truncate flex items-center gap-1.5">
                            {item.isEscalated && <span className="text-red-500 text-[10px]">🚨</span>}
                            <span>{item.locationName.split(',')[0]} — {item.title.split(' ')[0]}</span>
                          </div>
                          <div className="text-[9px] text-slate-500 font-medium flex items-center gap-1.5 mt-0.5">
                            <span>{item.id.toUpperCase()}</span>
                            <StatusBadge status={item.status} className="scale-[0.8] origin-left" />
                          </div>
                        </div>

                        {item.status === 'assigned' ? (
                          <button 
                            onClick={() => handleAction(item.id, 'resolve')}
                            className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-lg px-2.5 py-1.5 cursor-pointer transition-all hover:scale-[1.03] duration-150 min-h-[30px]"
                          >
                            Resolve
                          </button>
                        ) : (
                          <button 
                            onClick={() => handleAction(item.id, 'assign')}
                            className="text-[9px] font-bold text-cyan bg-cyan3 hover:bg-cyan/25 border border-cyan/20 rounded-lg px-2.5 py-1.5 cursor-pointer transition-all hover:scale-[1.03] duration-150 min-h-[30px]"
                          >
                            Assign
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Metrics list */}
            <div className="dash-metrics">
              {/* Metric Row 1 */}
              <div className="metric-row">
                <div className="metric-label">{t('avgResponse')}</div>
                <div className="metric-val text-neutral font-space">{computedAvgResponse()}</div>
                <div className="metric-change up text-[10px] font-bold">
                  {language === 'en' ? 'SLA Target: 4.0 hrs' : 'ایس ایل اے ہدف: ۴ گھنٹے'}
                </div>
              </div>

              {/* Metric Row 2 */}
              <div className="metric-row">
                <div className="metric-label">{t('activeIncidents')}</div>
                <div className="metric-val text-amber-400 font-space">{activeCount} Cases</div>
                <div className="metric-change dn text-[10px] font-bold">
                  {language === 'en' ? `+${pendingCount} pending verif` : `+${pendingCount} زیرِ التواء`}
                </div>
              </div>

              {/* Metric Row 3 */}
              <div className="metric-row">
                <div className="metric-label">{t('resolvedToday')}</div>
                <div className="metric-val text-emerald-400 font-space">{resolvedTodayCount} Resolved</div>
                <div className="metric-change up text-[10px] font-bold">
                  {language === 'en' ? 'Last 24 hours' : 'گزشتہ ۲۴ گھنٹے'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
