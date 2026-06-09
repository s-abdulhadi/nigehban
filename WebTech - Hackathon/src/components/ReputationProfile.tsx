import React from 'react';
import { useApp } from '../context/AppContext';
import { Shield, Award, CheckCircle, Droplet } from 'lucide-react';

export const ReputationProfile: React.FC = () => {
  const { userReputation, language, t } = useApp();

  // Determine XP requirements
  let nextLevelName = 'Contributor';
  let nextLevelXp = 100;
  let prevLevelXp = 0;

  if (userReputation.level === 'Contributor') {
    nextLevelName = 'Community Guardian';
    nextLevelXp = 300;
    prevLevelXp = 100;
  } else if (userReputation.level === 'Community Guardian') {
    nextLevelName = 'City Champion';
    nextLevelXp = 600;
    prevLevelXp = 300;
  } else if (userReputation.level === 'City Champion') {
    nextLevelName = 'Max Level';
    nextLevelXp = 1000;
    prevLevelXp = 600;
  }

  const progressPercent = Math.min(
    100,
    ((userReputation.xp - prevLevelXp) / (nextLevelXp - prevLevelXp)) * 100
  );

  // Hardcode badge metadata for visuals
  const badgeDetails: Record<string, { desc: string, icon: string }> = {
    'First Step': { desc: 'Submitted your first civic incident report in Karachi.', icon: '🏆' },
    'Eagle Eye': { desc: 'Helped verify or flag 5 reports around your neighborhood.', icon: '👁️' },
    'Active Builder': { desc: 'Accumulated over 100 XP through community actions.', icon: '🛠️' },
    'Guardian Crest': { desc: 'Earned Community Guardian status with 300+ XP.', icon: '🛡️' },
    'Karachi Protector': { desc: 'Attained City Champion rank protecting civic grids.', icon: '👑' }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12 text-left">
      {/* Profiler Card */}
      <section className="bg-gradient-to-br from-[#07111F] to-[#0D1E36] border border-navy-border rounded-3xl p-6 relative overflow-hidden shadow-lg flex flex-col md:flex-row items-center gap-6">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-cyan/5 blur-[80px] pointer-events-none"></div>

        {/* Profile Avatar / Shield Badge */}
        <div className="relative flex-shrink-0">
          <div className="w-24 h-24 bg-cyan/10 border-2 border-cyan/40 text-cyan rounded-full flex items-center justify-center shadow-cyan-glow relative">
            <Shield className="w-12 h-12" />
            <span className="absolute -bottom-1 bg-cyan text-navy-dark text-[9px] font-black uppercase px-2 py-0.5 rounded-full font-space tracking-wide border border-navy-dark">
              🛡️ Rank
            </span>
          </div>
        </div>

        {/* Profile Details */}
        <div className="flex-1 space-y-3 w-full">
          <div>
            <span className="text-[10px] bg-cyan/15 text-cyan border border-cyan/25 px-2 py-0.5 rounded uppercase font-semibold font-sans tracking-wide">
              {userReputation.level}
            </span>
            <h2 className="font-space font-bold text-xl md:text-2xl text-neutral mt-1">
              {language === 'en' ? 'Citizen Advocate' : 'شہری محافظ'}
            </h2>
            <p className="text-xs text-slate-400">Karachi Civic Grid member since 2026</p>
          </div>

          {/* XP Progress Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-semibold text-slate-400">
              <span>{t('xpProgress')}</span>
              <span>{userReputation.xp} / {nextLevelXp} XP</span>
            </div>
            <div className="w-full h-2.5 bg-navy-dark border border-navy-border rounded-full overflow-hidden">
              <div
                className="h-full bg-cyan transition-all duration-500 shadow-cyan-glow"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex justify-between text-[9px] text-slate-500">
              <span>{userReputation.level}</span>
              <span>{nextLevelName}</span>
            </div>
          </div>
        </div>
      </section>

      {/* DYNAMIC CIVIC IMPACT METRICS */}
      <section className="space-y-3">
        <div className="text-xs uppercase font-bold text-slate-500 tracking-wider">
          Your Neighborhood Impact Telemetry
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-navy-card border border-navy-border rounded-2xl p-4 text-center">
            <Award className="w-5 h-5 text-cyan mx-auto mb-2" />
            <span className="text-xl font-space font-bold text-neutral leading-none block">
              {userReputation.reportsSubmitted}
            </span>
            <span className="text-[9px] text-slate-500 font-semibold uppercase mt-1 block">Reports File</span>
          </div>

          <div className="bg-navy-card border border-navy-border rounded-2xl p-4 text-center">
            <CheckCircle className="w-5 h-5 text-success mx-auto mb-2" />
            <span className="text-xl font-space font-bold text-success leading-none block">
              {userReputation.reportsVerified}
            </span>
            <span className="text-[9px] text-slate-500 font-semibold uppercase mt-1 block">Verified Checks</span>
          </div>

          <div className="bg-navy-card border border-navy-border rounded-2xl p-4 text-center">
            <Droplet className="w-5 h-5 text-cyan mx-auto mb-2 animate-bounce" />
            <span className="text-xl font-space font-bold text-neutral leading-none block">
              {(userReputation.reportsVerified * 250).toLocaleString()}
            </span>
            <span className="text-[9px] text-slate-500 font-semibold uppercase mt-1 block">Gal Water Guarded</span>
          </div>
        </div>
      </section>

      {/* BADGES & Ranks */}
      <section className="space-y-3">
        <div className="text-xs uppercase font-bold text-slate-500 tracking-wider">
          Earned Merit Badges ({userReputation.badges.length})
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {userReputation.badges.map((badge) => {
            const details = badgeDetails[badge] || { desc: 'Awarded for active civic participation.', icon: '🛡️' };
            return (
              <div key={badge} className="bg-navy-card border border-navy-border rounded-2xl p-4 flex gap-3.5 items-start">
                <div className="text-3xl p-1 bg-navy-dark rounded-xl border border-navy-border shrink-0">
                  {details.icon}
                </div>
                <div>
                  <h4 className="font-space font-bold text-sm text-neutral">{badge}</h4>
                  <p className="text-[10px] text-slate-400 leading-snug mt-1 font-sans">{details.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
