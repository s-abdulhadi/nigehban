import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { WifiOff, RefreshCw } from 'lucide-react';

export const OfflineBanner: React.FC = () => {
  const { isOnline, reports, language, t } = useApp();
  const [syncState, setSyncState] = useState<'idle' | 'syncing' | 'synced'>('idle');
  const [syncedCount, setSyncedCount] = useState(0);
  const [prevOnline, setPrevOnline] = useState(isOnline);

  useEffect(() => {
    if (isOnline && !prevOnline) {
      const queuedCount = reports.filter(r => r.isOfflineQueued).length;
      if (queuedCount > 0) {
        setSyncedCount(queuedCount);
        setSyncState('syncing');
        const timer1 = setTimeout(() => {
          setSyncState('synced');
          const timer2 = setTimeout(() => {
            setSyncState('idle');
          }, 3000);
          return () => clearTimeout(timer2);
        }, 2000);
        return () => clearTimeout(timer1);
      }
    } else if (!isOnline) {
      setSyncState('idle');
    }
    setPrevOnline(isOnline);
  }, [isOnline, reports, prevOnline]);

  if (!isOnline) {
    return (
      <div className="fixed top-16 left-0 right-0 z-40 bg-warning/10 border-b border-warning/30 text-warning px-4 py-2.5 flex items-center justify-center gap-2 text-xs font-semibold select-none animate-pulse">
        <WifiOff className="w-4 h-4 text-warning shrink-0" />
        <span className="font-sans leading-none">{t('offlineNotice')}</span>
      </div>
    );
  }

  if (syncState === 'syncing') {
    return (
      <div className="fixed top-16 left-0 right-0 z-40 bg-cyan3 border-b border-cyan/35 text-cyan px-4 py-2.5 flex items-center justify-center gap-2 text-xs font-bold select-none font-space">
        <RefreshCw className="w-4 h-4 text-cyan animate-spin shrink-0" />
        <span>
          {language === 'en' 
            ? `Syncing ${syncedCount} report${syncedCount > 1 ? 's' : ''}...` 
            : `${syncedCount} شکایت(یں) ہم آہنگ ہو رہی ہیں...`}
        </span>
      </div>
    );
  }

  if (syncState === 'synced') {
    return (
      <div className="fixed top-16 left-0 right-0 z-40 bg-success/15 border-b border-success/35 text-success px-4 py-2.5 flex items-center justify-center gap-2 text-xs font-bold select-none font-space animate-bounce">
        <span className="text-success shrink-0 font-bold">✓</span>
        <span>
          {language === 'en' 
            ? `✓ ${syncedCount} report${syncedCount > 1 ? 's' : ''} synced successfully!` 
            : `✓ ${syncedCount} شکایت(یں) کامیابی سے سنک ہو گئیں!`}
        </span>
      </div>
    );
  }

  return null;
};
