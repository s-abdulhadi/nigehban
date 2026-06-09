import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import type { Report } from '../context/AppContext';
import { ShieldCheck, MessageSquare, ArrowLeft, Send, CheckCircle2, Clock, Users } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

interface ReportDetailsProps {
  report: Report;
  onBack: () => void;
}

export const ReportDetails: React.FC<ReportDetailsProps> = ({ report, onBack }) => {
  const { reports, verifyReport, addComment, language, t } = useApp();

  const [commentText, setCommentText] = useState('');
  const [hasVerified, setHasVerified] = useState(false);
  const [animationWidth, setAnimationWidth] = useState('0%');

  const currentReport = reports.find(r => r.id === report.id) || report;

  const verifyAvatars = ['AK', 'SA', 'MR', 'ZB', 'FH', 'SR', 'NA', 'PK', 'IM', 'ZA', 'BK', 'TM'];
  const localAvatars = verifyAvatars.slice(0, Math.min(8, currentReport.verifications));

  const handleVerify = (confirm: boolean) => {
    verifyReport(currentReport.id, confirm);
    setHasVerified(true);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(currentReport.id, commentText);
    setCommentText('');
  };

  const emojiMap: Record<string, string> = {
    water: '💧', flood: '🌊', sewer: '🚧',
    light: '💡', road: '🛣️', garbage: '🗑️'
  };

  const categoryLabels: Record<string, string> = {
    water: 'Water Shortage', flood: 'Flood Risk', sewer: 'Sewer Leakage',
    light: 'No Street Light', road: 'Broken Road', garbage: 'Garbage Overflow'
  };

  const urCategoryLabels: Record<string, string> = {
    water: 'پانی کی قلت', flood: 'سیلاب کا خطرہ', sewer: 'سیوریج کا مسئلہ',
    light: 'بجلی بند ہے', road: 'ٹوٹی سڑک', garbage: 'کچرے کا ڈھیر'
  };

  const steps = [
    { id: 'reported',  label: t('statusReported'),  desc: t('timelineReported') },
    { id: 'verified',  label: t('statusVerified'),  desc: t('timelineVerified') },
    { id: 'assigned',  label: t('statusAssigned'),  desc: t('timelineAssigned') },
    { id: 'resolved',  label: t('statusResolved'),  desc: t('timelineResolved') },
  ];

  const activeIndex   = steps.findIndex(s => s.id === currentReport.status);
  const progressPct   = activeIndex === 0 ? '12%' : activeIndex === 1 ? '45%' : activeIndex === 2 ? '75%' : '100%';

  useEffect(() => {
    const t = setTimeout(() => setAnimationWidth(progressPct), 120);
    return () => clearTimeout(t);
  }, [progressPct]);

  const getTimelineTime = (stepId: string) => {
    const match = currentReport.statusHistory?.find(sh => sh.status === stepId);
    if (!match) return null;
    const d = new Date(match.timestamp);
    return {
      time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: d.toLocaleDateString([], { day: '2-digit', month: 'short', year: '2-digit' }),
    };
  };

  const catLabel = language === 'en' ? categoryLabels[currentReport.type] : urCategoryLabels[currentReport.type];

  const statusBorderColor = {
    reported: 'border-slate-600',
    verified:  'border-cyan/50',
    assigned:  'border-amber-500/50',
    resolved:  'border-emerald-500/50',
  }[currentReport.status] ?? 'border-card-border/60';

  return (
    <div className="fade-up max-w-5xl mx-auto pb-16 pt-5 px-3 sm:px-5 space-y-8">

      {/* ── GHOST BACK LINK ─────────────────────────────── */}
      <button
        onClick={onBack}
        className="group inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-cyan transition-colors duration-200 cursor-pointer select-none"
      >
        <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform duration-200" />
        {language === 'en' ? 'Back to Reports' : 'رپورٹس پر واپس'}
      </button>

      {/* ── MAIN GRID ───────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-7 items-start">

        {/* ━━━━ LEFT COLUMN ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
        <div className="space-y-7">

          {/* Report Hero Card */}
          <div className={`rounded-2xl overflow-hidden border ${statusBorderColor} bg-slate-900/50 shadow-xl`}>

            {/* Hero image / placeholder */}
            {currentReport.photoUrl ? (
              <img src={currentReport.photoUrl} alt={currentReport.title}
                className="w-full h-52 sm:h-64 object-cover" />
            ) : (
              <div className="w-full h-52 sm:h-64 bg-gradient-to-tr from-[#0a1a28] to-[#0d2035] flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,212,255,0.08)_0%,transparent_65%)]" />
                <div className="text-5xl drop-shadow-[0_0_20px_rgba(255,255,255,0.12)] mb-2 select-none">
                  {emojiMap[currentReport.type]}
                </div>
                <div className="text-[11px] font-bold font-space tracking-widest uppercase text-slate-400 select-none">
                  {catLabel}
                </div>
                <div className="absolute bottom-4 right-4 text-[9px] bg-slate-800/80 text-slate-400 px-2.5 py-1 rounded-full font-bold tracking-wider uppercase border border-slate-700/60 select-none">
                  Active Civic Incident
                </div>
              </div>
            )}

            {/* Card body */}
            <div className="p-6 space-y-5">
              {/* Title row */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-space font-bold text-neutral text-lg leading-tight">
                    {catLabel}
                  </h2>
                  <p className="text-sm text-slate-400 mt-0.5">{currentReport.locationName}</p>
                </div>
                <StatusBadge status={currentReport.status} />
              </div>

              {/* Meta strip */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan inline-block" />
                  {language === 'en' ? 'By' : 'از'} <strong className="text-slate-400">{currentReport.reporter}</strong>
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3 h-3" />
                  {getTimelineTime('reported')?.time ?? ''} · {getTimelineTime('reported')?.date ?? currentReport.dateSubmitted}
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="w-3 h-3" />
                  {currentReport.verifications} {language === 'en' ? 'confirmations' : 'تصدیقیں'}
                </span>
              </div>

              {/* Progress bar */}
              <div>
                <div className="flex items-center justify-between text-[9px] uppercase tracking-widest font-bold text-slate-600 mb-2">
                  <span>{language === 'en' ? 'Progress' : 'پیش رفت'}</span>
                  <span className="text-cyan">{progressPct}</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-cyan rounded-full transition-all duration-1000 ease-out shadow-cyan-glow"
                    style={{ width: animationWidth }}
                  />
                </div>
              </div>

              {/* Horizontal status stepper */}
              <div className="grid grid-cols-4 gap-1.5 pt-1">
                {steps.map((s, idx) => {
                  const done    = idx <= activeIndex;
                  const current = idx === activeIndex;
                  return (
                    <div key={s.id} className="flex flex-col items-center text-center gap-1.5">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-300 ${
                        current ? 'bg-cyan text-navy shadow-cyan-glow scale-110 animate-pulse'
                          : done  ? 'bg-emerald-500 text-white'
                          : 'bg-slate-800 text-slate-500'
                      }`}>
                        {done ? '✓' : idx + 1}
                      </div>
                      <span className={`text-[9px] font-semibold leading-tight ${current ? 'text-cyan' : done ? 'text-slate-300' : 'text-slate-600'}`}>
                        {s.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Description */}
              <div className="pt-1 border-t border-card-border/50">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">
                  {language === 'en' ? 'Description' : 'تفصیل'}
                </h4>
                <p className="text-sm text-slate-300 leading-relaxed font-sans">
                  {currentReport.description}
                </p>
              </div>
            </div>
          </div>

          {/* ── TIMELINE TABLE ──────────────────────────── */}
          <div className="rounded-2xl overflow-hidden border border-card-border/60 bg-slate-900/40 shadow-xl">

            {/* Table header */}
            <div className="flex items-center justify-between px-6 py-4 bg-[#07111F]/70 border-b border-card-border/60">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4.5 h-4.5 text-cyan" />
                <span className="font-space font-bold text-neutral text-sm tracking-wide">
                  {t('viewTimeline')}
                </span>
              </div>
              <span className="text-[9px] font-black uppercase tracking-widest text-cyan bg-cyan/10 border border-cyan/20 px-3 py-1 rounded-full">
                {language === 'en'
                  ? `Step ${activeIndex + 1} of ${steps.length}`
                  : `مرحلہ ${activeIndex + 1} / ${steps.length}`}
              </span>
            </div>

            {/* Column header */}
            <div className="grid grid-cols-[44px_1fr_120px] gap-4 px-6 py-3 bg-[#0d1e30]/60 border-b border-card-border/40">
              <div className="text-[9px] font-black uppercase tracking-widest text-slate-600 text-center">#</div>
              <div className="text-[9px] font-black uppercase tracking-widest text-slate-600">
                {language === 'en' ? 'Action' : 'عمل'}
              </div>
              <div className="text-[9px] font-black uppercase tracking-widest text-slate-600 text-right">
                {language === 'en' ? 'Timestamp' : 'وقت'}
              </div>
            </div>

            {/* Rows */}
            <div className="divide-y divide-slate-800/60">
              {steps.map((s, idx) => {
                const done    = idx <= activeIndex;
                const current = idx === activeIndex;
                const pending = idx > activeIndex;
                const ts      = getTimelineTime(s.id);

                return (
                  <div
                    key={s.id}
                    className={`grid grid-cols-[44px_1fr_120px] gap-4 items-center px-6 py-5 transition-all duration-300 ${
                      current ? 'bg-cyan/5 border-l-[3px] border-cyan'
                        : done  ? 'hover:bg-slate-800/20'
                        : 'opacity-40'
                    }`}
                  >
                    {/* Circle */}
                    <div className="flex justify-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black shrink-0 transition-all duration-500 ${
                        current ? 'bg-cyan text-navy shadow-cyan-glow animate-pulse'
                          : done  ? 'bg-emerald-500 text-white'
                          : 'bg-slate-800 border border-slate-700 text-slate-500'
                      }`}>
                        {done ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                      </div>
                    </div>

                    {/* Label + desc */}
                    <div className="min-w-0 space-y-0.5">
                      <div className={`text-sm font-space font-bold leading-tight ${
                        current ? 'text-cyan' : done ? 'text-neutral' : 'text-slate-500'
                      }`}>
                        {s.label}
                      </div>
                      <div className="text-[11px] text-slate-500 leading-snug">
                        {s.desc}
                      </div>
                    </div>

                    {/* Timestamp */}
                    <div className="text-right shrink-0">
                      {ts ? (
                        <div className="inline-flex flex-col items-end gap-0.5">
                          <span className="text-[10px] font-mono font-bold text-cyan bg-cyan/10 border border-cyan/15 px-2 py-0.5 rounded">
                            {ts.time}
                          </span>
                          <span className="text-[9px] font-mono text-slate-500">
                            {ts.date}
                          </span>
                        </div>
                      ) : pending ? (
                        <span className="text-[10px] text-slate-600 italic">
                          {language === 'en' ? 'Pending' : 'زیر التواء'}
                        </span>
                      ) : (
                        <span className="text-slate-700">—</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-6 py-3.5 bg-[#07111F]/50 border-t border-card-border/40">
              <span className="text-[11px] text-slate-500 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                {currentReport.verifications} {language === 'en' ? 'citizen confirmations' : 'شہری تصدیقیں'}
              </span>
              <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${
                currentReport.status === 'resolved' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25'
                  : currentReport.status === 'assigned' ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                  : currentReport.status === 'verified' ? 'text-cyan bg-cyan/10 border-cyan/20'
                  : 'text-slate-400 bg-slate-800 border-slate-700'
              }`}>
                {currentReport.status}
              </span>
            </div>
          </div>

        </div>

        {/* ━━━━ RIGHT COLUMN ━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
        <div className="space-y-6">

          {/* Verification card */}
          <div className="rounded-2xl border border-card-border bg-slate-900/50 overflow-hidden">
            <div className="px-5 pt-5 pb-4 border-b border-card-border/40 space-y-1.5">
              <div className="text-[10px] font-black uppercase tracking-widest text-cyan">
                {language === 'en' ? 'Grid Verification' : 'گرڈ تصدیق'}
              </div>
              <div className="font-space font-bold text-neutral text-sm leading-snug">
                {catLabel} — {currentReport.locationName}
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {language === 'en'
                  ? 'Confirmations help engineering departments schedule response crews.'
                  : 'تصدیق سے محکمہ انجینئرنگ ٹیموں کو تفویض کرتا ہے۔'}
              </p>
            </div>

            <div className="px-5 py-4 space-y-4">
              {hasVerified ? (
                <div className="flex items-center gap-2.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-4 py-3 rounded-xl text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {language === 'en' ? 'Thank you for validating!' : 'تصدیق کا شکریہ!'}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => handleVerify(true)}
                    className="bg-cyan text-navy text-xs font-bold py-3 rounded-xl hover:bg-cyan/85 active:scale-[0.98] transition-all duration-200 min-h-[44px] cursor-pointer"
                  >
                    {t('confirmBtn')}
                  </button>
                  <button
                    onClick={() => handleVerify(false)}
                    className="border border-slate-700 text-slate-300 text-xs font-semibold py-3 rounded-xl hover:bg-slate-800 active:scale-[0.98] transition-all duration-200 min-h-[44px] cursor-pointer"
                  >
                    {t('unverifyBtn')}
                  </button>
                </div>
              )}

              {/* Avatar strip */}
              <div className="flex items-center gap-2.5 pt-1 border-t border-card-border/30">
                <div className="flex -space-x-2">
                  {localAvatars.map((av, i) => (
                    <div
                      key={i}
                      className="w-7 h-7 rounded-full bg-slate-800 border-2 border-[#07111F] flex items-center justify-center text-[8px] font-bold text-slate-300 select-none"
                    >
                      {av}
                    </div>
                  ))}
                  {currentReport.verifications > 8 && (
                    <div className="w-7 h-7 rounded-full bg-slate-700 border-2 border-[#07111F] flex items-center justify-center text-[8px] font-bold text-slate-400 select-none">
                      +{currentReport.verifications - 8}
                    </div>
                  )}
                </div>
                <span className="text-[11px] text-slate-500">
                  {currentReport.verifications} {language === 'en' ? 'neighbors weighed in' : 'پڑوسیوں نے رائے دی'}
                </span>
              </div>
            </div>
          </div>

          {/* Comments card */}
          <div className="rounded-2xl border border-card-border bg-slate-900/40 overflow-hidden">
            <div className="flex items-center gap-2 px-5 py-4 border-b border-card-border/40">
              <MessageSquare className="w-4 h-4 text-cyan shrink-0" />
              <h4 className="font-space font-bold text-neutral text-sm">
                {language === 'en' ? 'Community Comments' : 'تبصرے'}
              </h4>
              {currentReport.comments.length > 0 && (
                <span className="ml-auto text-[9px] font-black text-cyan bg-cyan/10 border border-cyan/20 px-2 py-0.5 rounded-full">
                  {currentReport.comments.length}
                </span>
              )}
            </div>

            <div className="px-5 py-4 space-y-3">
              <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                {currentReport.comments.length === 0 ? (
                  <div className="py-8 text-center text-slate-600 italic text-xs">
                    {t('emptyComments')}
                  </div>
                ) : (
                  currentReport.comments.map(c => (
                    <div key={c.id} className="bg-slate-900/60 border border-card-border/30 rounded-xl p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-bold text-slate-300">{c.author}</span>
                        <span className="text-[8px] bg-slate-800 text-cyan border border-cyan/15 px-2 py-0.5 rounded font-bold uppercase tracking-wide">
                          {c.level}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed font-sans">{c.text}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Comment input */}
              <form onSubmit={handleCommentSubmit} className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  placeholder={language === 'en' ? 'Add a comment…' : 'تبصرہ لکھیں…'}
                  className="flex-1 bg-[#07111F] border border-card-border rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:border-cyan outline-none font-sans min-h-[42px] transition-colors"
                />
                <button
                  type="submit"
                  className="btn-primary px-4 py-2.5 rounded-xl border-none flex items-center justify-center min-h-[42px] cursor-pointer shrink-0"
                >
                  <Send className="w-3.5 h-3.5 text-navy" />
                </button>
              </form>
            </div>
          </div>

        </div>
      </div>

      {/* ── BOTTOM BACK BUTTON ──────────────────────────── */}
      <div className="pt-6 border-t border-card-border/30">
        <button
          onClick={onBack}
          className="w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl font-space font-bold text-sm text-navy bg-cyan hover:bg-cyan/85 active:scale-[0.99] transition-all duration-200 cursor-pointer shadow-cyan-glow"
        >
          <ArrowLeft className="w-4 h-4" />
          {language === 'en' ? 'Back to Reports List' : 'رپورٹس کی فہرست پر جائیں'}
        </button>
        <p className="text-center text-[10px] text-slate-600 mt-2.5 select-none">
          {language === 'en'
            ? 'Your report is being tracked in real-time on the civic grid.'
            : 'آپ کی رپورٹ بلدیاتی گرڈ پر لائیو ٹریک ہو رہی ہے۔'}
        </p>
      </div>

    </div>
  );
};
