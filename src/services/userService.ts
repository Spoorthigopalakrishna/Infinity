import api from '@/lib/api';
import type { User, Patient, AdminStats, DashboardStats } from '@/types';

// Mock data
const mockUsers: User[] = [
  {
    id: '1',
    email: 'admin@infinity.med',
    firstName: 'Sarah',
    lastName: 'Johnson',
    role: 'admin',
    createdAt: '2024-01-01',
  },
  {
    id: '2',
    email: 'doctor@infinity.med',
    firstName: 'Michael',
    lastName: 'Chen',
    role: 'doctor',
    createdAt: '2024-01-15',
  },
  {
    id: '3',
    email: 'patient@infinity.med',
    firstName: 'Emily',
    lastName: 'Davis',
    role: 'patient',
    createdAt: '2024-02-01',
  },
  {
    id: '4',
    email: 'sarah.w@infinity.med',
    firstName: 'Sarah',
    lastName: 'Williams',
    role: 'doctor',
    createdAt: '2024-02-10',
  },
  {
    id: '5',
    email: 'james.m@infinity.med',
    firstName: 'James',
    lastName: 'Martinez',
    role: 'doctor',
    createdAt: '2024-02-15',
  },
];

export const userService = {
  async getUsers(): Promise<User[]> {
    try {
      const response = await api.get<User[]>('/users');
      if (!Array.isArray(response.data)) {
        throw new Error('Invalid response format');
      }
      return response.data;
    } catch {
      return mockUsers;
    }
  },

  async getUserById(id: string): Promise<User> {
    try {
      const response = await api.get<User>(`/users/${id}`);
      return response.data;
    } catch {
      const user = mockUsers.find(u => u.id === id);
      if (!user) throw new Error('User not found');
      return user;
    }
  },

  async updateUser(id: string, data: Partial<User>): Promise<User> {
    try {
      const response = await api.put<User>(`/users/${id}`, data);
      return response.data;
    } catch {
      const user = mockUsers.find(u => u.id === id);
      if (!user) throw new Error('User not found');
      return { ...user, ...data };
    }
  },

  async deleteUser(id: string): Promise<void> {
    try {
      await api.delete(`/users/${id}`);
    } catch {
      // Mock success
    }
  },

  async getPatientProfile(userId: string): Promise<Patient> {
    try {
      const response = await api.get<Patient>(`/patients/${userId}`);
      return response.data;
    } catch {
      // Check localStorage for saved profile
      const savedProfile = localStorage.getItem(`patient_profile_${userId}`);
      if (savedProfile) {
        return JSON.parse(savedProfile);
      }
      // Return empty profile for new users (with extended fields)
      return {
        id: '1',
        userId,
        firstName: '',
        lastName: '',
        dateOfBirth: '',
        gender: 'male',
        bloodType: '',
        allergies: [],
        emergencyContact: {
          name: '',
          phone: '',
          relationship: '',
        },
        pastIllnesses: [],
        chronicDiseases: [],
        surgicalHistory: [],
        familyHistory: [],
        medications: [],
        doctorNotes: [],
        diagnosis: [],
        symptoms: [],
        vitals: {},
        treatmentPlans: [],
        labReports: [],
        imagingReports: [],
        prescriptions: [],
        hospitalizations: [],
        immunizations: [],
        lifestyle: {},
        consentForms: [],
        insurance: {},
        accessLogs: [],
        updateHistory: [],
      };
    }
  },

  async updatePatientProfile(userId: string, data: Partial<Patient>): Promise<Patient> {
    try {
      const response = await api.put<Patient>(`/patients/${userId}`, data);
      return response.data;
    } catch {
      const updatedProfile: Patient = {
        id: '1',
        userId,
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        dateOfBirth: data.dateOfBirth || '',
        gender: data.gender || 'male',
        bloodType: data.bloodType,
        allergies: data.allergies,
        emergencyContact: data.emergencyContact,
      };
      // Save to localStorage for persistence
      localStorage.setItem(`patient_profile_${userId}`, JSON.stringify(updatedProfile));
      return updatedProfile;
    }
  },

  async getAdminStats(): Promise<AdminStats> {
    try {
      const response = await api.get<AdminStats>('/admin/stats');
      return response.data;
    } catch {
      return {
        totalUsers: 156,
        totalDoctors: 24,
        totalPatients: 128,
        totalAppointments: 1247,
        upcomingAppointments: 45,
        completedAppointments: 1180,
        cancelledAppointments: 22,
        revenue: 89750,
      };
    }
  },

  async getDoctorStats(): Promise<DashboardStats> {
    try {
      const response = await api.get<DashboardStats>('/doctor/stats');
      return response.data;
    } catch {
      return {
        totalAppointments: 187,
        upcomingAppointments: 12,
        completedAppointments: 168,
        cancelledAppointments: 7,
      };
    }
  },

  async getPatientStats(): Promise<DashboardStats> {
    try {
      const response = await api.get<DashboardStats>('/patient/stats');
      return response.data;
    } catch {
      return {
        totalAppointments: 15,
        upcomingAppointments: 2,
        completedAppointments: 12,
        cancelledAppointments: 1,
      };
    }
  },

  async getPatients(): Promise<User[]> {
    try {
      const response = await api.get<User[]>('/patients');
      return Array.isArray(response.data) ? response.data : mockUsers.filter(u => u.role === 'patient');
    } catch {
      return mockUsers.filter(u => u.role === 'patient');
    }
  },
};

export default userService;
