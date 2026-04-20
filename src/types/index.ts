export type UserRole = 'admin' | 'doctor' | 'staff' | 'patient';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  createdAt: string;
  // Profile completion status
  profileCompleted?: boolean;
  // Patient Profile Fields
  dateOfBirth?: string;
  gender?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
  role?: UserRole;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  phone?: string;
}

export interface Doctor {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  specialization: string;
  avatar?: string;
  bio?: string;
  experience: number;
  rating: number;
}

export interface Patient {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  phone?: string;
  lastVisit?: string;
  bloodType?: string;
  allergies?: string[];
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  // Extended fields for dashboard
  pastIllnesses?: string[];
  chronicDiseases?: string[];
  surgicalHistory?: string[];
  familyHistory?: string[];
  medications?: Array<{
    name: string;
    dosage?: string;
    duration?: string;
    ongoing?: boolean;
  }>;
  doctorNotes?: string[];
  diagnosis?: string[];
  symptoms?: string[];
  vitals?: {
    bp?: string;
    pulse?: string;
    temperature?: string;
    weight?: string;
  };
  treatmentPlans?: Array<{ title: string; details?: string; duration?: string }>;
  labReports?: Array<{ id: string; name: string; date?: string; url?: string }>;
  imagingReports?: Array<{ id: string; name: string; date?: string; url?: string }>;
  prescriptions?: Array<{ id: string; medicine: string; dosage?: string; duration?: string; refillHistory?: string[] }>;
  hospitalizations?: Array<{ id: string; admissionDate?: string; dischargeDate?: string; hospital?: string; procedures?: string[]; dischargeSummary?: string }>;
  immunizations?: Array<{ id: string; name: string; date?: string; batch?: string }>;
  lifestyle?: { smoking?: string; alcohol?: string; diet?: string; exercise?: string };
  consentForms?: Array<{ id: string; name: string; signedAt?: string; url?: string }>;
  insurance?: { provider?: string; policyId?: string; coverage?: string };
  accessLogs?: Array<{ time: string; activity: string }>;
  updateHistory?: Array<{ time: string; activity: string; by?: string }>;
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no-show';
  type: 'consultation' | 'follow-up' | 'emergency' | 'routine';
  notes?: string;
  doctor?: Doctor;
  patient?: Patient;
}

export interface Reminder {
  id: string;
  patientId: string;
  patientName: string;
  type: 'follow-up' | 'medication' | 'checkup';
  dueDate: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'completed' | 'snoozed';
  notes?: string;
  visitId?: string;
}

export interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

export interface DayAvailability {
  date: string;
  slots: TimeSlot[];
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  diagnosis: string;
  prescription?: string;
  notes?: string;
  attachments?: FileAttachment[];
}

export interface FileAttachment {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
  uploadedAt: string;
}

export interface DashboardStats {
  totalAppointments: number;
  upcomingAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
}

export interface AdminStats extends DashboardStats {
  totalUsers: number;
  totalDoctors: number;
  totalPatients: number;
  revenue: number;
}

export interface NavigationItem {
  label: string;
  path: string;
  icon: string;
  roles: UserRole[];
}

// Health Metrics Types
export interface HealthMetricDataPoint {
  timestamp: string;
  value: number;
}

export interface BloodPressureDataPoint {
  timestamp: string;
  systolic: number;
  diastolic: number;
}

export interface HealthMetric {
  id: string;
  type: 'blood-pressure' | 'blood-sugar' | 'body-temperature';
  label: string;
  unit: string;
  data: HealthMetricDataPoint[] | BloodPressureDataPoint[];
  lastUpdated: string;
}

export interface HealthMetricsResponse {
  metrics: HealthMetric[];
  patientId: string;
}
