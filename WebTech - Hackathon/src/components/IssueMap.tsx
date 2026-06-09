import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import type { Report, IssueType } from '../context/AppContext';
import { StatusBadge } from './StatusBadge';

interface IssueMapProps {
  filterType?: IssueType | 'all';
  searchQuery?: string;
  onSelectReport?: (report: Report) => void;
  heightClass?: string; // Kept for compatibility
}

export const IssueMap: React.FC<IssueMapProps> = ({
  filterType = 'all',
  searchQuery = '',
  onSelectReport
}) => {
  const { reports, lowBandwidthMode, language, t, setActiveTab } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredReport, setHoveredReport] = useState<Report | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initial 300ms loading skeleton state
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  // Filter reports by both category type and neighborhood search query
  const filteredReports = reports.filter(rep => {
    const matchesType = filterType === 'all' || rep.type === filterType;
    const matchesSearch = !searchQuery || 
      rep.locationName.toLowerCase().includes(searchQuery.toLowerCase()) || 
      rep.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || lowBandwidthMode || isLoading) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    const isMobile = window.innerWidth < 640;
    let width = (canvas.width = canvas.parentElement?.offsetWidth || 800);
    let height = (canvas.height = isMobile 
      ? Math.min(window.innerWidth * 0.5, 240) 
      : Math.max(300, Math.min(450, window.innerHeight * 0.45))
    );

    // Set up ResizeObserver to prevent canvas pixel blurring on container dimensions change
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const parentWidth = entry.contentRect.width;
        if (parentWidth > 0) {
          const mobile = window.innerWidth < 640;
          width = canvas.width = parentWidth;
          height = canvas.height = mobile 
            ? Math.min(window.innerWidth * 0.5, 240) 
            : Math.max(300, Math.min(450, window.innerHeight * 0.45));
        }
      }
    });

    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const colorMap = {
      reported: 'rgba(148, 163, 184,', // Slate/Gray
      verified: 'rgba(0, 212, 255,',  // Cyan/Blue
      assigned: 'rgba(245, 158, 11,',  // Amber/Orange
      resolved: 'rgba(16, 185, 129,'   // Emerald/Green
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Base grid color (consistent with navy theme)
      ctx.fillStyle = '#0d1e30';
      ctx.fillRect(0, 0, width, height);

      // Street grid lines
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.06)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 50) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw issue nodes derived from reports context
      filteredReports.forEach((report) => {
        const sx = report.coordinates[0] * width;
        const sy = report.coordinates[1] * height;
        const baseRadius = report.type === 'flood' ? 70 : report.type === 'water' ? 50 : 60;

        const pulse = 0.12 + 0.08 * Math.sin(Date.now() * 0.002 + sx);
        let color = colorMap[report.status] || 'rgba(0, 212, 255,';
        if (report.isEscalated && report.status !== 'resolved') {
          color = 'rgba(239, 68, 68,'; // Pulsing Red for active Priority-1 Escalations
        }

        // Glow gradient pulsing ring
        const radius = baseRadius * (1 + pulse);
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, radius);
        g.addColorStop(0, color + '0.55)');
        g.addColorStop(0.5, color + '0.15)');
        g.addColorStop(1, color + '0)');

        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();

        // Center dot
        ctx.beginPath();
        ctx.arc(sx, sy, 8, 0, Math.PI * 2);
        ctx.fillStyle = color + '1)';
        ctx.fill();

        // Render hover label inline on canvas
        if (hoveredReport && hoveredReport.id === report.id) {
          ctx.fillStyle = 'rgba(7, 17, 31, 0.95)';
          ctx.strokeStyle = 'rgba(0, 212, 255, 0.3)';
          ctx.lineWidth = 1;
          
          const labelText = `${report.locationName.split(',')[0]} - ${t(`status${report.status.charAt(0).toUpperCase() + report.status.slice(1)}`)}`;
          
          ctx.font = '500 11px DM Sans, sans-serif';
          const textWidth = ctx.measureText(labelText).width;
          const paddingX = 14;
          const labelWidth = textWidth + paddingX * 2;
          const labelHeight = 28;
          const lx = sx - labelWidth / 2;
          const ly = sy - 40;
          
          ctx.beginPath();
          ctx.roundRect(lx, ly, labelWidth, labelHeight, 6);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#e8f0f8';
          ctx.textAlign = 'center';
          ctx.fillText(labelText, sx, sy - 22);
        }
      });

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(animationId);
    };
  }, [filteredReports, hoveredReport, lowBandwidthMode, language, isLoading]);

  // Handle Mouse Hover Check in Canvas Pixel space
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    let found: Report | null = null;
    filteredReports.forEach((report) => {
      const sx = report.coordinates[0] * canvas.width;
      const sy = report.coordinates[1] * canvas.height;
      const d = Math.hypot(sx - mx, sy - my);
      if (d < 30) {
        found = report;
      }
    });

    setHoveredReport(found);
  };

  // Handle Click in Canvas Pixel space
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    let clickedReport: Report | null = null;
    filteredReports.forEach((report) => {
      const sx = report.coordinates[0] * canvas.width;
      const sy = report.coordinates[1] * canvas.height;
      const d = Math.hypot(sx - mx, sy - my);
      if (d < 30) {
        clickedReport = report;
      }
    });

    if (clickedReport && onSelectReport) {
      onSelectReport(clickedReport);
    }
  };

  // 1. Shimmer Loading State
  if (isLoading) {
    const isMobile = window.innerWidth < 640;
    return (
      <div className="w-full overflow-hidden bg-navy2 rounded-b-xl flex flex-col items-center justify-center relative shadow-inner" style={{ height: isMobile ? '200px' : '380px' }}>
        <style>{`
          @keyframes shimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
          }
          .animate-shimmer-map {
            background: linear-gradient(90deg, #07111f 25%, #0d1e30 50%, #07111f 75%);
            background-size: 200% 100%;
            animation: shimmer 1.5s infinite linear;
          }
        `}</style>
        <div className="absolute inset-0 animate-shimmer-map opacity-80" />
        <div className="relative z-10 flex flex-col items-center gap-2">
          <div className="w-6 h-6 border-2 border-cyan border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs text-cyan font-bold font-space tracking-wide animate-pulse">
            {language === 'en' ? 'LOADING CIVIC GRID...' : 'بلدیاتی گرڈ لوڈ ہو رہا ہے...'}
          </span>
        </div>
      </div>
    );
  }

  // 2. Beautiful Empty State when filtering shows 0 results
  if (filteredReports.length === 0) {
    const emojiMap = {
      all: '🔍',
      water: '💧',
      flood: '🌊',
      sewer: '🚧',
      light: '💡',
      road: '🛣️',
      garbage: '🗑️'
    };
    return (
      <div className="flex flex-col items-center justify-center py-16 px-6 text-center bg-[#0d1e30] rounded-b-xl border border-card-border/40 space-y-4 min-h-[300px]">
        <div className="text-4xl animate-bounce duration-1000">
          {emojiMap[filterType] || '🔍'}
        </div>
        <h4 className="font-space font-bold text-neutral text-base">
          {language === 'en' 
            ? `No ${filterType === 'all' ? '' : filterType + ' '}issues reported yet.`
            : t('emptyMapUr')
          }
        </h4>
        <p className="text-xs text-slate-400 max-w-sm leading-relaxed font-sans">
          {language === 'en' 
            ? 'Be the first to report an issue in this neighborhood and build community XP.'
            : 'اس سیکٹر میں پہلی شکایت درج کر کے اپنے رینک اور پوائنٹس میں اضافہ کریں۔'
          }
        </p>
        <button 
          onClick={() => setActiveTab('report')} 
          className="btn-primary py-2 px-5 text-xs font-bold font-space bg-cyan hover:bg-cyan/80 text-navy hover:scale-105 active:scale-95 transition-all duration-300 rounded-lg border-none cursor-pointer"
        >
          {t('ctaReport')}
        </button>
      </div>
    );
  }

  // 3. Low Bandwidth List State
  if (lowBandwidthMode) {
    return (
      <div className="p-6 bg-[#0d1e30] rounded-2xl border border-card-border text-left space-y-4 min-h-[300px]">
        <div className="flex items-center justify-between text-xs text-yellow-500 bg-yellow-500/10 border border-yellow-500/25 px-3 py-2 rounded-xl">
          <span>{t('lowBandwidthNotice')}</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[350px] overflow-y-auto pr-1">
          {filteredReports.map((report) => {
            return (
              <div
                key={report.id}
                onClick={() => onSelectReport && onSelectReport(report)}
                className="p-4 bg-card hover:bg-navy3 border border-card-border hover:border-cyan/35 rounded-xl cursor-pointer transition-all flex items-center justify-between hover:scale-[1.01] duration-200"
              >
                <div>
                  <h4 className="font-space font-bold text-sm text-neutral">{report.title}</h4>
                  <p className="text-[10px] text-slate-400 mt-1">{report.locationName}</p>
                </div>
                <StatusBadge status={report.status} />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 4. Default Canvas Drawing Map
  return (
    <canvas
      ref={canvasRef}
      id="heatmap-canvas"
      onMouseMove={handleMouseMove}
      onClick={handleCanvasClick}
      className="w-full h-auto block cursor-crosshair rounded-b-xl"
      style={{ minHeight: '300px', maxHeight: '450px' }}
    />
  );
};
