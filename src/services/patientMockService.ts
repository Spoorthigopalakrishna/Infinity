import type { Patient } from '@/types';

export interface PatientsListResponse {
  data: Patient[];
  total: number;
  page: number;
  limit: number;
}

// initial test data (15 patients)
const INITIAL: Patient[] = [
  { id: 'p1', userId: 'u1', firstName: 'John', lastName: 'Doe', dateOfBirth: '1990-01-01', gender: 'male', phone: '555-0101',
    pastIllnesses: ['Influenza (2021)','Bronchitis (2019)'],
    chronicDiseases: ['Hypertension'],
    surgicalHistory: ['Appendectomy (2015)'],
    familyHistory: ['Father: Hypertension','Mother: Diabetes'],
    allergies: ['Penicillin - Rash','Peanuts - Anaphylaxis'],
    medications: [{ name: 'Aspirin', dosage: '100mg', duration: 'ongoing', ongoing: true }],
    doctorNotes: ['Patient presents with mild fever and cough.'],
    diagnosis: ['Upper Respiratory Infection'],
    symptoms: ['Fever','Dry cough','Sore throat'],
    vitals: { bp: '120/80 mmHg', pulse: '72 bpm', temperature: '100.5°F', weight: '70 kg' },
    treatmentPlans: [{ title: 'Rest & Hydration', duration: '1 week' }, { title: 'Antibiotic Course', details: 'Amoxicillin 500mg, 3x daily for 7 days' }],
    labReports: [{ id: 'l1', name: 'Complete Blood Count (CBC)', date: '2024-01-15' }],
    imagingReports: [{ id: 'i1', name: 'Chest X-ray', date: '2024-01-12' }],
    prescriptions: [{ id: 'pr1', medicine: 'Amoxicillin 500mg', dosage: '1 tablet, 3 times daily', duration: '7 days' }],
    hospitalizations: [{ id: 'h1', admissionDate: '2022-08-05', dischargeDate: '2022-08-10', hospital: 'City General Hospital' }],
    immunizations: [{ id: 'v1', name: 'COVID-19 Vaccine (Pfizer)', date: '2021-03-10', batch: 'PFZ-001' }],
    lifestyle: { smoking: 'Never smoked', alcohol: 'Occasional social drinker', diet: 'Balanced diet', exercise: '30 mins daily walk' },
    consentForms: [{ id: 'c1', name: 'Medical Treatment Consent', signedAt: '2024-01-10' }],
    insurance: { provider: 'MediCare Insurance Ltd', policyId: 'MED-2024-123456', coverage: 'Comprehensive Plan' },
    accessLogs: [{ time: '2026-02-08 14:30', activity: 'Accessed medical records' }],
    updateHistory: [{ time: '2026-02-08 10:15', activity: 'Updated profile information', by: 'patient@infinity.med' }]
  },
  { id: 'p2', userId: 'u2', firstName: 'Jane', lastName: 'Smith', dateOfBirth: '1985-06-23', gender: 'female', phone: '555-0202' },
  { id: 'p3', userId: 'u3', firstName: 'Carlos', lastName: 'Martinez', dateOfBirth: '1978-04-11', gender: 'male', phone: '555-0303' },
  { id: 'p4', userId: 'u4', firstName: 'Aisha', lastName: 'Khan', dateOfBirth: '1992-09-30', gender: 'female', phone: '555-0404' },
  { id: 'p5', userId: 'u5', firstName: 'Liu', lastName: 'Wei', dateOfBirth: '1988-12-05', gender: 'other', phone: '555-0505' },
  { id: 'p6', userId: 'u6', firstName: 'Mary', lastName: 'Johnson', dateOfBirth: '1995-07-15', gender: 'female', phone: '555-0606' },
  { id: 'p7', userId: 'u7', firstName: 'Samuel', lastName: 'Lee', dateOfBirth: '1980-02-21', gender: 'male', phone: '555-0707' },
  { id: 'p8', userId: 'u8', firstName: 'Olivia', lastName: 'Brown', dateOfBirth: '1993-11-02', gender: 'female', phone: '555-0808' },
  { id: 'p9', userId: 'u9', firstName: 'Noah', lastName: 'Davis', dateOfBirth: '1975-05-18', gender: 'male', phone: '555-0909' },
  { id: 'p10', userId: 'u10', firstName: 'Emma', lastName: 'Wilson', dateOfBirth: '1999-03-27', gender: 'female', phone: '555-1010' },
  { id: 'p11', userId: 'u11', firstName: 'Liam', lastName: 'Taylor', dateOfBirth: '1982-08-08', gender: 'male', phone: '555-1111' },
  { id: 'p12', userId: 'u12', firstName: 'Sophia', lastName: 'Anderson', dateOfBirth: '1991-10-10', gender: 'female', phone: '555-1212' },
  { id: 'p13', userId: 'u13', firstName: 'Mason', lastName: 'Thomas', dateOfBirth: '1987-01-19', gender: 'male', phone: '555-1313' },
  { id: 'p14', userId: 'u14', firstName: 'Ava', lastName: 'Jackson', dateOfBirth: '1994-06-06', gender: 'female', phone: '555-1414' },
  { id: 'p15', userId: 'u15', firstName: 'Ethan', lastName: 'White', dateOfBirth: '1989-12-12', gender: 'male', phone: '555-1515' },
];

// in-memory mutable store used for dev/testing
let _patients = INITIAL.map((p) => ({ ...p }));

// small delay helper
const delay = (ms = 300) => new Promise((res) => setTimeout(res, ms));

export async function listPatients({ page = 1, limit = 10, q }: { page?: number; limit?: number; q?: string }): Promise<PatientsListResponse> {
  await delay(250);
  const term = (q || '').trim().toLowerCase();
  const filtered = _patients.filter((p) => {
    const name = `${p.firstName} ${p.lastName}`.toLowerCase();
    const phone = (p.phone || '').toLowerCase();
    return !term || name.includes(term) || phone.includes(term);
  });
  const total = filtered.length;
  const start = (page - 1) * limit;
  const data = filtered.slice(start, start + limit);
  return { data, total, page, limit };
}

export async function deletePatientMock(id: string): Promise<void> {
  await delay(200);
  _patients = _patients.filter((p) => p.id !== id);
}

export async function getPatientMock(id: string): Promise<Patient | null> {
  await delay(150);
  const p = _patients.find((x) => x.id === id);
  return p ? { ...p } : null;
}

export async function updatePatientMock(id: string, payload: Partial<Patient>): Promise<Patient> {
  await delay(300);
  const idx = _patients.findIndex((p) => p.id === id);
  if (idx >= 0) {
    _patients[idx] = { ..._patients[idx], ...payload } as Patient;
    return { ..._patients[idx] } as Patient;
  }
  // simulate creation if not found
  const newPatient: Patient = { id, userId: `u_${id}`, firstName: payload.firstName || 'Unknown', lastName: payload.lastName || '', dateOfBirth: payload.dateOfBirth || '', gender: (payload.gender as any) || 'other' } as Patient;
  _patients.push(newPatient);
  return newPatient;
}

export function resetMockPatients() {
  _patients = INITIAL.map((p) => ({ ...p }));
}
