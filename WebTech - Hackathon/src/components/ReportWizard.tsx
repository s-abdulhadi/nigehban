import React, { useState, useRef, useEffect } from 'react';
import { useApp, type IssueType, type Report } from '../context/AppContext';
import { Mic, Upload, MapPin, AlertTriangle } from 'lucide-react';

const KARACHI_SECTORS = [
  { name: 'Gulshan-e-Iqbal', coordinates: [0.55, 0.3] as [number, number] },
  { name: 'DHA', coordinates: [0.2, 0.6] as [number, number] },
  { name: 'Korangi', coordinates: [0.35, 0.4] as [number, number] },
  { name: 'Lyari', coordinates: [0.25, 0.65] as [number, number] },
  { name: 'SITE Area', coordinates: [0.4, 0.2] as [number, number] },
  { name: 'Clifton', coordinates: [0.3, 0.75] as [number, number] }
];

export const ReportWizard: React.FC = () => {
  const { 
    addReport, 
    verifyReport,
    language, 
    userReputation, 
    checkDuplicateReport,
    checkRateLimit,
    t,
    showToast
  } = useApp();
  
  const [wizStep, setWizStep] = useState(0);
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const [selectedIssue, setSelectedIssue] = useState<IssueType>('water');
  const [descText, setDescText] = useState('');
  const [photo, setPhoto] = useState<string>('');
  
  // Geolocation states
  const [coordinates, setCoordinates] = useState<[number, number] | null>(null);
  const [selectedSector, setSelectedSector] = useState<string>('Gulshan-e-Iqbal');
  const [geoError, setGeoError] = useState<string>('');
  const [isLocating, setIsLocating] = useState<boolean>(false);

  // Simulated voice states
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);

  // Verification simulation state
  const [verifyCount, setVerifyCount] = useState(8);
  const [verifyAvatars, setVerifyAvatars] = useState<string[]>(['AK', 'SA', 'MR', 'ZB']);
  const [hasVerified, setHasVerified] = useState(false);

  // Duplicate Check warning
  const [duplicateReport, setDuplicateReport] = useState<Report | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const issueTypes = [
    { icon: '💧', label: 'Water Shortage', urLabel: 'پانی کی قلت', key: 'water' as IssueType, descKey: 'descWater' },
    { icon: '🌊', label: 'Flood Risk', urLabel: 'سیلاب کا خطرہ', key: 'flood' as IssueType, descKey: 'descFlood' },
    { icon: '🚧', label: 'Sewer Leakage', urLabel: 'سیوریج کا اخراج', key: 'sewer' as IssueType, descKey: 'descSewer' },
    { icon: '💡', label: 'No Street Light', urLabel: 'بجلی بند ہے', key: 'light' as IssueType, descKey: 'descLight' },
    { icon: '🛣️', label: 'Broken Road', urLabel: 'ٹوٹی ہوئی سڑک', key: 'road' as IssueType, descKey: 'descRoad' },
    { icon: '🗑️', label: 'Garbage Overflow', urLabel: 'کچرے کا ڈھیر', key: 'garbage' as IssueType, descKey: 'descGarbage' },
  ];

  const levels = [
    { icon: '👁️', level: t('levelObserver'), urLevel: 'نگران', desc: 'Just getting started. Exploring the city.', urDesc: 'سفر شروع ہوا ہے۔ شہر کا جائزہ لے رہے ہیں۔', color: '#4a6a84', pct: 20 },
    { icon: '✍️', level: t('levelContributor'), urLevel: 'مددگار', desc: 'Actively reporting issues in your area.', urDesc: 'اپنے پڑوس میں مسائل رپورٹ کر رہے ہیں۔', color: '#00D4FF', pct: 45 },
    { icon: '🛡️', level: t('levelGuardian'), urLevel: 'محافظ', desc: 'Trusted voice. High verification accuracy.', urDesc: 'معتبر رکن۔ اعلیٰ تصدیق کی شرح۔', color: '#22C55E', pct: 70 },
    { icon: '🏆', level: t('levelChampion'), urLevel: 'ہیرو', desc: 'Top-tier civic leader. City-wide impact.', urDesc: 'اعلیٰ درجے کا شہری رہنما۔ شہر بھر پر اثر۔', color: '#F59E0B', pct: 100 },
  ];

  // Set the wizard dirty flag inside localStorage so tab navigation warns
  const isDirty = wizStep > 0 && wizStep < 5;
  useEffect(() => {
    if (isDirty) {
      localStorage.setItem('nigehban_wiz_dirty', 'true');
    } else {
      localStorage.removeItem('nigehban_wiz_dirty');
    }
    return () => {
      localStorage.removeItem('nigehban_wiz_dirty');
    };
  }, [isDirty, wizStep]);

  // Navigate with direction
  const goToStep = (step: number) => {
    setDirection(step > wizStep ? 'forward' : 'backward');
    setWizStep(step);
  };

  // Trigger browser geolocation
  const triggerGeolocation = () => {
    setIsLocating(true);
    setGeoError('');
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          
          // Karachi bounding coordinates
          const normX = Math.max(0.1, Math.min(0.9, (lng - 66.90) / 0.35));
          const normY = Math.max(0.1, Math.min(0.9, (25.15 - lat) / 0.40));
          
          setCoordinates([normX, normY]);
          setIsLocating(false);
          showToast(language === 'ur' ? "جی پی ایس لوکیشن مل گئی!" : "GPS coordinates acquired successfully!", "success");
        },
        (error) => {
          console.warn("Geolocation error:", error);
          setGeoError(language === 'ur' ? 'جی پی ایس سروس دستیاب نہیں۔ دستی انتخاب کریں' : 'GPS unavailable. Falling back to manual sector dropdown.');
          setIsLocating(false);
          // Auto assign first sector
          const sector = KARACHI_SECTORS.find(s => s.name === selectedSector) || KARACHI_SECTORS[0];
          setCoordinates(sector.coordinates);
        }
      );
    } else {
      setGeoError('Browser does not support Geolocation API.');
      setIsLocating(false);
      const sector = KARACHI_SECTORS.find(s => s.name === selectedSector) || KARACHI_SECTORS[0];
      setCoordinates(sector.coordinates);
    }
  };

  useEffect(() => {
    if (wizStep === 2) {
      triggerGeolocation();
    }
  }, [wizStep]);

  const handleSectorChange = (sectorName: string) => {
    setSelectedSector(sectorName);
    const sector = KARACHI_SECTORS.find(s => s.name === sectorName);
    if (sector) {
      setCoordinates(sector.coordinates);
    }
  };

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
        goToStep(2);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVoiceTranscription = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      // Fallback mock simulation
      setIsRecording(true);
      setTimeout(() => {
        setIsRecording(false);
        setIsTranscribing(true);
        setTimeout(() => {
          const mockUrdu = language === 'ur' 
            ? 'اس گلی میں گٹر کا پانی بہہ رہا ہے، سخت بدبو ہے اور چلنے کا راستہ بند ہے۔' 
            : 'Sewerage overflowing on this street. Bad smell and road blocked.';
          setDescText(mockUrdu);
          setIsTranscribing(false);
        }, 1500);
      }, 2000);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'ur' ? 'ur-PK' : 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onerror = (e: any) => {
      console.error(e);
      setIsRecording(false);
      showToast(language === 'ur' ? 'آواز کی شناخت میں خرابی۔ براہ کرم دستی طور پر ٹائپ کریں۔' : "Speech recognition error. Please type manually.", "error");
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.onresult = (event: any) => {
      const resultText = event.results[0][0].transcript;
      setDescText(resultText);
    };

    recognition.start();
  };

  const handleWizardSubmit = () => {
    // Check rate limiting first
    if (!checkRateLimit()) {
      showToast(t('rateLimitNotice'), 'error');
      return;
    }

    // Check Duplicate check
    const dup = checkDuplicateReport(selectedIssue, selectedSector);
    if (dup) {
      setDuplicateReport(dup);
      return;
    }

    addReport({
      type: selectedIssue,
      title: `${selectedIssue.toUpperCase()} Issue in ${selectedSector}`,
      description: descText || 'Reported via civic core dashboard.',
      locationName: `${selectedSector}, Karachi`,
      coordinates: coordinates || [0.5, 0.5],
      photoUrl: photo, // If empty, we render fallback illustrations on details view
      status: 'reported',
      reporter: 'You (Citizen)',
      reporterLevel: userReputation.level
    });
    goToStep(5);
  };

  const handleConfirmExisting = () => {
    if (duplicateReport) {
      verifyReport(duplicateReport.id, true);
      resetWiz();
      showToast(language === 'ur' ? "موجودہ رپورٹ میں تصدیق شامل کر دی گئی ہے!" : "Added verification to existing report!", "success");
    }
  };

  const resetWiz = () => {
    goToStep(0);
    setDescText('');
    setPhoto('');
    setDuplicateReport(null);
    setCoordinates(null);
  };

  const handleSimulateVerify = (confirm: boolean) => {
    if (confirm) {
      setVerifyCount(prev => prev + 1);
      const initials = ['FH', 'SR', 'NA', 'PK', 'IM', 'ZA', 'BK', 'TM'];
      const newInitial = initials[Math.floor(Math.random() * initials.length)];
      setVerifyAvatars(prev => [...prev, newInitial]);
    }
    setHasVerified(true);
  };

  // Step Indicators
  const pips = Array.from({ length: 5 }, (_, i) => (
    <div 
      key={i} 
      className={`step-pip ${i < wizStep ? 'done' : i === wizStep ? 'active scale-125 shadow-cyan-glow bg-cyan border-cyan' : ''} transition-all duration-300`}
    />
  ));

  const currentType = issueTypes.find(t => t.key === selectedIssue) || issueTypes[0];

  return (
    <div className="space-y-12 pt-6">
      {/* Styles for transition sliding */}
      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(35px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideInLeft {
          from { transform: translateX(-35px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        .animate-slide-in-right {
          animation: slideInRight 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-slide-in-left {
          animation: slideInLeft 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>

      {/* REPORT WIZARD WRAPPER */}
      <section className="custom-section py-8 relative">
        <div className="section-inner text-left">
          <div className="section-tag">{language === 'en' ? 'Civic Action' : 'شہری اقدام'}</div>
          <h2 className="section-h2 text-neutral">{language === 'en' ? 'Report an Issue' : 'مسئلے کی اطلاع دیں'}</h2>
          <p className="section-desc">
            {language === 'en' ? 'Takes under 20 seconds. Your report triggers real action.' : 'صرف ۲۰ سیکنڈ لگتے ہیں۔ آپ کی رپورٹ پر فوراً کارروائی شروع ہوتی ہے۔'}
          </p>

          {/* Fullscreen Overlay on Mobile, Card on Desktop */}
          <div className="wizard-wrap fixed inset-0 z-50 bg-[#07111F] p-5 flex flex-col justify-between overflow-y-auto sm:relative sm:inset-auto sm:z-0 sm:bg-[#07111F]/50 sm:p-6 sm:border sm:border-card-border/60 sm:rounded-2xl mt-6">
            
            {/* Steps bar with "Step X of 5" visible on mobile */}
            <div className="w-full flex flex-col gap-2.5 mb-6">
              <div className="flex justify-between items-center sm:hidden text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                <span>{language === 'en' ? `Step ${wizStep + 1} of 5` : `مرحلہ ${wizStep + 1} ۵ میں سے`}</span>
                <span className="text-cyan font-space font-semibold">
                  {wizStep === 0 && (language === 'en' ? 'Category' : 'زمرہ')}
                  {wizStep === 1 && (language === 'en' ? 'Photo' : 'تصویر')}
                  {wizStep === 2 && (language === 'en' ? 'Location' : 'مقام')}
                  {wizStep === 3 && (language === 'en' ? 'Details' : 'تفصیلات')}
                  {wizStep === 4 && (language === 'en' ? 'Review' : 'جائزہ')}
                </span>
              </div>
              <div className="wizard-steps-bar flex items-center justify-between w-full h-1 bg-slate-800 rounded relative">
                {pips}
              </div>
            </div>

            {/* Wizard Body Container with Key trigger */}
            <div key={wizStep} className={`wizard-body flex-1 py-4 ${direction === 'forward' ? 'animate-slide-in-right' : 'animate-slide-in-left'}`}>
              
              {/* STEP 0: CHOOSE CATEGORY */}
              {wizStep === 0 && (
                <div className="space-y-4 text-left">
                  <div className="wizard-title text-neutral text-base md:text-lg font-bold">{t('wizardTitle')}</div>
                  <div className="wizard-sub text-xs md:text-sm text-slate-400">{t('wizardSelect')}</div>
                  
                  {/* Category grid: 2 columns on mobile, 3 columns on desktop */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {issueTypes.map((type) => (
                      <div 
                        key={type.key}
                        className={`p-4 rounded-xl border flex flex-col justify-between text-left cursor-pointer transition-all duration-300 min-h-[110px] sm:min-h-[130px] hover:scale-[1.03] select-none ${
                          selectedIssue === type.key 
                            ? 'border-cyan bg-cyan/5 shadow-cyan-glow' 
                            : 'border-slate-800 bg-[#0d1e30]/30 hover:border-slate-700'
                        }`}
                        onClick={() => setSelectedIssue(type.key)}
                      >
                        <div className="text-2xl sm:text-3xl mb-1">{type.icon}</div>
                        <div>
                          <div className="text-xs sm:text-sm font-space font-bold text-neutral leading-tight">
                            {language === 'en' ? type.label : type.urLabel}
                          </div>
                          <div className="text-[9px] text-slate-400 font-medium mt-1 leading-snug">
                            {t(type.descKey)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 1: PHOTO UPLOAD */}
              {wizStep === 1 && (
                <div className="space-y-4">
                  <div className="wizard-title text-neutral text-base md:text-lg font-bold text-center">
                    {language === 'en' ? 'Add a photo' : 'تصویر شامل کریں'}
                  </div>
                  <div className="wizard-sub text-xs md:text-sm text-slate-400 text-center">
                    {language === 'en' ? 'A clear photo increases verification speed by 3×' : 'واضح تصویر سے مسئلہ حل کرنے کی رفتار ۳ گنا تیز ہو جاتی ہے'}
                  </div>
                  
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    accept="image/*" 
                    className="hidden" 
                  />
                  
                  {photo ? (
                    <div className="relative max-w-xs mx-auto border border-card-border rounded-xl overflow-hidden shadow-cyan-glow">
                      <img src={photo} alt="Upload Preview" className="w-full h-48 object-cover" />
                      <button 
                        onClick={() => setPhoto('')}
                        className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-slate-100 text-[10px] font-bold px-2.5 py-1.5 rounded-full cursor-pointer"
                      >
                        ✕ Remove
                      </button>
                    </div>
                  ) : (
                    <div 
                      className="photo-drop border border-dashed border-slate-700/60 p-8 rounded-xl bg-slate-900/30 text-center cursor-pointer hover:border-cyan transition duration-300 min-h-[160px] flex flex-col justify-center items-center" 
                      onClick={handleFileClick}
                    >
                      <Upload className="w-8 h-8 text-cyan mb-2" />
                      <div className="photo-drop-text text-xs text-slate-300">
                        {t('dropPhoto')}
                        <span className="block text-[9px] text-slate-500 mt-1">JPG, PNG up to 10MB</span>
                      </div>
                    </div>
                  )}

                  <div className="text-center mt-2">
                    <button 
                      className="btn-back text-cyan hover:underline text-xs min-h-[44px] px-4 font-bold cursor-pointer" 
                      onClick={() => goToStep(2)}
                    >
                      {language === 'en' ? 'Skip for now' : 'ابھی چھوڑیں'}
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: CONFIRM LOCATION */}
              {wizStep === 2 && (
                <div className="space-y-4 text-left">
                  <div className="wizard-title text-neutral text-base md:text-lg font-bold">
                    {language === 'en' ? 'Confirm location' : 'لوکیشن کی تصدیق کریں'}
                  </div>
                  <div className="wizard-sub text-xs md:text-sm text-slate-400">
                    {language === 'en' ? 'Confirm sector or wait for GPS coordination detection' : 'سیکٹر کی تصدیق کریں یا جی پی ایس لوکیشن کا انتظار کریں'}
                  </div>
                  
                  <div className="location-preview border border-slate-800 p-6 rounded-xl bg-slate-900/40 text-center flex flex-col items-center justify-center">
                    <div className="flex flex-col items-center gap-2">
                      <MapPin className={`w-8 h-8 text-critical ${isLocating ? 'animate-bounce' : ''}`} />
                      {coordinates ? (
                        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-500/20 px-2 py-0.5 rounded">
                          Coordinates: [{coordinates[0].toFixed(3)}, {coordinates[1].toFixed(3)}]
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500">Retrieving position...</span>
                      )}
                    </div>
                  </div>

                  {geoError && (
                    <div className="text-[10px] text-yellow-500 bg-yellow-950/20 border border-yellow-500/30 px-3 py-2 rounded-lg text-center">
                      ⚠️ {geoError}
                    </div>
                  )}

                  <div className="space-y-1 mt-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {language === 'en' ? 'Karachi Sector Fallback' : 'کراچی بلدیاتی سیکٹر'}
                    </label>
                    <select
                      className="w-full bg-slate-900 border border-card-border rounded-xl px-3 py-2 text-xs text-slate-300 font-semibold focus:outline-none focus:border-cyan min-h-[44px] cursor-pointer"
                      value={selectedSector}
                      onChange={(e) => handleSectorChange(e.target.value)}
                    >
                      {KARACHI_SECTORS.map((s) => (
                        <option key={s.name} value={s.name}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* STEP 3: DESCRIBE ISSUE */}
              {wizStep === 3 && (
                <div className="space-y-4 text-left">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div>
                      <div className="wizard-title text-neutral text-base md:text-lg font-bold">
                        {language === 'en' ? 'Describe the issue' : 'تفصیل درج کریں'}
                      </div>
                      <div className="wizard-sub text-xs md:text-sm text-slate-400">
                        {language === 'en' ? 'A sentence or two helps authorities respond faster' : 'ایک یا دو جملے انتظامیہ کو فوری کارروائی میں مدد دیتے ہیں'}
                      </div>
                    </div>

                    <button 
                      onClick={handleVoiceTranscription}
                      disabled={isRecording || isTranscribing}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-[10px] font-semibold border transition cursor-pointer min-h-[44px] ${
                        isRecording 
                          ? 'bg-red-500/10 text-red-400 border-red-500/30 animate-pulse' 
                          : isTranscribing 
                            ? 'bg-cyan3 text-cyan border-cyan/30' 
                            : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                      }`}
                    >
                      <Mic className="w-3.5 h-3.5 text-cyan animate-pulse" />
                      <span>
                        {isRecording 
                          ? (language === 'ur' ? 'سن رہا ہوں...' : 'Listening...') 
                          : isTranscribing 
                            ? (language === 'ur' ? 'تحریر ہو رہا ہے...' : 'Transcribing...') 
                            : t('audioRecord')}
                      </span>
                    </button>
                  </div>

                  <textarea 
                    className="desc-input border border-slate-800 w-full p-3 rounded-xl bg-slate-900 focus:border-cyan outline-none text-slate-200 text-xs font-sans" 
                    rows={4}
                    placeholder={language === 'en' ? "e.g. Water has been out for 3 days. Affecting 4 apartment buildings on this street." : "مثلاً: ۲ دن سے پانی بند ہے اور سڑک پر گٹر کا گندا پانی بھی ابل رہا ہے۔"}
                    value={descText}
                    onChange={(e) => setDescText(e.target.value)}
                  />

                  {/* Suggestions tags */}
                  <div className="flex flex-wrap gap-2 mt-2">
                    {[
                      language === 'en' ? 'No water for 2+ days' : '۲ دن سے پانی بند ہے', 
                      language === 'en' ? 'Street flooding' : 'سیلابی پانی جمع ہے', 
                      language === 'en' ? 'Sewer smell' : 'گندے پانی کی بدبو ہے', 
                      language === 'en' ? 'Manhole open' : 'گٹر کا ڈھکن غائب ہے'
                    ].map((s) => (
                      <span 
                        key={s}
                        className="text-[10px] font-semibold px-2.5 py-1.5 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-cyan/30 cursor-pointer text-slate-300 transition-all select-none min-h-[30px] flex items-center"
                        onClick={() => setDescText(s)}
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 4: REVIEW & SUBMIT */}
              {wizStep === 4 && (
                <div className="space-y-4 text-left">
                  <div className="wizard-title text-neutral text-base md:text-lg font-bold">
                    {language === 'en' ? 'Review & Submit' : 'جائزہ لیں اور جمع کریں'}
                  </div>
                  <div className="wizard-sub text-xs md:text-sm text-slate-400">
                    {language === 'en' ? 'Confirm the details before sending' : 'بھیجنے سے پہلے تفصیلات کی تصدیق کریں'}
                  </div>
                  
                  {duplicateReport ? (
                    <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 space-y-3">
                      <div className="flex gap-2 text-red-400 font-bold text-xs">
                        <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                        <span>{t('spamWarning')}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        A duplicate active report ({duplicateReport.title}) was filed in {selectedSector} in the last 24 hours.
                      </div>
                      <div className="flex gap-3">
                        <button 
                          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-slate-100 font-bold rounded-lg text-xs transition min-h-[44px] cursor-pointer"
                          onClick={handleConfirmExisting}
                        >
                          {t('confirmExisting')}
                        </button>
                        <button 
                          className="px-4 py-2 border border-slate-700 hover:bg-slate-800 text-slate-300 font-medium rounded-lg text-xs transition min-h-[44px] cursor-pointer"
                          onClick={() => setDuplicateReport(null)}
                        >
                          Ignore & Submit New
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-slate-900/40 border border-card-border rounded-xl overflow-hidden">
                      <div className="review-row px-4 py-3 flex justify-between border-b border-card-border/40 text-xs">
                        <span className="text-slate-400 font-medium">Type</span>
                        <span className="review-val font-semibold text-neutral">{currentType.icon} {language === 'en' ? currentType.label : currentType.urLabel}</span>
                      </div>
                      <div className="review-row px-4 py-3 flex justify-between border-b border-card-border/40 text-xs">
                        <span className="text-slate-400 font-medium">Location</span>
                        <span className="review-val font-semibold text-neutral">{selectedSector}, Karachi</span>
                      </div>
                      {photo && (
                        <div className="review-row px-4 py-3 flex justify-between items-center border-b border-card-border/40 text-xs">
                          <span className="text-slate-400 font-medium">Attachment</span>
                          <img src={photo} alt="Attached Preview" className="w-12 h-12 object-cover rounded border border-card-border" />
                        </div>
                      )}
                      <div className="review-row px-4 py-3 flex justify-between text-xs">
                        <span className="text-slate-400 font-medium">Description</span>
                        <span className="review-val truncate max-w-[220px] font-semibold text-neutral">{descText || 'No description added'}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 5: SUCCESS STATE */}
              {wizStep === 5 && (
                <div className="success-state text-center py-6">
                  <div className="success-ripple w-12 h-12 bg-emerald-500 text-navy font-bold rounded-full flex items-center justify-center text-xl mx-auto mb-4 animate-bounce">✓</div>
                  <div className="font-space text-neutral text-lg font-bold mb-1.5">
                    {t('successHeader')}
                  </div>
                  <div className="text-xs text-slate-400 mb-5 max-w-sm mx-auto">
                    {t('successSub')}
                  </div>
                  <div className="flex justify-center mb-12">
                    <div className="bg-cyan3 border border-cyan/20 rounded-xl px-8 py-4 text-center inline-flex flex-col items-center">
                      <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest">Report ID</div>
                      <div className="font-space font-bold text-cyan text-base mt-0.5">
                        #{Math.floor(Math.random() * 1000 + 2800)}
                      </div>
                    </div>
                  </div>
                  <button className="btn-primary px-6 py-3 text-xs rounded-xl cursor-pointer min-h-[44px]" onClick={resetWiz}>
                    Report Another Issue
                  </button>
                </div>
              )}
            </div>

            {/* Wizard Footer Controls - Sticky overlay on Mobile, normal on Desktop */}
            {wizStep < 5 && (
              <div className="wizard-footer flex justify-between items-center mt-6 border-t border-card-border/30 pt-4 w-full bg-[#07111F] sm:bg-transparent">
                {wizStep > 0 ? (
                  <button 
                    className="btn-back text-xs font-semibold hover:text-cyan transition px-4 py-2.5 min-h-[44px] cursor-pointer" 
                    onClick={() => goToStep(wizStep - 1)}
                  >
                    ← Back
                  </button>
                ) : (
                  <div />
                )}

                {wizStep < 4 ? (
                  <button 
                    className="btn-next text-xs font-bold shadow-cyan-glow transition-all px-6 py-2.5 bg-cyan text-navy rounded-lg cursor-pointer min-h-[44px]" 
                    onClick={() => {
                      if (wizStep === 1 && !photo) {
                        goToStep(2);
                      } else {
                        goToStep(wizStep + 1);
                      }
                    }}
                  >
                    Continue →
                  </button>
                ) : (
                  <button 
                    className="btn-next text-xs font-bold text-slate-100 bg-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-500/10 border-none transition-all px-6 py-2.5 rounded-lg cursor-pointer min-h-[44px]" 
                    onClick={handleWizardSubmit}
                    disabled={!!duplicateReport}
                  >
                    Submit Report ✓
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* TRUST VERIFICATION EXPLAINER CARD */}
      <section className="custom-section py-0 max-w-6xl mx-auto">
        <div className="section-inner text-left">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            {/* Left side text and static detail preview */}
            <div className="space-y-4">
              <div className="section-tag">{language === 'en' ? 'Trust System' : 'ٹرسٹ سسٹم'}</div>
              <h2 className="section-h2 text-neutral">
                {language === 'en' ? 'Verify, Don\'t Just Vote' : 'صرف ووٹ نہ دیں، تصدیق کریں'}
              </h2>
              <p className="section-desc">
                {language === 'en' ? 'Our verification is human, not algorithmic. Every confirmation matters.' : 'ہماری تصدیق انسانی ہے، الگورتھمک نہیں۔ ہر شہری کی گواہی اہمیت رکھتی ہے۔'}
              </p>
              
              {/* Static Airbnb Style Detail Card */}
              <div className="detail-card bg-slate-900/50 border border-card-border p-5 rounded-2xl text-left">
                <div className="detail-img text-2xl mb-2">💧</div>
                <div className="detail-body">
                  <div className="font-space font-bold text-neutral text-base mb-1">
                    Water Contamination — Gulshan-e-Iqbal Block 13
                  </div>
                  <div className="text-[11px] text-slate-400 mb-5">
                    Reported by Citizen #4821 · 3 hours ago · {verifyCount} confirmations
                  </div>
                  
                  <div className="relative h-1 bg-slate-800 rounded mb-4 overflow-hidden">
                    <div className="absolute left-0 top-0 h-full bg-emerald-500" style={{ width: '75%' }}></div>
                  </div>
                  
                  <div className="detail-status-track flex justify-between items-center text-[10px]">
                    <div className="track-step flex flex-col items-center">
                      <div className="track-dot done font-bold bg-emerald-500 text-navy w-5 h-5 rounded-full flex items-center justify-center mb-1">✓</div>
                      <div className="track-label text-slate-300">Reported</div>
                    </div>
                    <div className="track-step flex flex-col items-center">
                      <div className="track-dot done font-bold bg-emerald-500 text-navy w-5 h-5 rounded-full flex items-center justify-center mb-1">✓</div>
                      <div className="track-label text-slate-300">Verified</div>
                    </div>
                    <div className="track-step flex flex-col items-center">
                      <div className="track-dot active font-bold bg-cyan text-navy w-5 h-5 rounded-full flex items-center justify-center mb-1 animate-pulse">→</div>
                      <div className="track-label text-cyan font-bold">Assigned</div>
                    </div>
                    <div className="track-step flex flex-col items-center">
                      <div className="track-dot pending font-bold border border-slate-700 text-slate-500 w-5 h-5 rounded-full flex items-center justify-center mb-1">○</div>
                      <div className="track-label text-slate-500">Resolved</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right side live interactive voting card */}
            <div className="flex justify-center">
              <div className="verify-card bg-slate-900/50 p-5 rounded-2xl border border-card-border w-full max-w-sm text-left">
                <div className="verify-img text-2xl mb-2">🚧</div>
                <div className="verify-report-title font-space font-bold text-neutral text-base">Sewer Leak — DHA Phase 4, Street 12</div>
                <div className="verify-meta text-[11px] text-slate-400 mb-4">
                  Reported 1h ago · Near Defence View · {verifyCount} confirmations
                </div>
                
                {hasVerified ? (
                  <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-4 py-2.5 rounded-xl text-center text-xs font-semibold animate-pulse">
                    ✓ Thank you for validating the Karachi civic grid!
                  </div>
                ) : (
                  <div className="verify-btns flex gap-2 w-full">
                    <button className="v-btn v-confirm flex-1 bg-cyan text-navy text-xs font-bold py-2.5 rounded-xl cursor-pointer min-h-[44px]" onClick={() => handleSimulateVerify(true)}>
                      ✓ Confirm Issue
                    </button>
                    <button className="v-btn v-deny flex-1 border border-slate-700 text-slate-300 text-xs font-semibold py-2.5 rounded-xl cursor-pointer min-h-[44px]" onClick={() => handleSimulateVerify(false)}>
                      ✕ Reject
                    </button>
                  </div>
                )}

                <div className="verify-count mt-4 flex items-center gap-2">
                  <div className="verify-avatars flex -space-x-2">
                    {verifyAvatars.map((av, index) => (
                      <div key={index} className="v-avatar bg-slate-800 text-slate-200 text-[9px] w-6 h-6 rounded-full flex items-center justify-center border border-navy font-bold" style={{ animation: 'fade-up 0.3s ease-out' }}>
                        {av}
                      </div>
                    ))}
                  </div>
                  <span className="text-[11px] font-medium text-slate-400">
                    {verifyCount} neighbors have weighed in
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CITIZEN REPUTATION ROCKS */}
      <section className="custom-section py-0 max-w-6xl mx-auto">
        <div className="section-inner text-left">
          <div className="section-tag">{t('repTitle')}</div>
          <h2 className="section-h2 text-neutral">{language === 'en' ? 'Earn Your Rank' : 'اپنا شہری رینک حاصل کریں'}</h2>
          <p className="section-desc">
            {t('repSub')}
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            {levels.map((lvl) => (
              <div key={lvl.level} className="rep-card bg-slate-900/35 border border-card-border/60 p-4 rounded-xl space-y-2 text-left">
                <span className="rep-icon text-xl block">{lvl.icon}</span>
                <div className="rep-level text-neutral font-bold text-xs">
                  {language === 'en' ? lvl.level : lvl.urLevel}
                </div>
                <div className="rep-desc text-[10px] text-slate-400 leading-snug">
                  {language === 'en' ? lvl.desc : lvl.urDesc}
                </div>
                <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full" 
                    style={{ background: lvl.color, width: `${lvl.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
