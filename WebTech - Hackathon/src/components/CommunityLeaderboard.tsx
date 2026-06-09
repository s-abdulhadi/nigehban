import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Trophy, Award, Star, Zap } from 'lucide-react';

interface LeaderboardUser {
  rank: number;
  name: string;
  xp: number;
  level: string;
  reportsSubmitted: number;
  reportsVerified: number;
  streak: number;
  isCurrentUser?: boolean;
}

export const CommunityLeaderboard: React.FC = () => {
  const { userReputation, language, t } = useApp();
  const [isLoading, setIsLoading] = useState(true);

  // 300ms shimmer loading state
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  // Pre-seeded realistic Karachi contributors list
  const contributors: Omit<LeaderboardUser, 'rank'>[] = [
    { name: 'Engr. Jameel Ahmed', xp: 820, level: 'City Champion', reportsSubmitted: 42, reportsVerified: 85, streak: 15 },
    { name: 'Saba Karim', xp: 680, level: 'City Champion', reportsSubmitted: 35, reportsVerified: 62, streak: 12 },
    { name: 'Dr. Faisal Shah', xp: 520, level: 'Community Guardian', reportsSubmitted: 28, reportsVerified: 48, streak: 8 },
    { name: 'Ayesha Raza', xp: 430, level: 'Community Guardian', reportsSubmitted: 22, reportsVerified: 39, streak: 10 },
    { name: 'Hamza Bilal', xp: 350, level: 'Community Guardian', reportsSubmitted: 18, reportsVerified: 31, streak: 7 },
    { name: 'Bilal Siddiqui', xp: 260, level: 'Contributor', reportsSubmitted: 12, reportsVerified: 22, streak: 5 },
    { name: 'Fatima Noor', xp: 195, level: 'Contributor', reportsSubmitted: 9, reportsVerified: 15, streak: 3 },
    { name: 'Mustafa Lodhi', xp: 150, level: 'Contributor', reportsSubmitted: 7, reportsVerified: 12, streak: 2 },
    { name: 'Zainab Qasim', xp: 120, level: 'Contributor', reportsSubmitted: 6, reportsVerified: 10, streak: 1 },
    { name: 'Usman Sheikh', xp: 75, level: 'Observer', reportsSubmitted: 3, reportsVerified: 5, streak: 1 },
    { 
      name: language === 'en' ? 'You (Citizen)' : 'آپ (شہری)', 
      xp: userReputation.xp, 
      level: userReputation.level, 
      reportsSubmitted: userReputation.reportsSubmitted, 
      reportsVerified: userReputation.reportsVerified, 
      streak: 1, 
      isCurrentUser: true 
    },
    { name: 'Nadia Khan', xp: 30, level: 'Observer', reportsSubmitted: 1, reportsVerified: 2, streak: 0 }
  ];

  // Sort by XP dynamically so order updates when user's XP grows
  const sortedContributors = [...contributors]
    .sort((a, b) => b.xp - a.xp)
    .map((item, index) => ({
      ...item,
      rank: index + 1
    })) as LeaderboardUser[];

  const getLevelTranslation = (lvl: string) => {
    if (!lvl) return '';
    let normalized = lvl.replace(/\s+/g, '');
    if (normalized.startsWith('level')) {
      normalized = normalized.slice(5);
    }
    const key = `level${normalized}`;
    const translated = t(key);
    if (translated !== key) return translated;

    const translatedRaw = t(normalized);
    if (translatedRaw !== normalized) return translatedRaw;

    return lvl;
  };

  const getBadgeColor = (lvl: string) => {
    if (!lvl) return 'text-slate-400 bg-slate-800/40 border-slate-700/50';
    let normalized = lvl.replace(/\s+/g, '');
    if (normalized.startsWith('level')) {
      normalized = normalized.slice(5);
    }
    
    switch (normalized) {
      case 'CityChampion':
      case 'Champion':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/35';
      case 'CommunityGuardian':
      case 'Guardian':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/35';
      case 'Contributor':
        return 'text-cyan bg-cyan3 border-cyan/20';
      default:
        return 'text-slate-400 bg-slate-800/40 border-slate-700/50';
    }
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return <span className="text-lg select-none" title="1st Place">🥇</span>;
    if (rank === 2) return <span className="text-lg select-none" title="2nd Place">🥈</span>;
    if (rank === 3) return <span className="text-lg select-none" title="3rd Place">🥉</span>;
    return <span className="text-xs font-bold text-slate-400 font-space select-none" dir="ltr">#{rank}</span>;
  };

  return (
    <div className="fade-up space-y-6 pt-6 pb-12 text-start w-full leaderboard-wrap px-2 sm:px-4">
      
      {/* Styles for loader */}
      <style>{`
        @keyframes shimmerRow {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .leaderboard-shimmer-row {
          background: linear-gradient(90deg, #07111f 25%, #0d1e30 50%, #07111f 75%);
          background-size: 200% 100%;
          animation: shimmerRow 1.6s infinite linear;
        }
      `}</style>

      {/* Title Header */}
      <div>
        <div className="section-tag">{t('communityLeaderboard')}</div>
        <h2 className="section-h2 text-neutral">
          {language === 'en' ? 'Karachi Civic Champions' : 'کراچی کے مثالی شہری'}
        </h2>
        <p className="section-desc">
          {language === 'en' 
            ? 'Top citizen guardians active on the Karachi civic grid. Earn XP by reporting and verifying.' 
            : 'کراچی کے فعال ترین محافظ شہری۔ شکایات درج کرنے اور تصدیق کرنے پر رینک حاصل کریں۔'}
        </p>
      </div>

      {/* Grid: Overview stats on top */}
      <div className="leaderboard-grid">
        {/* Total XP Card */}
        <div className="leaderboard-card">
          <div className="leaderboard-card-icon bg-cyan3 border-cyan/20 text-cyan">
            <Star className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">
              {language === 'en' ? 'Your Score' : 'آپ کا اسکور'}
            </div>
            <div className="text-lg font-bold font-space text-neutral select-none mt-0.5" dir="ltr">
              {userReputation.xp} XP
            </div>
          </div>
        </div>

        {/* Level Card */}
        <div className="leaderboard-card">
          <div className="leaderboard-card-icon bg-emerald-500/10 border-emerald-500/25 text-emerald-400">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">
              {language === 'en' ? 'Current Rank' : 'موجودہ رینک'}
            </div>
            <div className="text-sm font-bold font-space text-neutral mt-1">
              {getLevelTranslation(userReputation.level)}
            </div>
          </div>
        </div>

        {/* Streak Card */}
        <div className="leaderboard-card">
          <div className="leaderboard-card-icon bg-amber-500/10 border-amber-500/25 text-amber-400">
            <Zap className="w-5 h-5 animate-bounce" />
          </div>
          <div>
            <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">
              {language === 'en' ? 'Daily Streak' : 'روزانہ اسٹریک'}
            </div>
            <div className="text-lg font-bold font-space text-neutral select-none mt-0.5" dir="ltr">
              {language === 'en' ? '1 Day' : '۱ دن'}
            </div>
          </div>
        </div>
      </div>

      {/* Leaderboard Table List */}
      <div className="leaderboard-table bg-[#07111F]/40 border border-card-border/60 rounded-xl overflow-hidden shadow-xl">
        <div className="leaderboard-header border-b border-card-border/60 p-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-xs font-bold text-neutral uppercase tracking-wider">
              {language === 'en' ? 'Active Contributor Rankings' : 'شہری کارکردگی رینکنگ'}
            </span>
          </div>
        </div>

        {/* Table Column Header Description */}
        <div className="leaderboard-thead bg-[#0d1e30]/50 border-b border-card-border/40 text-[10px] font-bold text-slate-400 uppercase tracking-wider p-4">
          <div>{language === 'en' ? 'Rank' : 'رینک'}</div>
          <div>{language === 'en' ? 'Citizen' : 'شہری'}</div>
          <div className="text-center">{language === 'en' ? 'Reports' : 'رپورٹس'}</div>
          <div className="text-center">{language === 'en' ? 'Verifications' : 'تصدیقیں'}</div>
          <div className="text-center">{language === 'en' ? 'Streak' : 'اسٹریک'}</div>
          <div className="text-end">{language === 'en' ? 'Score' : 'اسکور'}</div>
        </div>

        <div className="divide-y divide-card-border/40">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="leaderboard-row flex items-center justify-between p-4 h-16">
                <div className="w-8 h-5 leaderboard-shimmer-row rounded"></div>
                <div className="flex-1 max-w-xs h-5 leaderboard-shimmer-row rounded mx-4"></div>
                <div className="w-12 h-5 leaderboard-shimmer-row rounded hidden sm:block"></div>
                <div className="w-12 h-5 leaderboard-shimmer-row rounded hidden sm:block"></div>
                <div className="w-12 h-5 leaderboard-shimmer-row rounded hidden sm:block"></div>
                <div className="w-16 h-5 leaderboard-shimmer-row rounded"></div>
              </div>
            ))
          ) : (
            sortedContributors.map((c) => (
              <div 
                key={c.name}
                className={`leaderboard-row ${c.isCurrentUser ? 'current-user bg-cyan/5 border-y border-cyan/15' : ''}`}
              >
                {/* Column 1: Rank Badge */}
                <div className="flex items-center sm:justify-start font-bold">
                  <span className="sm:hidden text-[10px] text-slate-500 mr-2 uppercase tracking-wide">
                    {language === 'en' ? 'Rank: ' : 'رینک: '}
                  </span>
                  <span className="w-8 flex sm:justify-center">{getRankBadge(c.rank)}</span>
                </div>

                {/* Column 2: User details */}
                <div className="flex items-center gap-4">
                  <div>
                    <h4 className={`text-sm font-bold font-space ${c.isCurrentUser ? 'text-cyan' : 'text-neutral'}`}>
                      {c.name}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`inline-block border text-[8px] font-bold px-2 py-0.5 rounded-full ${getBadgeColor(c.level)}`}>
                        {getLevelTranslation(c.level)}
                      </span>
                      {c.isCurrentUser && (
                        <span className="text-[8px] bg-cyan/20 text-cyan border border-cyan/35 px-1.5 py-0.5 rounded font-black uppercase tracking-wider">
                          {language === 'en' ? 'You' : 'آپ'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Column 3: Reports count */}
                <div className="hidden sm:block text-center text-sm font-bold text-slate-300 font-space select-none" dir="ltr">
                  {c.reportsSubmitted}
                </div>

                {/* Column 4: Verifications count */}
                <div className="hidden sm:block text-center text-sm font-bold text-slate-300 font-space select-none" dir="ltr">
                  {c.reportsVerified}
                </div>

                {/* Column 5: Streak days */}
                <div className="hidden sm:block text-center">
                  {c.streak > 0 ? (
                    <span className="inline-flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-lg text-xs font-bold text-amber-400 select-none" dir="ltr">
                      🔥 {c.streak}d
                    </span>
                  ) : (
                    <span className="text-slate-600">-</span>
                  )}
                </div>

                {/* Column 6: XP Score */}
                <div className="hidden sm:block text-end font-bold font-space text-cyan text-sm select-none" dir="ltr">
                  {c.xp} XP
                </div>

                {/* Mobile details block - shown only on mobile */}
                <div className="sm:hidden flex items-center justify-between mt-2 pt-2 border-t border-card-border/30 text-[10px] text-slate-400 w-full">
                  <div className="flex gap-4">
                    <div>
                      <span className="text-slate-500">{language === 'en' ? 'Reports: ' : 'رپورٹس: '}</span>
                      <strong className="text-neutral" dir="ltr">{c.reportsSubmitted}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">{language === 'en' ? 'Verifications: ' : 'تصدیقیں: '}</span>
                      <strong className="text-neutral" dir="ltr">{c.reportsVerified}</strong>
                    </div>
                    {c.streak > 0 && (
                      <div className="text-amber-400 font-bold" dir="ltr">
                        🔥 {c.streak}d
                      </div>
                    )}
                  </div>
                  <div className="font-bold font-space text-cyan text-xs select-none" dir="ltr">
                    {c.xp} XP
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
