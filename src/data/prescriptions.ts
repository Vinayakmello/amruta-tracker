/* Transcribed from prescriptions. Handwritten ones can be misread — check names/doses
   against the original image (the "View prescription" link). */
export interface Medicine { name: string; generic?: string; dose?: string; schedule: string; duration: string; note?: string }
export interface Prescription {
  doctor: string
  role: string
  clinic: string
  date: string // YYYY-MM-DD
  diagnosis?: string[]
  medicines: Medicine[]
  advice?: string[]
  followUp: string
  file: string // in public/reports/
}

// schedule = morning – afternoon – night
export const PRESCRIPTIONS: Prescription[] = [
  {
    doctor: 'Dr. Basavaraj G S',
    role: 'Endocrinology',
    clinic: 'Shashi Advanced Health',
    date: '2026-12-08',
    medicines: [
      { name: 'Lyumjev injection', generic: 'Insulin lispro (100 IU/ml)', schedule: '6 – 8 – 6', duration: '2 weeks', note: 'Units before meals: 6 breakfast, 8 lunch, 6 dinner' },
      { name: 'Tresiba 100 U/ml Penfill', generic: 'Insulin degludec (100 IU)', schedule: '0 – 0 – 25', duration: '2 weeks', note: '25 units after dinner' },
      { name: 'Euthyrox 125 mcg tablet', generic: 'Levothyroxine (125 mcg)', schedule: '1 – 0 – 0', duration: '3 months', note: '1 tablet in the morning, empty stomach' },
      { name: 'Diabetes Nutripack', generic: 'Protein supplement', schedule: '—', duration: '2 weeks', note: 'To see the in-house dietician for the same' },
    ],
    advice: [
      'Follow a fixed sleep and meal routine',
      'Take fresh fruits and green vegetables in diet',
      'Avoid processed food',
      'Calorie-restricted diet; ensure adequate protein',
      'Exercise daily',
    ],
    followUp: 'Visit on Tue 22 Dec 2026 · Sugar monitoring – CGM',
    file: 'shashi-2026-12-08-prescription.jpg',
  },
  {
    doctor: 'Dr. Chaitra S. Niranthara',
    role: 'Reproductive Immunology & High Risk Pregnancy',
    clinic: 'Chanre Rheumatology & Immunology Center',
    date: '2026-11-05',
    diagnosis: ['Primary infertility with APLA +ve', 'Hypothyroidism / Hashimoto thyroiditis', 'Type 1 DM', 'PCOS', 'NAFLD', 'S/P ASD closure'],
    medicines: [
      { name: 'HCQS', dose: '200 mg', schedule: '1 – 0 – 1', duration: '2 months' },
      { name: 'Fol 123', schedule: '1 – 0 – 0', duration: '2 months' },
      { name: 'Ecosprin', dose: '75 mg', schedule: '0 – 0 – 1', duration: '2 months' },
      { name: 'Sisunteen', schedule: '1 – 0 – 1', duration: '2 months', note: 'Name hard to read' },
      { name: 'Myofem', schedule: '1 – 0 – 1', duration: '2 months' },
    ],
    followUp: 'Review after 2 months with CBC, ESR, CRP, S. creatinine',
    file: 'chanre-2026-11-05-prescription.webp',
  },
  {
    doctor: 'Dr. Narendra B S',
    role: 'Endocrinology',
    clinic: 'Sattva Super Speciality Centre',
    date: '2025-08-25',
    diagnosis: ['Primary hypothyroid – 1 yr', 'Type 1 – Aug 2025'],
    medicines: [
      { name: 'Thyronorm 100 mcg tablet', generic: 'Thyroxine (100 mcg)', schedule: '1 – 0 – 0', duration: 'Daily', note: 'Empty stomach' },
      { name: 'Lyumjev (HumaPen)', schedule: '—', duration: 'Daily', note: 'S/C just before food. The printed dose 8 – 10 – 6 is crossed out on the sheet' },
      { name: 'Tresiba (NovoPen 4)', schedule: '0 – 0 – 14', duration: 'Daily', note: 'S/C at 10 PM, after dinner' },
    ],
    advice: ['Accu-Chek glucometer (1)'],
    followUp: 'Next visit in 1 week',
    file: 'sattva-2025-08-25-prescription.jpg',
  },
  {
    doctor: 'Dr. Narendra B S',
    role: 'Endocrinology',
    clinic: 'Sattva Super Speciality Centre',
    date: '2024-04-20',
    diagnosis: ['Primary hypothyroid – 1 yr'],
    medicines: [
      { name: 'Thyronorm 75 µg tablet', schedule: '1 – 0 – 0', duration: '3 months', note: 'Empty stomach' },
    ],
    followUp: 'Tests: TSH, Free T4, Anti-TPO · Next visit in 2 days · Review in 3 months with TSH',
    file: 'sattva-2024-04-20-prescription.jpg',
  },
]
