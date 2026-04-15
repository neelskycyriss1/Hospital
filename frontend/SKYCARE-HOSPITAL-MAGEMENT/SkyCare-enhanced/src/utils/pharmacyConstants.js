// ─── Pharmacy Constants & Mock Data ──────────────────────────────────────────

export const MOCK_PHARMACY_STAFF = {
  name: 'Pradeep Nair',
  role: 'Senior Pharmacist',
  empId: 'PH-001',
  email: 'pradeep.ph@skycare.com',
  phone: '9800022001',
};

export const PHARMACY_ORDERS = [
  { id:'PO-3081', patient:'Arjun Sharma',   mrn:'MR2686286643', doctor:'Dr. Rajesh Sharma',   items:['Metformin 500mg x30','Atorvastatin 10mg x30'], total:280, status:'pending',    priority:'normal', time:'09:20', payment:'paid'    },
  { id:'PO-3082', patient:'Priya Patel',    mrn:'MR3891024517', doctor:'Dr. Venkat Reddy',     items:['Amlodipine 5mg x30','Aspirin 75mg x30'],       total:190, status:'processing', priority:'urgent', time:'09:35', payment:'paid'    },
  { id:'PO-3083', patient:'Rohan Mehta',    mrn:'MR5012839274', doctor:'Dr. Priya Patel',      items:['Azithromycin 500mg x5'],                        total:120, status:'ready',      priority:'normal', time:'09:50', payment:'paid'    },
  { id:'PO-3084', patient:'Sunita Reddy',   mrn:'MR7823610059', doctor:'Dr. Harpreet Singh',   items:['Pantoprazole 40mg x14','Dolo 650mg x10'],       total:95,  status:'pending',    priority:'normal', time:'10:05', payment:'pending' },
  { id:'PO-3085', patient:'Vikram Singh',   mrn:'MR1029384756', doctor:'Dr. Anita Gupta',      items:['Cetirizine 10mg x10','Betadine Gargle 100ml'],  total:145, status:'dispensed',  priority:'normal', time:'10:20', payment:'paid'    },
  { id:'PO-3086', patient:'Anita Nair',     mrn:'MR6574839201', doctor:'Dr. Ramesh Iyer',      items:['Amoxicillin 500mg x21','Ibuprofen 400mg x15'],  total:210, status:'pending',    priority:'urgent', time:'10:40', payment:'paid'    },
  { id:'PO-3087', patient:'Kiran Bose',     mrn:'MR9087654321', doctor:'Dr. Neha Mehta',       items:['Dolo 650mg x20','ORS Sachet x5'],               total:75,  status:'ready',      priority:'normal', time:'11:00', payment:'pending' },
  { id:'PO-3088', patient:'Meena Rao',      mrn:'MR1122334455', doctor:'Dr. Rajesh Sharma',    items:['Metformin 1000mg x30','Glimepiride 1mg x30'],   total:350, status:'processing', priority:'normal', time:'11:15', payment:'paid'    },
];

export const MEDICINE_INVENTORY = [
  { id:1,  name:'Metformin 500mg',       category:'Antidiabetic',   stock:850,  minStock:200, unit:'Tablets',  price:4.50,  expiry:'2026-08-15', supplier:'Sun Pharma',   status:'ok'       },
  { id:2,  name:'Atorvastatin 10mg',     category:'Lipid Lowering', stock:620,  minStock:150, unit:'Tablets',  price:6.20,  expiry:'2026-11-30', supplier:'Cipla',        status:'ok'       },
  { id:3,  name:'Amlodipine 5mg',        category:'Antihypertensive',stock:480, minStock:150, unit:'Tablets',  price:3.80,  expiry:'2026-09-20', supplier:'Dr. Reddy\'s', status:'ok'       },
  { id:4,  name:'Azithromycin 500mg',    category:'Antibiotic',     stock:95,   minStock:100, unit:'Tablets',  price:18.50, expiry:'2025-12-31', supplier:'Abbott',       status:'low'      },
  { id:5,  name:'Pantoprazole 40mg',     category:'Antacid',        stock:740,  minStock:200, unit:'Tablets',  price:5.10,  expiry:'2026-07-10', supplier:'Sun Pharma',   status:'ok'       },
  { id:6,  name:'Amoxicillin 500mg',     category:'Antibiotic',     stock:310,  minStock:150, unit:'Capsules', price:8.20,  expiry:'2025-11-30', supplier:'Cipla',        status:'expiring' },
  { id:7,  name:'Dolo 650mg',            category:'Analgesic',      stock:1200, minStock:300, unit:'Tablets',  price:2.10,  expiry:'2026-12-15', supplier:'Micro Labs',   status:'ok'       },
  { id:8,  name:'Cetirizine 10mg',       category:'Antihistamine',  stock:45,   minStock:100, unit:'Tablets',  price:3.20,  expiry:'2026-06-30', supplier:'GSK',          status:'low'      },
  { id:9,  name:'Ibuprofen 400mg',       category:'NSAID',          stock:560,  minStock:150, unit:'Tablets',  price:4.00,  expiry:'2026-10-20', supplier:'Pfizer',       status:'ok'       },
  { id:10, name:'Glimepiride 1mg',       category:'Antidiabetic',   stock:185,  minStock:200, unit:'Tablets',  price:7.80,  expiry:'2026-05-15', supplier:'Sanofi',       status:'low'      },
  { id:11, name:'Aspirin 75mg',          category:'Antiplatelet',   stock:920,  minStock:200, unit:'Tablets',  price:1.50,  expiry:'2027-01-10', supplier:'Bayer',        status:'ok'       },
  { id:12, name:'ORS Sachet',            category:'Electrolyte',    stock:280,  minStock:100, unit:'Sachets',  price:12.00, expiry:'2026-08-30', supplier:'Electroral',   status:'ok'       },
];

export const PHARMACY_STATS_HISTORY = [
  { date:'04/07', orders:42, revenue:8400  },
  { date:'04/08', orders:38, revenue:7200  },
  { date:'04/09', orders:51, revenue:10200 },
  { date:'04/10', orders:44, revenue:8800  },
  { date:'04/11', orders:29, revenue:5800  },
  { date:'04/12', orders:56, revenue:11200 },
  { date:'04/13', orders:23, revenue:4600  },
];

export const DRUG_CATEGORIES = ['Antidiabetic','Antibiotic','Analgesic','Antihypertensive','Antacid','Lipid Lowering','Antihistamine','NSAID','Antiplatelet','Electrolyte'];
