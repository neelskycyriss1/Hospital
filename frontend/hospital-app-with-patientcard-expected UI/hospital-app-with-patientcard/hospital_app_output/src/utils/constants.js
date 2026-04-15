// ─── SkyCare Design Tokens ──────────────────────────────────────────────────
// 4-Color Palette: #FFFFFF · #06B6D4 (cyan) · #6366F1 (indigo) · #1E293B (slate dark)
export const C = {
  // Primary brand — indigo #6366F1
  primary:      '#6366F1',
  primaryDark:  '#4F46E5',
  primaryLight: '#EEF2FF',
  primaryMid:   '#818CF8',

  // Accent — cyan #06B6D4
  accent:       '#06B6D4',
  accentLight:  '#CFFAFE',
  accentDark:   '#0891B2',

  // Semantic
  success:      '#10B981',
  successLight: '#D1FAE5',
  warning:      '#F59E0B',
  warningLight: '#FEF3C7',
  danger:       '#EF4444',
  dangerLight:  '#FEE2E2',

  // Surfaces
  bg:           '#F1F5FE',
  card:         '#FFFFFF',
  sidebar:      '#1E293B',
  sidebarMid:   '#0F172A',

  // Text
  text:         '#1E293B',
  textMuted:    '#64748B',

  // Borders
  border:       '#E2E8F0',
  borderLight:  '#F1F5F9',

  // Extended palette
  purple:       '#7C3AED',
  purpleLight:  '#EDE9FE',
  teal:         '#0D9488',
  tealLight:    '#CCFBF1',
  rose:         '#E11D48',
  roseLight:    '#FFE4E6',
  amber:        '#D97706',
  amberLight:   '#FEF3C7',
};

// ─── Navigation ───────────────────────────────────────────────────────────────
export const NAV_ITEMS = [
  { key: 'dashboard',     label: 'Dashboard',         icon: 'home'         },
  { key: 'book',          label: 'Book Appointment',  icon: 'calendar'     },
  { key: 'appointments',  label: 'My Appointments',   icon: 'appointments' },
  { key: 'lab',           label: 'Lab Reports',       icon: 'lab'          },
  { key: 'prescriptions', label: 'Prescriptions',     icon: 'prescription' },
  { key: 'treatment',     label: 'Treatment Plans',   icon: 'treatment'    },
  { key: 'payments',      label: 'Payments',          icon: 'payment'      },
  { key: 'queue',         label: 'Queue Status',      icon: 'queue'        },
];

// ─── SVG icon path data ───────────────────────────────────────────────────────
export const ICON_PATHS = {
  home:         'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z M9 22V12h6v10',
  calendar:     'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z',
  appointments: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z M12 14h.01M8 14h.01M16 14h.01',
  lab:          'M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v11l-4 9h14l-4-9V3',
  prescription: 'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M16 13H8M16 17H8',
  treatment:    'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  payment:      'M12 2a10 10 0 100 20A10 10 0 0012 2zM12 6v6l4 2',
  queue:        'M3 6h18M3 12h18M3 18h18',
  phone:        'M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.8a19.79 19.79 0 01-3.07-8.68A2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92v2z',
  shield:       'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  stethoscope:  'M4.8 2.3A.3.3 0 105 2H4a2 2 0 00-2 2v5a6 6 0 006 6 6 6 0 006-6V4a2 2 0 00-2-2h-1a.2.2 0 10.3.3',
  user:         'M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z',
  check:        'M20 6L9 17l-5-5',
  x:            'M18 6L6 18M6 6l12 12',
  chevronRight: 'M9 18l6-6-6-6',
  chevronLeft:  'M15 18l-6-6 6-6',
  download:     'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3',
  whatsapp:     'M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z',
  creditCard:   'M1 4h22v16H1zM1 10h22',
  bell:         'M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0',
  settings:     'M12 15a3 3 0 100-6 3 3 0 000 6z',
  logout:       'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9',
  plus:         'M12 5v14M5 12h14',
  clock:        'M12 22a10 10 0 100-20 10 10 0 000 20zM12 6v6l4 2',
  activity:     'M22 12h-4l-3 9L9 3l-3 9H2',
  fileText:     'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M16 13H8',
  search:       'M11 17a6 6 0 100-12 6 6 0 000 12zM21 21l-4.35-4.35',
  alertTriangle:'M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4M12 17h.01',
  mail:         'M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6',
  lock:         'M19 11H5a2 2 0 00-2 2v7a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2zM7 11V7a5 5 0 0110 0v4',
  eye:          'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 9a3 3 0 100 6 3 3 0 000-6z',
  eyeOff:       'M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24M1 1l22 22',
  userCircle:   'M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z M12 11a3 3 0 100-6 3 3 0 000 6z',
  briefcase:    'M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2zM16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2',
};

// ─── Demo data ────────────────────────────────────────────────────────────────
export const REGISTERED_PHONES = ['9700000000', '9876543210', '8008143003'];
export const DEMO_OTP = '123456';

export const DEPARTMENTS = [
  { name: 'Cardiology',       count: 2 },
  { name: 'Dental',           count: 2 },
  { name: 'Dermatology',      count: 1 },
  { name: 'ENT',              count: 2 },
  { name: 'General Medicine', count: 2 },
  { name: 'Laboratory',       count: 6 },
  { name: 'Neurology',        count: 2 },
  { name: 'Ophthalmology',    count: 1 },
  { name: 'Orthopedics',      count: 3 },
  { name: 'Pediatrics',       count: 2 },
  { name: 'Radiology',        count: 0 },
];

export const DOCTORS_BY_DEPT = {
  Cardiology: [
    { id: 1, name: 'Dr. Venkat Reddy', spec: 'Interventional Cardiology', qual: 'MBBS, MD, DM Cardiology', fee: 1000, rating: 4.9 },
    { id: 2, name: 'Dr. Amit Kumar',   spec: 'Cardiac Electrophysiology', qual: 'MBBS, MD, DM',            fee: 800,  rating: 4.7 },
  ],
};

export const TIME_SLOTS = [
  '09:00','09:15','09:30','09:45','10:00','10:15','10:30','10:45',
  '11:00','11:15','11:30','11:45','12:00','12:15','12:30','12:45',
  '13:00','13:15','13:30','13:45','14:00','14:15','14:30','14:45',
  '15:00','15:15','15:30','15:45','16:00','16:15','16:30','16:45',
];
