import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AlertCircle, ShieldAlert, X } from 'lucide-react';

export const EmergencySOS: React.FC = () => {
  const { triggerEmergencySos, t } = useApp();
  const [isOpen, setIsOpen] = useState(false);

  const handleTrigger = (type: 'fire' | 'medical' | 'flood') => {
    triggerEmergencySos(type);
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <>
        {/* Style block for subtle pulse animation */}
        <style>{`
          @keyframes pulseSubtle {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.08); }
          }
          .animate-pulse-subtle {
            animation: pulseSubtle 2s infinite ease-in-out;
          }
        `}</style>
        <button
          onClick={() => setIsOpen(true)}
          className="fixed right-4 bottom-[80px] md:right-8 md:bottom-8 z-50 bg-red-600 hover:bg-red-700 text-slate-100 p-4 rounded-full shadow-red-glow hover:scale-110 duration-200 transition-all flex items-center justify-center border border-red-500 hover:rotate-6 animate-pulse-subtle cursor-pointer"
          aria-label="Trigger Emergency SOS"
        >
          <ShieldAlert className="w-6 h-6 text-slate-100" />
        </button>
      </>
    );
  }

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-navy-dark/80 backdrop-filter backdrop-blur-sm">
      <div className="bg-[#07111F] border border-red-500/30 rounded-2xl w-full max-w-sm overflow-hidden shadow-red-glow fade-up relative text-left p-6 space-y-4">
        {/* Close button */}
        <button
          onClick={() => setIsOpen(false)}
          className="absolute top-4 right-4 text-slate-400 hover:text-neutral hover:scale-110 duration-200 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-2.5 text-red-500">
          <AlertCircle className="w-6 h-6 shrink-0 animate-pulse" />
          <h3 className="font-space font-extrabold text-base tracking-wide uppercase">
            {t('sosTitle')}
          </h3>
        </div>

        <p className="text-xs text-slate-400 font-sans leading-relaxed">
          {t('sosSelect')}
        </p>

        {/* Category dispatch buttons */}
        <div className="flex flex-col gap-2.5 pt-2">
          {/* Fire */}
          <button
            onClick={() => handleTrigger('fire')}
            className="w-full py-3 px-4 bg-red-950/20 hover:bg-red-950/40 border border-red-600/30 hover:border-red-500 rounded-xl text-left text-xs font-bold text-red-400 flex items-center gap-3 transition-all hover:translate-x-1 duration-150 cursor-pointer min-h-[44px]"
          >
            <span>{t('sosFire')}</span>
          </button>

          {/* Medical */}
          <button
            onClick={() => handleTrigger('medical')}
            className="w-full py-3 px-4 bg-amber-950/20 hover:bg-amber-950/40 border border-amber-600/30 hover:border-amber-500 rounded-xl text-left text-xs font-bold text-amber-400 flex items-center gap-3 transition-all hover:translate-x-1 duration-150 cursor-pointer min-h-[44px]"
          >
            <span>{t('sosMedical')}</span>
          </button>

          {/* Flood */}
          <button
            onClick={() => handleTrigger('flood')}
            className="w-full py-3 px-4 bg-blue-950/20 hover:bg-blue-950/40 border border-blue-600/30 hover:border-blue-500 rounded-xl text-left text-xs font-bold text-blue-400 flex items-center gap-3 transition-all hover:translate-x-1 duration-150 cursor-pointer min-h-[44px]"
          >
            <span>{t('sosFlood')}</span>
          </button>
        </div>

        {/* Notice info */}
        <div className="text-[10px] text-slate-500 text-center font-sans font-medium">
          Tapping triggers immediate geo-routed dispatching to local Karachi central rescue cells.
        </div>
      </div>
    </div>
  );
};
