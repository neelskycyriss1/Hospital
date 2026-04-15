// ─── Doctor Nav Items ────────────────────────────────────────────────────────
export const DOCTOR_NAV_ITEMS = [
  { key: 'doc-dashboard',    label: 'Dashboard',         icon: 'home'         },
  { key: 'doc-queue',        label: 'Patient Queue',      icon: 'queue'        },
  { key: 'doc-appointments', label: 'Appointments',       icon: 'appointments' },
  { key: 'doc-patients',     label: 'My Patients',        icon: 'user'         },
  { key: 'doc-treatment',    label: 'Treatment Plans',    icon: 'treatment'    },
  { key: 'doc-profile',      label: 'My Profile',         icon: 'userCircle'   },
];

export const ADMIN_NAV_ITEMS = [
  { key: 'adm-dashboard',   label: 'Dashboard',     icon: 'home'       },
  { key: 'adm-departments', label: 'Departments',   icon: 'briefcase'  },
  { key: 'adm-doctors',     label: 'Doctors',       icon: 'stethoscope'},
  { key: 'adm-staff',       label: 'Staff',         icon: 'userCircle' },
  { key: 'adm-patients',    label: 'All Patients',  icon: 'user'       },
  { key: 'adm-labtests',    label: 'Lab Tests',     icon: 'lab'        },
  { key: 'adm-reports',     label: 'Reports',       icon: 'fileText'   },
  { key: 'adm-settings',    label: 'Settings',      icon: 'settings'   },
];

// ─── Lab Staff Nav Items ──────────────────────────────────────────────────────
export const LAB_NAV_ITEMS = [
  { key: 'lab-dashboard', label: 'Dashboard',    icon: 'home'      },
  { key: 'lab-queue',     label: 'Order Queue',  icon: 'queue'     },
  { key: 'lab-results',   label: 'Results',      icon: 'lab'       },
  { key: 'lab-analytics', label: 'Analytics',    icon: 'activity'  },
  { key: 'lab-profile',   label: 'My Profile',   icon: 'userCircle'},
];

// ─── Mock Doctor Data ─────────────────────────────────────────────────────────
export const MOCK_DOCTOR = {
  id: 'D001',
  name: 'Dr. Ramesh Iyer',
  specialization: 'Oral Surgery',
  department: 'Dental',
  qualification: 'BDS, MDS (Oral Surgery)',
  experience: 12,
  consultationFee: 500,
  email: 'ramesh.iyer@skycare.com',
  phone: '9876543210',
  rating: 4.8,
  totalPatients: 1284,
  todayAppointments: 8,
};

export const MOCK_QUEUE = [
  { id: 'Q1', num: 1, name: 'Arjun Sharma',   mrn: 'MR2686286643', status: 'in-consultation', checkedIn: '09:05' },
  { id: 'Q2', num: 2, name: 'Priya Patel',    mrn: 'MR3891024517', status: 'waiting',          checkedIn: '09:22' },
  { id: 'Q3', num: 3, name: 'Rohan Mehta',    mrn: 'MR5012839274', status: 'waiting',          checkedIn: '09:38' },
  { id: 'Q4', num: 4, name: 'Sunita Reddy',   mrn: 'MR7823610059', status: 'upcoming',         checkedIn: null   },
];

export const MOCK_APPOINTMENTS = [
  { id: 'A1',  time: '09:00', patient: 'Arjun Sharma',  mrn: 'MR2686286643', reason: 'General checkup',   status: 'completed',    queueNum: 1  },
  { id: 'A2',  time: '09:45', patient: 'Priya Patel',   mrn: 'MR3891024517', reason: 'Dental pain',       status: 'in-progress',  queueNum: 2  },
  { id: 'A3',  time: '10:30', patient: 'Rohan Mehta',   mrn: 'MR5012839274', reason: 'Follow-up',         status: 'scheduled',    queueNum: 3  },
  { id: 'A4',  time: '11:15', patient: 'Sunita Reddy',  mrn: 'MR7823610059', reason: 'Root canal',        status: 'scheduled',    queueNum: 4  },
  { id: 'A5',  time: '14:00', patient: 'Vikram Singh',  mrn: 'MR1029384756', reason: 'Extraction',        status: 'scheduled',    queueNum: 5  },
  { id: 'A6',  time: '15:30', patient: 'Anita Nair',    mrn: 'MR6574839201', reason: 'Teeth cleaning',    status: 'scheduled',    queueNum: 6  },
  { id: 'A7',  time: '16:15', patient: 'Kiran Bose',    mrn: 'MR9087654321', reason: 'Braces consult',    status: 'scheduled',    queueNum: 7  },
];

export const MOCK_PATIENTS = [
  { id: 'P1', name: 'Arjun Sharma',   mrn: 'MR2686286643', age: 34, gender: 'Male',   phone: '9256256444', lastVisit: 'Apr 7, 2026',  condition: 'Dental implant',     allergies: 'None' },
  { id: 'P2', name: 'Priya Patel',    mrn: 'MR3891024517', age: 28, gender: 'Female', phone: '9876501234', lastVisit: 'Apr 7, 2026',  condition: 'Root canal',         allergies: 'Penicillin' },
  { id: 'P3', name: 'Rohan Mehta',    mrn: 'MR5012839274', age: 45, gender: 'Male',   phone: '8765432109', lastVisit: 'Mar 28, 2026', condition: 'Periodontal',        allergies: 'None' },
  { id: 'P4', name: 'Sunita Reddy',   mrn: 'MR7823610059', age: 52, gender: 'Female', phone: '9988776655', lastVisit: 'Apr 2, 2026',  condition: 'Tooth extraction',   allergies: 'Latex' },
  { id: 'P5', name: 'Vikram Singh',   mrn: 'MR1029384756', age: 39, gender: 'Male',   phone: '7766554433', lastVisit: 'Mar 15, 2026', condition: 'Orthodontics',       allergies: 'None' },
  { id: 'P6', name: 'Anita Nair',     mrn: 'MR6574839201', age: 31, gender: 'Female', phone: '8899001122', lastVisit: 'Apr 5, 2026',  condition: 'Teeth whitening',    allergies: 'None' },
];

export const MOCK_TREATMENT_PLANS = [
  { id: 'T1', patient: 'Arjun Sharma',  title: 'Dental Implant Care',     stage: 2, totalStages: 6, started: 'Apr 7, 2026',   expected: 'Oct 7, 2026',  status: 'active'   },
  { id: 'T2', patient: 'Priya Patel',   title: 'Root Canal Recovery',     stage: 1, totalStages: 4, started: 'Apr 7, 2026',   expected: 'Jun 7, 2026',  status: 'active'   },
  { id: 'T3', patient: 'Vikram Singh',  title: 'Orthodontic Treatment',   stage: 3, totalStages: 6, started: 'Jan 15, 2026',  expected: 'Jan 15, 2028', status: 'active'   },
  { id: 'T4', patient: 'Sunita Reddy',  title: 'Periodontal Therapy',     stage: 4, totalStages: 4, started: 'Feb 1, 2026',   expected: 'May 1, 2026',  status: 'completed'},
];

export const LAB_TESTS = [
  { id: 'BGF',  code: 'BGF',   name: 'Blood Glucose Fasting', category: 'Biochemistry', price: 100 },
  { id: 'BGPP', code: 'BGPP',  name: 'Blood Glucose PP',      category: 'Biochemistry', price: 100 },
  { id: 'HBA1C',code: 'HBA1C', name: 'HbA1c',                 category: 'Biochemistry', price: 450 },
  { id: 'KFT',  code: 'KFT',   name: 'Kidney Function Test',  category: 'Biochemistry', price: 500 },
  { id: 'LFT',  code: 'LFT',   name: 'Liver Function Test',   category: 'Biochemistry', price: 550 },
  { id: 'CBC',  code: 'CBC',   name: 'Complete Blood Count',  category: 'Haematology',  price: 250 },
  { id: 'TSH',  code: 'TSH',   name: 'TSH',                   category: 'Endocrine',    price: 350 },
];

export const TREATMENT_TEMPLATES = [
  {
    id: 'TPL1', name: 'Dental Implant Care Plan',
    diagnosis: 'Missing Tooth, Edentulous Area, Tooth Loss',
    approach: 'Implant placement, osseointegration period, abutment and crown placement.',
    duration: '4–6 months', stages: 6, department: 'Dental',
  },
  {
    id: 'TPL2', name: 'Orthodontic Treatment Plan',
    diagnosis: 'Malocclusion, Crooked Teeth, Overbite, Underbite',
    approach: 'Braces or clear aligners, regular adjustments, retainer after treatment.',
    duration: '18–24 months', stages: 6, department: 'Dental',
  },
  {
    id: 'TPL3', name: 'Root Canal Treatment Recovery',
    diagnosis: 'Pulpitis, Periapical Abscess, Tooth Infection',
    approach: 'Pulp removal, canal shaping and filling, crown placement.',
    duration: '2–4 weeks', stages: 4, department: 'Dental',
  },
];

// ─── Pharmacy Nav Items ───────────────────────────────────────────────────────
export const PHARMACY_NAV_ITEMS = [
  { key: 'ph-dashboard', label: 'Dashboard',  icon: 'home'      },
  { key: 'ph-orders',    label: 'Orders',      icon: 'fileText'  },
  { key: 'ph-inventory', label: 'Inventory',   icon: 'briefcase' },
  { key: 'ph-profile',   label: 'My Profile',  icon: 'userCircle'},
];

// ─── Reception Staff Nav Items ────────────────────────────────────────────────
export const STAFF_NAV_ITEMS = [
  { key: 'st-dashboard',    label: 'Dashboard',    icon: 'home'        },
  { key: 'st-walkin',       label: 'Walk-In',       icon: 'user'        },
  { key: 'st-queue',        label: 'Queue',         icon: 'queue'       },
  { key: 'st-appointments', label: 'Appointments',  icon: 'appointments'},
];

// ─── LCD Display Nav Items ────────────────────────────────────────────────────
export const LCD_NAV_ITEMS = [
  { key: 'lcd-queue',     label: 'Queue Display', icon: 'queue'    },
  { key: 'lcd-analytics', label: 'Analytics',     icon: 'activity' },

  { key: 'lcd-queue',     label: 'Queue Display', icon: 'queue'    },
  { key: 'lcd-analytics', label: 'Analytics',     icon: 'activity' },
]

