import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

// Type definitions matching the user's HTML template
export type IssueType = 'water' | 'flood' | 'sewer' | 'light' | 'road' | 'garbage';

export interface Comment {
  id: string;
  author: string;
  level: string;
  text: string;
  timestamp: string;
}

export interface StatusHistoryItem {
  status: 'reported' | 'verified' | 'assigned' | 'resolved';
  timestamp: string;
}

export interface Report {
  id: string;
  type: IssueType;
  title: string;
  description: string;
  locationName: string;
  coordinates: [number, number]; // Normalized position [0-1, 0-1] for custom canvas mapping
  photoUrl: string;
  status: 'reported' | 'verified' | 'assigned' | 'resolved';
  reporter: string;
  reporterLevel: string;
  dateSubmitted: string;
  verifications: number;
  unverifiedCount: number;
  comments: Comment[];
  isOfflineQueued?: boolean;
  isEscalated?: boolean;
  statusHistory: StatusHistoryItem[];
}

export type ReputationLevel = 'Observer' | 'Contributor' | 'Community Guardian' | 'City Champion';

export interface UserReputation {
  xp: number;
  level: ReputationLevel;
  reportsSubmitted: number;
  reportsVerified: number;
  badges: string[];
}

export type Language = 'en' | 'ur';

export interface Toast {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warn' | 'error';
}

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  isOnline: boolean;
  setIsOnline: (status: boolean) => void;
  lowBandwidthMode: boolean;
  setLowBandwidthMode: (status: boolean) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  reports: Report[];
  addReport: (report: Omit<Report, 'id' | 'dateSubmitted' | 'verifications' | 'unverifiedCount' | 'comments' | 'statusHistory'>) => void;
  verifyReport: (id: string, confirm: boolean) => void;
  updateReportStatus: (id: string, status: Report['status']) => void;
  addComment: (id: string, text: string) => void;
  userReputation: UserReputation;
  addXP: (amount: number) => void;
  syncOfflineQueue: () => void;
  offlineQueueCount: number;
  t: (key: string) => string;
  
  // NEW OVERHAUL STATE & HANDLERS
  toasts: Toast[];
  showToast: (message: string, type?: Toast['type']) => void;
  removeToast: (id: string) => void;
  checkDuplicateReport: (type: IssueType, sector: string) => Report | null;
  checkRateLimit: () => boolean;
  addSubmissionTimestamp: () => void;
  triggerEmergencySos: (emergencyType: 'fire' | 'medical' | 'flood') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Helper to subtract time
const hoursAgo = (h: number) => new Date(Date.now() - h * 3600 * 1000).toISOString();
const daysAgo = (d: number) => new Date(Date.now() - d * 24 * 3600 * 1000).toISOString();

// Rich set of 20 pre-seeded reports that feel real across Karachi
const INITIAL_REPORTS: Report[] = [
  {
    id: 'rep-1',
    type: 'flood',
    title: 'Severe Nullah Overflow at Crossing',
    description: 'Korangi storm drain is completely clogged with industrial sludge and plastic trash. Heavy sewage spilling over onto the main road.',
    locationName: 'Korangi Sector 31/A',
    coordinates: [0.35, 0.4],
    photoUrl: '',
    status: 'assigned',
    reporter: 'Hamza Bilal',
    reporterLevel: 'Community Guardian',
    dateSubmitted: daysAgo(4),
    verifications: 14,
    unverifiedCount: 0,
    comments: [
      { id: 'c1-1', author: 'Zainab Qasim', level: 'Observer', text: 'Road is blocked for two-wheelers. Water is 2 feet deep.', timestamp: daysAgo(3.8) },
      { id: 'c1-2', author: 'KMC Operatives (Admin)', level: 'City Official', text: 'Assigned crew with vacuum pump. Work starting shortly.', timestamp: daysAgo(3.5) }
    ],
    statusHistory: [
      { status: 'reported', timestamp: daysAgo(4.2) },
      { status: 'verified', timestamp: daysAgo(4.1) },
      { status: 'assigned', timestamp: daysAgo(4) }
    ]
  },
  {
    id: 'rep-2',
    type: 'water',
    title: 'Main Water Line Leakage',
    description: 'Karachi Water Board pipeline leaking clean drinking water, causing low pressure and dry taps across multiple blocks.',
    locationName: 'Gulshan-e-Iqbal Block 3',
    coordinates: [0.55, 0.3],
    photoUrl: '',
    status: 'verified',
    reporter: 'Bilal Siddiqui',
    reporterLevel: 'Contributor',
    dateSubmitted: daysAgo(2),
    verifications: 12,
    unverifiedCount: 1,
    comments: [
      { id: 'c2-1', author: 'Ahmed Raza', level: 'Contributor', text: 'This water is being wasted for 2 days now! Please fix.', timestamp: daysAgo(1.8) }
    ],
    statusHistory: [
      { status: 'reported', timestamp: daysAgo(2.2) },
      { status: 'verified', timestamp: daysAgo(2) }
    ]
  },
  {
    id: 'rep-3',
    type: 'sewer',
    title: 'Overflowing Sewerage Mainline',
    description: 'Burst sewer line flooding roads and spreading bad smell. Difficult for pedestrians and cars to pass.',
    locationName: 'DHA Phase 6, Khayaban-e-Shahbaz',
    coordinates: [0.2, 0.6],
    photoUrl: '',
    status: 'reported',
    reporter: 'Mustafa Lodhi',
    reporterLevel: 'Observer',
    dateSubmitted: daysAgo(1),
    verifications: 8,
    unverifiedCount: 0,
    comments: [
      { id: 'c3-1', author: 'Fatima Noor', level: 'Contributor', text: 'It smells horrible here. Kids cannot go to school.', timestamp: daysAgo(0.9) }
    ],
    statusHistory: [
      { status: 'reported', timestamp: daysAgo(1) }
    ]
  },
  {
    id: 'rep-4',
    type: 'road',
    title: 'Dangerous Pothole Gridlock',
    description: 'Giant craters on the main highway causing traffic gridlock and motorcycle accidents daily.',
    locationName: 'Malir Halt Colony',
    coordinates: [0.5, 0.7],
    photoUrl: '',
    status: 'resolved',
    reporter: 'Ayesha Raza',
    reporterLevel: 'City Champion',
    dateSubmitted: daysAgo(6),
    verifications: 9,
    unverifiedCount: 0,
    comments: [
      { id: 'c4-1', author: 'Bilal Siddiqui', level: 'Contributor', text: 'Great to see this resolved. The patch is smooth.', timestamp: daysAgo(5.2) }
    ],
    statusHistory: [
      { status: 'reported', timestamp: daysAgo(6.5) },
      { status: 'verified', timestamp: daysAgo(6.4) },
      { status: 'assigned', timestamp: daysAgo(6.2) },
      { status: 'resolved', timestamp: daysAgo(6) }
    ]
  },
  {
    id: 'rep-5',
    type: 'light',
    title: 'Streetlights Out for Entire Block',
    description: 'All streetlights on Khayaban-e-Ittehad are non-functional. The road is completely dark and unsafe at night.',
    locationName: 'DHA Phase 6, Khayaban-e-Ittehad',
    coordinates: [0.25, 0.65],
    photoUrl: '',
    status: 'reported',
    reporter: 'Nadia Khan',
    reporterLevel: 'Observer',
    dateSubmitted: hoursAgo(12),
    verifications: 4,
    unverifiedCount: 0,
    comments: [
      { id: 'c5-1', author: 'Usman Sheikh', level: 'Observer', text: 'Very scary to walk here after sunset.', timestamp: hoursAgo(10) }
    ],
    statusHistory: [
      { status: 'reported', timestamp: hoursAgo(12) }
    ]
  },
  {
    id: 'rep-6',
    type: 'garbage',
    title: 'Illegal Dump Site Overflow',
    description: 'Trash pile accumulating on the corner. Municipal containers are overflowing, and dogs are gathering.',
    locationName: 'Lyari Chakiwara No. 2',
    coordinates: [0.42, 0.52],
    photoUrl: '',
    status: 'verified',
    reporter: 'Hamza Bilal',
    reporterLevel: 'Community Guardian',
    dateSubmitted: daysAgo(3),
    verifications: 11,
    unverifiedCount: 0,
    comments: [
      { id: 'c6-1', author: 'Dr. Faisal Shah', level: 'Community Guardian', text: 'Please clean this up. The smell is entering houses.', timestamp: daysAgo(2.8) }
    ],
    statusHistory: [
      { status: 'reported', timestamp: daysAgo(3.5) },
      { status: 'verified', timestamp: daysAgo(3) }
    ]
  },
  {
    id: 'rep-7',
    type: 'flood',
    title: 'Waterlogging at Main Roundabout',
    description: 'Water accumulation from yesterdays rain. The drainage system seems blocked.',
    locationName: 'North Nazimabad Block H',
    coordinates: [0.62, 0.22],
    photoUrl: '',
    status: 'assigned',
    reporter: 'Saba Karim',
    reporterLevel: 'City Champion',
    dateSubmitted: daysAgo(2),
    verifications: 7,
    unverifiedCount: 0,
    comments: [
      { id: 'c7-1', author: 'Zara Yusuf', level: 'Observer', text: 'Cars are stalling. Avoid this intersection.', timestamp: daysAgo(1.8) }
    ],
    statusHistory: [
      { status: 'reported', timestamp: daysAgo(2.5) },
      { status: 'verified', timestamp: daysAgo(2.3) },
      { status: 'assigned', timestamp: daysAgo(2) }
    ]
  },
  {
    id: 'rep-8',
    type: 'water',
    title: 'Water Contamination Alert',
    description: 'Taps are releasing brownish water with a bad odor. Suspect mixing of sewer line with water supply.',
    locationName: 'SITE Area Industrial Estate',
    coordinates: [0.32, 0.45],
    photoUrl: '',
    status: 'reported',
    reporter: 'Usman Sheikh',
    reporterLevel: 'Observer',
    dateSubmitted: hoursAgo(8),
    verifications: 6,
    unverifiedCount: 0,
    comments: [
      { id: 'c8-1', author: 'Mustafa Lodhi', level: 'Contributor', text: 'Many people in our factory are getting sick.', timestamp: hoursAgo(7) }
    ],
    statusHistory: [
      { status: 'reported', timestamp: hoursAgo(8) }
    ]
  },
  {
    id: 'rep-9',
    type: 'sewer',
    title: 'Open Manhole in Middle of Road',
    description: 'Extremely dangerous open manhole without any warning signs. High risk of accidents at night.',
    locationName: 'Saddar Empress Market',
    coordinates: [0.45, 0.55],
    photoUrl: '',
    status: 'verified',
    reporter: 'Ahmed Raza',
    reporterLevel: 'Contributor',
    dateSubmitted: daysAgo(1),
    verifications: 13,
    unverifiedCount: 0,
    comments: [
      { id: 'c9-1', author: 'Hamza Bilal', level: 'Community Guardian', text: 'I put a tree branch in it temporarily. Please fix!', timestamp: daysAgo(0.8) }
    ],
    statusHistory: [
      { status: 'reported', timestamp: daysAgo(1.5) },
      { status: 'verified', timestamp: daysAgo(1) }
    ]
  },
  {
    id: 'rep-10',
    type: 'road',
    title: 'Caved-in Road Section',
    description: 'A portion of the road has collapsed near the sewer trench. Traffic reduced to a single lane.',
    locationName: 'Clifton Block 5, Boat Basin',
    coordinates: [0.18, 0.72],
    photoUrl: '',
    status: 'assigned',
    reporter: 'Fatima Noor',
    reporterLevel: 'Contributor',
    dateSubmitted: daysAgo(3),
    verifications: 10,
    unverifiedCount: 0,
    comments: [
      { id: 'c10-1', author: 'Nadia Khan', level: 'Observer', text: 'Sewer line repair was done poorly, causing this cave-in.', timestamp: daysAgo(2.5) }
    ],
    statusHistory: [
      { status: 'reported', timestamp: daysAgo(3.5) },
      { status: 'verified', timestamp: daysAgo(3.2) },
      { status: 'assigned', timestamp: daysAgo(3) }
    ]
  },
  {
    id: 'rep-11',
    type: 'garbage',
    title: 'Garbage Burning in Public Park',
    description: 'Sweepers are burning dry leaves and plastic trash inside the family park, causing heavy toxic smoke.',
    locationName: 'Gulshan-e-Iqbal Block 13-D',
    coordinates: [0.58, 0.35],
    photoUrl: '',
    status: 'resolved',
    reporter: 'Zara Yusuf',
    reporterLevel: 'Observer',
    dateSubmitted: daysAgo(5),
    verifications: 5,
    unverifiedCount: 0,
    comments: [
      { id: 'c11-1', author: 'Ayesha Raza', level: 'Community Guardian', text: 'Thank you for stopping the burning. Clean air restored!', timestamp: daysAgo(4.8) }
    ],
    statusHistory: [
      { status: 'reported', timestamp: daysAgo(5.5) },
      { status: 'verified', timestamp: daysAgo(5.4) },
      { status: 'assigned', timestamp: daysAgo(5.2) },
      { status: 'resolved', timestamp: daysAgo(5) }
    ]
  },
  {
    id: 'rep-12',
    type: 'light',
    title: 'Flashing/Broken Streetlight',
    description: 'Streetlight flickering rapidly like a strobe light, causing distraction and eye strain for drivers.',
    locationName: 'North Nazimabad Block B',
    coordinates: [0.6, 0.18],
    photoUrl: '',
    status: 'verified',
    reporter: 'Mustafa Lodhi',
    reporterLevel: 'Contributor',
    dateSubmitted: daysAgo(2),
    verifications: 4,
    unverifiedCount: 0,
    comments: [
      { id: 'c12-1', author: 'Bilal Siddiqui', level: 'Contributor', text: 'It has been flickering for a week. Needs new bulb.', timestamp: daysAgo(1.5) }
    ],
    statusHistory: [
      { status: 'reported', timestamp: daysAgo(2.5) },
      { status: 'verified', timestamp: daysAgo(2) }
    ]
  },
  {
    id: 'rep-13',
    type: 'flood',
    title: 'Monsoon Flooding Blockade',
    description: 'Severe flooding from monsoon downpour. Main corridor submerged under 3 feet of water. Vehicles floating.',
    locationName: 'Lyari Kalakot',
    coordinates: [0.4, 0.5],
    photoUrl: '',
    status: 'assigned',
    reporter: 'Hamza Bilal',
    reporterLevel: 'Community Guardian',
    dateSubmitted: hoursAgo(3),
    verifications: 14,
    unverifiedCount: 0,
    comments: [
      { id: 'c13-1', author: 'Ayesha Raza', level: 'Community Guardian', text: 'SOS! Water entering ground floor of houses!', timestamp: hoursAgo(2.5) },
      { id: 'c13-2', author: 'KMC Operatives (Admin)', level: 'City Official', text: 'Emergency crew dispatched with heavy dewatering pumps.', timestamp: hoursAgo(2) }
    ],
    statusHistory: [
      { status: 'reported', timestamp: hoursAgo(3.5) },
      { status: 'verified', timestamp: hoursAgo(3.2) },
      { status: 'assigned', timestamp: hoursAgo(3) }
    ],
    isEscalated: true
  },
  {
    id: 'rep-14',
    type: 'sewer',
    title: 'Major Sewer Overflow Flooding Homes',
    description: 'Sewer line backed up entirely. Black water flooding onto residential street and entering low-lying houses.',
    locationName: 'Orangi Town Sector 11-E',
    coordinates: [0.68, 0.42],
    photoUrl: '',
    status: 'reported',
    reporter: 'Ayesha Raza',
    reporterLevel: 'Community Guardian',
    dateSubmitted: hoursAgo(2),
    verifications: 9,
    unverifiedCount: 0,
    comments: [
      { id: 'c14-1', author: 'Usman Sheikh', level: 'Observer', text: 'This is a health hazard! Kids cannot step out.', timestamp: hoursAgo(1.5) }
    ],
    statusHistory: [
      { status: 'reported', timestamp: hoursAgo(2) }
    ],
    isEscalated: true
  },
  {
    id: 'rep-15',
    type: 'garbage',
    title: 'Piles of Construction Rubble',
    description: 'Debris dumped by commercial trucks blocking the side path of the road. Pedestrians forced to walk on main road.',
    locationName: 'Malir Sector 36-A',
    coordinates: [0.52, 0.75],
    photoUrl: '',
    status: 'reported',
    reporter: 'Zara Yusuf',
    reporterLevel: 'Observer',
    dateSubmitted: hoursAgo(1),
    verifications: 2,
    unverifiedCount: 0,
    comments: [
      { id: 'c15-1', author: 'Fatima Noor', level: 'Contributor', text: 'Trucks dump this in the middle of the night.', timestamp: hoursAgo(0.5) }
    ],
    statusHistory: [
      { status: 'reported', timestamp: hoursAgo(1) }
    ],
    isOfflineQueued: true
  },
  {
    id: 'rep-16',
    type: 'water',
    title: 'Broken Water Pipe Gushing Water',
    description: 'Water pipeline burst near commercial market. Thousands of gallons of clean drinking water spilling onto the road.',
    locationName: 'Clifton Block 2',
    coordinates: [0.15, 0.75],
    photoUrl: '',
    status: 'verified',
    reporter: 'Bilal Siddiqui',
    reporterLevel: 'Contributor',
    dateSubmitted: daysAgo(1),
    verifications: 8,
    unverifiedCount: 0,
    comments: [
      { id: 'c16-1', author: 'Dr. Faisal Shah', level: 'Community Guardian', text: 'What a waste! CBC needs to shut the main valve immediately.', timestamp: daysAgo(0.8) }
    ],
    statusHistory: [
      { status: 'reported', timestamp: daysAgo(1.5) },
      { status: 'verified', timestamp: daysAgo(1) }
    ]
  },
  {
    id: 'rep-17',
    type: 'light',
    title: 'Dark Patch on Busy Crossing',
    description: 'Multiple streetlights are broken on the main crossing, leading to frequent mugging incidents and accidents.',
    locationName: 'SITE Area Metroville',
    coordinates: [0.3, 0.48],
    photoUrl: '',
    status: 'assigned',
    reporter: 'Nadia Khan',
    reporterLevel: 'Observer',
    dateSubmitted: daysAgo(3),
    verifications: 10,
    unverifiedCount: 0,
    comments: [
      { id: 'c17-1', author: 'Usman Sheikh', level: 'Observer', text: 'Please fix this. We feel very unsafe crossing here.', timestamp: daysAgo(2.5) }
    ],
    statusHistory: [
      { status: 'reported', timestamp: daysAgo(3.5) },
      { status: 'verified', timestamp: daysAgo(3.2) },
      { status: 'assigned', timestamp: daysAgo(3) }
    ]
  },
  {
    id: 'rep-18',
    type: 'road',
    title: 'Uneven Expansion Joints on Flyover',
    description: 'Metal joints on flyover have separated, causing severe bumps that damage tires and suspensions.',
    locationName: 'Gulshan-e-Iqbal, NIPA Flyover',
    coordinates: [0.56, 0.28],
    photoUrl: '',
    status: 'resolved',
    reporter: 'Ayesha Raza',
    reporterLevel: 'Community Guardian',
    dateSubmitted: daysAgo(4),
    verifications: 12,
    unverifiedCount: 0,
    comments: [
      { id: 'c18-1', author: 'Ahmed Raza', level: 'Contributor', text: 'They welded the joints back together. Feels much safer now.', timestamp: daysAgo(3.5) }
    ],
    statusHistory: [
      { status: 'reported', timestamp: daysAgo(4.8) },
      { status: 'verified', timestamp: daysAgo(4.5) },
      { status: 'assigned', timestamp: daysAgo(4.2) },
      { status: 'resolved', timestamp: daysAgo(4) }
    ]
  },
  {
    id: 'rep-19',
    type: 'road',
    title: 'Sand Accumulation on Road Corner',
    description: 'Thick layer of windblown sand on the corner of the road, causing motorcycles to slip when turning.',
    locationName: 'DHA Phase 6, Khayaban-e-Hilal',
    coordinates: [0.22, 0.62],
    photoUrl: '',
    status: 'verified',
    reporter: 'Bilal Siddiqui',
    reporterLevel: 'Contributor',
    dateSubmitted: daysAgo(2),
    verifications: 3,
    unverifiedCount: 0,
    comments: [
      { id: 'c19-1', author: 'Mustafa Lodhi', level: 'Contributor', text: 'Two bikes slipped here yesterday. Needs sweeping.', timestamp: daysAgo(1.5) }
    ],
    statusHistory: [
      { status: 'reported', timestamp: daysAgo(2.5) },
      { status: 'verified', timestamp: daysAgo(2) }
    ]
  },
  {
    id: 'rep-20',
    type: 'water',
    title: 'Low Water Pressure in Grid',
    description: 'We are only getting a trickle of water for 30 minutes a day. Entire neighborhood is reliant on expensive tankers.',
    locationName: 'North Nazimabad Block H',
    coordinates: [0.64, 0.2],
    photoUrl: '',
    status: 'resolved',
    reporter: 'Usman Sheikh',
    reporterLevel: 'Observer',
    dateSubmitted: daysAgo(7),
    verifications: 6,
    unverifiedCount: 0,
    comments: [
      { id: 'c20-1', author: 'Saba Karim', level: 'City Champion', text: 'Water supply duration increased. Pressure is back to normal now.', timestamp: daysAgo(6.5) }
    ],
    statusHistory: [
      { status: 'reported', timestamp: daysAgo(7.8) },
      { status: 'verified', timestamp: daysAgo(7.5) },
      { status: 'assigned', timestamp: daysAgo(7.2) },
      { status: 'resolved', timestamp: daysAgo(7) }
    ]
  }
];

// Complete Bilingual English & Urdu Translation Dictionary
const TRANSLATIONS: Record<Language, Record<string, string>> = {
  en: {
    'brandName': 'NIGEHBAN',
    'heroTagline': 'Building a safer, smarter Karachi—together.',
    'heroBadge': 'Active Alerts Across Karachi',
    'heroSub': 'Every broken pipe, every flooded street — reported, tracked, fixed.',
    'heroDetailedSub': 'NIGEHBAN connects Karachi\'s citizens with the municipal systems that serve them. Report in seconds. Track in real time. Build trust together.',
    'ctaReport': 'Report an Issue',
    'ctaExplore': 'Explore Live Map',
    'statsSubmitted': 'Reports Submitted',
    'statsResolved': 'Issues Resolved',
    'statsAlerts': 'Active Alerts',
    'statsVerified': 'Verified Reports %',
    'navHome': 'Home',
    'navMap': 'Live Map',
    'navReport': 'Report an Issue',
    'navFlood': 'Flood Prediction',
    'navAuth': 'Authority Dashboard',
    'navProfile': 'Citizen Profile',
    'trendingTitle': 'High-Risk Zones',
    'trendingSub': 'Real-time community data from across Karachi. Updated every 15 minutes.',
    'wizardTitle': 'What\'s the issue?',
    'wizardSelect': 'Select a category to get started',
    'dropPhoto': 'Tap to take a photo or upload from gallery',
    'audioRecord': 'Record voice description (Urdu/English)',
    'successHeader': 'Report Submitted',
    'successSub': 'Your report is live. Nearby citizens are being notified to verify.',
    'confirmBtn': '✓ I can confirm this issue',
    'unverifyBtn': '✕ I cannot verify this issue',
    'statusReported': 'Reported',
    'statusVerified': 'Verified',
    'statusAssigned': 'Assigned',
    'statusResolved': 'Resolved',
    'offlineNotice': 'Offline Mode Active - Reports are saved locally and synced automatically when online.',
    'lowBandwidthNotice': 'Low Bandwidth Mode - Disabling complex canvas maps for lightweight fallbacks.',
    'connectionOnline': 'Online',
    'connectionOffline': 'Offline',
    'floodPredTitle': 'Flood Risk Forecast',
    'floodPredDesc': 'Machine learning meets community data. Know before the rains arrive.',
    'authTitle': 'Authority Dashboard',
    'authSubtitle': 'A real-time view of the city. Prioritize, assign, and resolve.',
    'avgResponse': 'Avg. Response Time',
    'activeIncidents': 'Active Incidents',
    'pendingVerif': 'Pending Verifications',
    'resolvedToday': 'Resolved Today',
    'repTitle': 'Citizen Reputation',
    'repSub': 'Your participation builds trust—and status—in your community.',
    
    // OVERHAUL TRANSLATIONS
    'communityLeaderboard': 'Community Rankings',
    'repObserver': 'Observer',
    'repContributor': 'Contributor',
    'repGuardian': 'Community Guardian',
    'repChampion': 'City Champion',
    'spamWarning': 'A similar report already exists in this sector. Do you want to confirm it instead?',
    'confirmExisting': 'Confirm Existing (+15 XP) ✓',
    'rateLimitNotice': 'Slow down! You can file a maximum of 10 reports per hour.',
    'sosTitle': '🚨 EMERGENCY ESCALATION',
    'sosSelect': 'Select emergency category for priority routing:',
    'sosFire': '🔥 Fire & Smoke',
    'sosMedical': '🚑 Medical Emergency',
    'sosFlood': '🌊 Heavy Flash Flood',
    'sosEscalatedBanner': '⚠️ ALERT: Priority-1 Emergency Escalations Active!',
    'exportCSV': 'Export CSV Database',
    'noReports': 'No reports found in this sector.',
    'levelUpMessage': 'Level Up! Your reputation rank raised to: ',
    'viewTimeline': 'Report Action Timeline',
    'timelineReported': 'Report filed in Karachi central grid',
    'timelineVerified': 'Verified by nearby citizens',
    'timelineAssigned': 'Assigned to city emergency response crew',
    'timelineResolved': 'Resolved and closed by municipal engineers',
    'offlineQueued': 'Queued Offline',
    'onlineSynced': 'Synced Online',
    'levelObserver': 'Observer',
    'levelContributor': 'Contributor',
    'levelGuardian': 'Community Guardian',
    'levelChampion': 'City Champion',
    'levelCommunityGuardian': 'Community Guardian',
    'levelCityChampion': 'City Champion',
    
    // Additional Missing Gaps for Urdu Audit
    'gpsSuccess': 'GPS coordinates acquired successfully!',
    'gpsFailed': 'Could not retrieve GPS coordinates. Please select manually.',
    'gpsSuccessUr': 'جی پی ایس لوکیشن مل گئی!',
    'gpsFailedUr': 'جی پی ایس مقام حاصل نہیں ہوسکا۔ براہ کرم خود منتخب کریں۔',
    'speechError': 'Speech recognition error. Please type manually.',
    'speechErrorUr': 'آواز کی شناخت میں خرابی۔ براہ کرم دستی طور پر ٹائپ کریں۔',
    'verifySuccess': 'Added verification to existing report!',
    'verifySuccessUr': 'موجودہ رپورٹ میں تصدیق شامل کر دی گئی ہے!',
    'backBtn': 'Back',
    'backBtnUr': 'واپس',
    'confirmBack': 'Are you sure you want to exit the wizard? Partially filled data will be lost.',
    'confirmBackUr': 'کیا آپ واقعی وزرڈ سے باہر نکلنا چاہتے ہیں؟ غیر مکمل معلومات ضائع ہو جائیں گی۔',
    'emptyMap': 'No issues reported yet in this area. Be the first to report one.',
    'emptyMapUr': 'اس علاقے میں ابھی کوئی رپورٹ درج نہیں ہوئی۔ شکایت درج کرنے والے پہلے بنیں۔',
    'emptyDashboard': 'All issues resolved. Karachi thanks you.',
    'emptyDashboardUr': 'تمام مسائل حل ہو گئے۔ کراچی آپ کا شکر گزار ہے۔',
    'emptyCommunity': 'Start your civic journey — report your first issue to earn XP and join the leaderboard.',
    'emptyCommunityUr': 'اپنے شہری سفر کا آغاز کریں — پہلی شکایت درج کر کے رینک اور انعامات حاصل کریں۔',
    'emptyComments': 'No community updates yet. Be the first to comment.',
    'emptyCommentsUr': 'کمیونٹی کی طرف سے کوئی تبصرہ نہیں۔ پہلا تبصرہ آپ کریں۔',
    'syncingCount': 'Syncing reports...',
    'syncingCountUr': 'رپورٹیں ہم آہنگ ہو رہی ہیں...',
    'syncedDone': 'reports synced successfully',
    'syncedDoneUr': 'رپورٹیں کامیابی سے سنک ہو گئیں',
    
    // Wizard Category Descriptions
    'descWater': 'Shortage, contamination, or pipe burst',
    'descFlood': 'Waterlogging, drainage failure, monsoon risk',
    'descSewer': 'Overflow, blockage, or open manhole',
    'descLight': 'Broken streetlight or dark public area',
    'descRoad': 'Pothole, crack, or road damage',
    'descGarbage': 'Overflow bin or illegal dump site'
  },
  ur: {
    'brandName': 'نگہبان',
    'heroTagline': 'ایک محفوظ، ہوشیار کراچی کی تعمیر—مل کر۔',
    'heroBadge': 'کراچی بھر میں فعال الرٹس',
    'heroSub': 'ہر ٹوٹی ہوئی پائپ، ہر سیلابی سڑک — رپورٹ شدہ، ٹریک شدہ، درست شدہ۔',
    'heroDetailedSub': 'نگہبان کراچی کے شہریوں کو ان کے بلدیاتی اداروں سے جوڑتا ہے۔ چند سیکنڈ میں رپورٹ کریں۔ لائیو ٹریک کریں۔ مل کر اعتماد قائم کریں۔',
    'ctaReport': 'شکایت درج کریں',
    'ctaExplore': 'نقشہ دیکھیں',
    'statsSubmitted': 'شکایات جمع کرائی گئیں',
    'statsResolved': 'حل شدہ مسائل',
    'statsAlerts': 'فعال الرٹس',
    'statsVerified': 'تصدیق شدہ شکایات %',
    'navHome': 'ہوم',
    'navMap': 'لائیو نقشہ',
    'navReport': 'رپورٹ کریں',
    'navFlood': 'سیلاب کی پیشن گوئی',
    'navAuth': 'سرکاری کمانڈ سینٹر',
    'navProfile': 'شہری پروفائل',
    'trendingTitle': 'حساس ترین زونز',
    'trendingSub': 'کراچی بھر سے کمیونٹی کا لائیو ڈیٹا۔ ہر 15 منٹ بعد اپ ڈیٹ ہوتا ہے۔',
    'wizardTitle': 'مسئلہ کیا ہے؟',
    'wizardSelect': 'شروع کرنے کے لیے ایک کیٹیگری منتخب کریں',
    'dropPhoto': 'تصویر لینے یا گیلری سے اپ لوڈ کرنے کے لیے ٹیپ کریں',
    'audioRecord': 'اپنی آواز ریکارڈ کریں (اردو/انگریزی)',
    'successHeader': 'رپورٹ جمع ہو گئی',
    'successSub': 'شکایت درج ہو چکی ہے۔ قریبی شہریوں کو تصدیق کے لیے الرٹ بھیج دیا گیا ہے۔',
    'confirmBtn': '✓ میں اس مسئلے کی تصدیق کرتا ہوں',
    'unverifyBtn': '✕ میں تصدیق نہیں کر سکتا',
    'statusReported': 'رپورٹ شدہ',
    'statusVerified': 'تصدیق شدہ',
    'statusAssigned': 'مامور شدہ',
    'statusResolved': 'حل شدہ',
    'offlineNotice': 'آف لائن موڈ آن ہے - رپورٹیں محفوظ ہیں اور انٹرنیٹ آنے پر خود بخود ہم آہنگ ہو جائیں گی۔',
    'lowBandwidthNotice': 'لو بینڈوتھ موڈ - متحرک گرافکس بند ہیں، ہلکا موڈ فعال ہے۔',
    'connectionOnline': 'آن لائن',
    'connectionOffline': 'آف لائن',
    'floodPredTitle': 'سیلاب کے خطرے کی پیشن گوئی',
    'floodPredDesc': 'مشین لرننگ اور کمیونٹی کا ڈیٹا۔ بارشوں کے آنے سے پہلے جانیں۔',
    'authTitle': 'انتظامی ڈیش بورڈ',
    'authSubtitle': 'شہر کا اصل وقت میں جائزہ۔ مسائل کو ترجیح دیں، مامور کریں اور حل کریں۔',
    'avgResponse': 'اوسط جوابی وقت',
    'activeIncidents': 'فعال شکایات',
    'pendingVerif': 'زیرِ التواء تصدیق',
    'resolvedToday': 'آج حل شدہ',
    'repTitle': 'شہری ساکھ',
    'repSub': 'آپ کا تعاون کمیونٹی میں آپ کا رینک اور ساکھ بڑھاتا ہے۔',

    // OVERHAUL TRANSLATIONS (URDU)
    'communityLeaderboard': 'کمیونٹی رینکنگ',
    'repObserver': 'نگران',
    'repContributor': 'شہری مددگار',
    'repGuardian': 'محافظ',
    'repChampion': 'ہیرو',
    'spamWarning': 'آپ کے علاقے میں اس طرح کی ایک رپورٹ پہلے ہی موجود ہے۔ کیا آپ اس کی تصدیق کرنا چاہتے ہیں؟',
    'confirmExisting': 'موجودہ رپورٹ کی تصدیق کریں (+15 XP) ✓',
    'rateLimitNotice': 'شکایات کی حد ختم: آپ ایک گھنٹے میں ۵ سے زائد شکایات درج نہیں کر سکتے۔',
    'sosTitle': '🚨 ہنگامی مدد (SOS)',
    'sosSelect': 'فوری کارروائی کے لیے ہنگامی زمرہ منتخب کریں:',
    'sosFire': '🔥 آگ لگنا',
    'sosMedical': '🚑 طبی حادثہ',
    'sosFlood': '🌊 سیلابی بہاؤ',
    'sosEscalatedBanner': '⚠️ الرٹ: لیول ۱ ہنگامی کارروائی کا آغاز ہو چکا ہے!',
    'exportCSV': 'ڈیٹا فائل ڈاؤن لوڈ کریں (CSV)',
    'noReports': 'اس سیکٹر میں کوئی فعال رپورٹ نہیں ملی۔',
    'levelUpMessage': 'رینک اپ! آپ کی ساکھ کا درجہ بڑھ گیا ہے: ',
    'viewTimeline': 'شکایت کی کارروائی کا ٹائم لائن',
    'timelineReported': 'شہری کی جانب سے شکایت موصول ہوئی',
    'timelineVerified': 'اہلِ علاقہ کی جانب سے تصدیق کی گئی',
    'timelineAssigned': 'مامور ٹیم کو کارروائی کے لیے روانہ کیا گیا',
    'timelineResolved': 'بلدیاتی انجینئرز کی تصدیق کے بعد حل کر دیا گیا',
    'offlineQueued': 'آف لائن محفوظ',
    'onlineSynced': 'آن لائن سنک ہو گیا',
    'levelObserver': 'نگران',
    'levelContributor': 'مددگار',
    'levelGuardian': 'محافظ',
    'levelChampion': 'ہیرو',
    'levelCommunityGuardian': 'محافظ',
    'levelCityChampion': 'ہیرو',
    
    // Additional Missing Gaps for Urdu Audit
    'gpsSuccess': 'جی پی ایس لوکیشن مل گئی!',
    'gpsFailed': 'جی پی ایس مقام حاصل نہیں ہوسکا۔ براہ کرم خود منتخب کریں۔',
    'gpsSuccessUr': 'جی پی ایس لوکیشن مل گئی!',
    'gpsFailedUr': 'جی پی ایس مقام حاصل نہیں ہوسکا۔ براہ کرم خود منتخب کریں۔',
    'speechError': 'آواز کی شناخت میں خرابی۔ براہ کرم دستی طور پر ٹائپ کریں۔',
    'speechErrorUr': 'آواز کی شناخت میں خرابی۔ براہ کرم دستی طور پر ٹائپ کریں۔',
    'verifySuccess': 'موجودہ رپورٹ میں تصدیق شامل کر دی گئی ہے!',
    'verifySuccessUr': 'موجودہ رپورٹ میں تصدیق شامل کر دی گئی ہے!',
    'backBtn': 'واپس',
    'backBtnUr': 'واپس',
    'confirmBack': 'کیا آپ واقعی وزرڈ سے باہر نکلنا چاہتے ہیں؟ غیر مکمل معلومات ضائع ہو جائیں گی۔',
    'confirmBackUr': 'کیا آپ واقعی وزرڈ سے باہر نکلنا چاہتے ہیں؟ غیر مکمل معلومات ضائع ہو جائیں گی۔',
    'emptyMap': 'اس علاقے میں ابھی کوئی رپورٹ درج نہیں ہوئی۔ شکایت درج کرنے والے پہلے بنیں۔',
    'emptyMapUr': 'اس علاقے میں ابھی کوئی رپورٹ درج نہیں ہوئی۔ شکایت درج کرنے والے پہلے بنیں۔',
    'emptyDashboard': 'تمام مسائل حل ہو گئے۔ کراچی آپ کا شکر گزار ہے۔',
    'emptyDashboardUr': 'تمام مسائل حل ہو گئے۔ کراچی آپ کا شکر گزار ہے۔',
    'emptyCommunity': 'اپنے شہری سفر کا آغاز کریں — پہلی شکایت درج کر کے رینک اور انعامات حاصل کریں۔',
    'emptyCommunityUr': 'اپنے شہری سفر کا آغاز کریں — پہلی شکایت درج کر کے رینک اور انعامات حاصل کریں۔',
    'emptyComments': 'کمیونٹی کی طرف سے کوئی تبصرہ نہیں۔ پہلا تبصرہ آپ کریں۔',
    'emptyCommentsUr': 'کمیونٹی کی طرف سے کوئی تبصرہ نہیں۔ پہلا تبصرہ آپ کریں۔',
    'syncingCount': 'رپورٹیں ہم آہنگ ہو رہی ہیں...',
    'syncingCountUr': 'رپورٹیں ہم آہنگ ہو رہی ہیں...',
    'syncedDone': 'رپورٹیں کامیابی سے سنک ہو گئیں',
    'syncedDoneUr': 'رپورٹیں کامیابی سے سنک ہو گئیں',
    
    // Wizard Category Descriptions
    'descWater': 'پانی کی قلت، آلودگی، یا پائپ کا پھٹنا',
    'descFlood': 'پانی کا جماؤ، نکاسی کی خرابی، یا مون سون کا خطرہ',
    'descSewer': 'سیوریج کا ابلنا، گٹر بند ہونا، یا کھلا مین ہول',
    'descLight': 'خراب اسٹریٹ لائٹ یا اندھیرا پبلک ایریا',
    'descRoad': 'سڑک پر گڑھے، دراڑیں، یا سڑک کی ٹوٹ پھوٹ',
    'descGarbage': 'کچرے کا ڈھیر یا کچرا دان سے کچرا باہر گرنا'
  }
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem('nigehban_lang') as Language) || 'en';
  });
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [lowBandwidthMode, setLowBandwidthMode] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('home');

  const changeTab = (tab: string) => {
    if (activeTab === 'report' && tab !== 'report') {
      const isDirty = localStorage.getItem('nigehban_wiz_dirty') === 'true';
      if (isDirty) {
        const confirmMsg = language === 'ur'
          ? 'کیا آپ واقعی وزرڈ سے باہر نکلنا چاہتے ہیں؟ غیر مکمل معلومات ضائع ہو جائیں گی۔'
          : 'Are you sure you want to exit the wizard? Partially filled data will be lost.';
        if (!window.confirm(confirmMsg)) {
          return;
        }
      }
    }
    localStorage.removeItem('nigehban_wiz_dirty');
    setActiveTab(tab);
  };
  const [toasts, setToasts] = useState<Toast[]>([]);
  
  // Hydrate user reputation from localStorage synchronously on init
  // Starts at 50 XP (Observer, just submitted first report)
  const [userReputation, setUserReputation] = useState<UserReputation>(() => {
    const saved = localStorage.getItem('nigehban_user_rep');
    return saved ? JSON.parse(saved) : {
      xp: 50,
      level: 'Observer',
      reportsSubmitted: 1,
      reportsVerified: 0,
      badges: ['First Step']
    };
  });

  // Hydrate reports from localStorage synchronously on init
  const [reports, setReports] = useState<Report[]>(() => {
    const saved = localStorage.getItem('nigehban_reports');
    if (saved) {
      const loaded = JSON.parse(saved) as Report[];
      // If the loaded reports are from the old mock set (length <= 4), reset to the new 20!
      if (loaded.length <= 4) {
        localStorage.setItem('nigehban_reports', JSON.stringify(INITIAL_REPORTS));
        localStorage.setItem('nigehban_user_rep', JSON.stringify({
          xp: 50,
          level: 'Observer',
          reportsSubmitted: 1,
          reportsVerified: 0,
          badges: ['First Step']
        }));
        return INITIAL_REPORTS;
      }
      // Backfill statusHistory for any stored reports missing it
      let updated = false;
      const parsed = loaded.map(rep => {
        if (!rep.statusHistory || rep.statusHistory.length === 0) {
          updated = true;
          return {
            ...rep,
            statusHistory: [{ status: rep.status, timestamp: rep.dateSubmitted }]
          };
        }
        return rep;
      });
      if (updated) {
        localStorage.setItem('nigehban_reports', JSON.stringify(parsed));
      }
      return parsed;
    }
    localStorage.setItem('nigehban_reports', JSON.stringify(INITIAL_REPORTS));
    return INITIAL_REPORTS;
  });

  // Unique client-side userId generator for submit rate-limiting
  useEffect(() => {
    const id = localStorage.getItem('nigehban_user_id');
    if (!id) {
      const newId = `user-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      localStorage.setItem('nigehban_user_id', newId);
    }
  }, []);

  // Toast Management helper — auto-dismisses after 5 seconds
  const showToast = (message: string, type: Toast['type'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newToast: Toast = { id, message, type };
    setToasts(prev => [...prev, newToast]);
    // Auto-remove after 5 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Browser Geolocation native check and sector fallback sector mappings
  const checkDuplicateReport = (type: IssueType, sector: string): Report | null => {
    const oneDayAgo = Date.now() - 24 * 3600 * 1000;
    return reports.find(rep => {
      const submittedTime = new Date(rep.dateSubmitted).getTime();
      const isRecent = submittedTime > oneDayAgo;
      const sameType = rep.type === type;
      
      const repSector = rep.locationName.split(',')[0].trim().toLowerCase();
      const inputSector = sector.split(',')[0].trim().toLowerCase();
      const sameSector = repSector.includes(inputSector) || inputSector.includes(repSector);
      
      return sameType && sameSector && isRecent;
    }) || null;
  };

  const getSubmissionTimestamps = (): number[] => {
    const saved = localStorage.getItem('nigehban_sub_times');
    return saved ? JSON.parse(saved) : [];
  };

  const addSubmissionTimestamp = () => {
    const times = getSubmissionTimestamps();
    times.push(Date.now());
    localStorage.setItem('nigehban_sub_times', JSON.stringify(times));
  };

  const checkRateLimit = (): boolean => {
    const oneHourAgo = Date.now() - 3600 * 1000;
    const recent = getSubmissionTimestamps().filter(t => t > oneHourAgo);
    localStorage.setItem('nigehban_sub_times', JSON.stringify(recent));
    return recent.length < 10;
  };

  // Setup actual browser navigator.onLine event listeners
  useEffect(() => {
    setIsOnline(navigator.onLine);
    const handleOnline = () => {
      setIsOnline(true);
      showToast(language === 'ur' ? t('gpsSuccessUr') /* Placeholder fallback */ : "Internet connection restored. Syncing offline data...", "success");
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast(language === 'ur' ? "کنکشن ختم ہو گیا۔ پلیٹ فارم آف لائن موڈ پر چلا گیا ہے۔" : "Connection lost. Platform switched to offline mode.", "warn");
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [language]);

  // Save language
  useEffect(() => {
    localStorage.setItem('nigehban_lang', language);
  }, [language]);

  // Sync offline queue when connection toggles to online
  const syncOfflineQueue = () => {
    setReports(prev => {
      let syncedCount = 0;
      const updated = prev.map(rep => {
        if (rep.isOfflineQueued) {
          syncedCount++;
          // also push statusHistory for sync time
          const currentHistory = rep.statusHistory || [];
          return { 
            ...rep, 
            isOfflineQueued: false,
            statusHistory: [...currentHistory, { status: rep.status, timestamp: new Date().toISOString() }]
          };
        }
        return rep;
      });
      if (syncedCount > 0) {
        localStorage.setItem('nigehban_reports', JSON.stringify(updated));
        // Show specific syncing toaster message animation
        showToast(language === 'ur' ? `${syncedCount} رپورٹیں کامیابی سے سنک ہو گئیں` : `${syncedCount} offline report(s) synchronized successfully!`, 'success');
        addXP(syncedCount * 25);
      }
      return updated;
    });
  };

  useEffect(() => {
    if (isOnline) {
      syncOfflineQueue();
    }
  }, [isOnline]);

  // Push notification watch triggers on report status change
  const prevReportsRef = useRef<Report[]>(reports);
  const showPushNotification = (title: string, body: string) => {
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification(title, { body });
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            new Notification(title, { body });
          }
        });
      }
    }
  };

  useEffect(() => {
    reports.forEach(rep => {
      const prevRep = prevReportsRef.current.find(pr => pr.id === rep.id);
      if (prevRep && prevRep.status !== rep.status) {
        const msg = language === 'ur'
          ? `شکایت #${rep.id.slice(-4)} کا سٹیٹس اب ${t('status' + rep.status.charAt(0).toUpperCase() + rep.status.slice(1))} ہے`
          : `Report #${rep.id.slice(-4)} status changed to ${rep.status.toUpperCase()}`;

        if (document.hidden) {
          showPushNotification("NIGEHBAN Alert", msg);
        } else {
          showToast(msg, 'info');
        }
      }
    });
    prevReportsRef.current = reports;
  }, [reports, language]);

  const addXP = (amount: number) => {
    setUserReputation(prev => {
      const newXp = prev.xp + amount;
      let newLevel: ReputationLevel = 'Observer';
      let badges = [...prev.badges];

      if (newXp >= 600) {
        newLevel = 'City Champion';
        if (!badges.includes('Karachi Protector')) badges.push('Karachi Protector');
      } else if (newXp >= 300) {
        newLevel = 'Community Guardian';
        if (!badges.includes('Guardian Crest')) badges.push('Guardian Crest');
      } else if (newXp >= 100) {
        newLevel = 'Contributor';
        if (!badges.includes('Active Builder')) badges.push('Active Builder');
      }

      if (newLevel !== prev.level) {
        // Trigger level up notification
        setTimeout(() => {
          showToast(`${t('levelUpMessage')} ${t('level' + newLevel.replace(/\s+/g, ''))}! 🎉`, 'success');
        }, 100);
      }

      const updated = {
        ...prev,
        xp: newXp,
        level: newLevel,
        badges
      };
      localStorage.setItem('nigehban_user_rep', JSON.stringify(updated));
      return updated;
    });
  };

  const addReport = (newRep: Omit<Report, 'id' | 'dateSubmitted' | 'verifications' | 'unverifiedCount' | 'comments' | 'statusHistory'>) => {
    const timestamp = new Date().toISOString();
    const newReport: Report = {
      ...newRep,
      id: `rep-${Date.now()}`,
      dateSubmitted: timestamp,
      verifications: 1, // Self-verification
      unverifiedCount: 0,
      comments: [],
      isOfflineQueued: !isOnline,
      statusHistory: [{ status: 'reported', timestamp }]
    };

    setReports(prev => {
      const updated = [newReport, ...prev];
      localStorage.setItem('nigehban_reports', JSON.stringify(updated));
      return updated;
    });

    setUserReputation(prev => {
      const updated = {
        ...prev,
        reportsSubmitted: prev.reportsSubmitted + 1
      };
      localStorage.setItem('nigehban_user_rep', JSON.stringify(updated));
      return updated;
    });

    addSubmissionTimestamp();
    addXP(50); // Report submission XP
    showToast(language === 'ur' ? 'شکایت کامیابی سے درج ہو گئی!' : 'Report successfully submitted!', 'success');
  };

  const verifyReport = (id: string, confirm: boolean) => {
    setReports(prev => {
      const updated = prev.map(rep => {
        if (rep.id === id) {
          if (confirm) {
            const updatedVerifs = rep.verifications + 1;
            const updatedStatus = (rep.status === 'reported' && updatedVerifs >= 5) ? 'verified' : rep.status;
            let statusHistory = rep.statusHistory || [];
            if (updatedStatus !== rep.status) {
              statusHistory = [...statusHistory, { status: updatedStatus, timestamp: new Date().toISOString() }];
            }
            return {
              ...rep,
              verifications: updatedVerifs,
              status: updatedStatus as Report['status'],
              statusHistory
            };
          } else {
            return {
              ...rep,
              unverifiedCount: rep.unverifiedCount + 1
            };
          }
        }
        return rep;
      });
      localStorage.setItem('nigehban_reports', JSON.stringify(updated));
      return updated;
    });

    setUserReputation(prev => {
      const updated = {
        ...prev,
        reportsVerified: prev.reportsVerified + 1
      };
      localStorage.setItem('nigehban_user_rep', JSON.stringify(updated));
      return updated;
    });

    addXP(confirm ? 15 : 5);
    showToast(language === 'ur' ? 'آپ کی تصدیق رجسٹر کر لی گئی ہے۔ شکریہ!' : 'Thank you for verifying this civic report!', 'success');
  };

  const updateReportStatus = (id: string, status: Report['status']) => {
    setReports(prev => {
      const updated = prev.map(rep => {
        if (rep.id === id) {
          const timestamp = new Date().toISOString();
          const existingHistory = rep.statusHistory || [];
          const statusHistory = [...existingHistory, { status, timestamp }];
          return { ...rep, status, statusHistory };
        }
        return rep;
      });
      localStorage.setItem('nigehban_reports', JSON.stringify(updated));
      return updated;
    });
  };

  const addComment = (id: string, text: string) => {
    const newComment: Comment = {
      id: `c-${Date.now()}`,
      author: 'You (Citizen)',
      level: userReputation.level,
      text,
      timestamp: new Date().toISOString()
    };

    setReports(prev => {
      const updated = prev.map(rep => {
        if (rep.id === id) {
          return {
            ...rep,
            comments: [...rep.comments, newComment]
          };
        }
        return rep;
      });
      localStorage.setItem('nigehban_reports', JSON.stringify(updated));
      return updated;
    });

    addXP(5); // Comment participation XP
  };

  const triggerEmergencySos = (emergencyType: 'fire' | 'medical' | 'flood') => {
    const sosTitles = {
      fire: 'Emergency SOS: Fire Outbreak Reported',
      medical: 'Emergency SOS: Critical Medical Assistance Required',
      flood: 'Emergency SOS: Severe Flood Hazards Detected'
    };
    
    const timestamp = new Date().toISOString();
    // Create Priority-1 Report
    const sosReport: Report = {
      id: `rep-sos-${Date.now()}`,
      type: emergencyType === 'fire' ? 'light' : emergencyType === 'medical' ? 'road' : 'flood',
      title: sosTitles[emergencyType],
      description: 'Priority-1 emergency reported via global citizen SOS trigger.',
      locationName: 'Karachi Central Grid',
      coordinates: [0.45, 0.5],
      photoUrl: '',
      status: 'reported',
      reporter: 'You (Citizen)',
      reporterLevel: userReputation.level,
      dateSubmitted: timestamp,
      verifications: 10, // Instantly highly-verified
      unverifiedCount: 0,
      comments: [],
      isEscalated: true,
      statusHistory: [{ status: 'reported', timestamp }]
    };

    setReports(prev => {
      const updated = [sosReport, ...prev];
      localStorage.setItem('nigehban_reports', JSON.stringify(updated));
      return updated;
    });

    showToast(language === 'ur' ? 'ہنگامی مدد کمانڈ سینٹر کو روانہ کر دی گئی ہے!' : 'Emergency SOS dispatched to Command Center!', 'error');
    addXP(100);
  };

  const t = (key: string) => {
    return TRANSLATIONS[language][key] || key;
  };

  const offlineQueueCount = reports.filter(r => r.isOfflineQueued).length;

  return (
    <AppContext.Provider value={{
      language,
      setLanguage,
      isOnline,
      setIsOnline,
      lowBandwidthMode,
      setLowBandwidthMode,
      activeTab,
      setActiveTab: changeTab,
      reports,
      addReport,
      verifyReport,
      updateReportStatus,
      addComment,
      userReputation,
      addXP,
      syncOfflineQueue,
      offlineQueueCount,
      t,
      toasts,
      showToast,
      removeToast,
      checkDuplicateReport,
      checkRateLimit,
      addSubmissionTimestamp,
      triggerEmergencySos
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
