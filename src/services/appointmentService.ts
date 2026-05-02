import api from '@/lib/api';
import type { Appointment, DayAvailability, Doctor, TimeSlot } from '@/types';

// Mock data for demo
const mockDoctors: Doctor[] = [
  {
    id: '1',
    userId: '2',
    firstName: 'Michael',
    lastName: 'Chen',
    specialization: 'Cardiology',
    experience: 15,
    rating: 4.9,
    bio: 'Experienced cardiologist specializing in heart disease prevention.',
  },
  {
    id: '2',
    userId: '4',
    firstName: 'Sarah',
    lastName: 'Williams',
    specialization: 'Dermatology',
    experience: 12,
    rating: 4.8,
    bio: 'Expert in skin conditions and cosmetic dermatology.',
  },
  {
    id: '3',
    userId: '5',
    firstName: 'James',
    lastName: 'Martinez',
    specialization: 'Orthopedics',
    experience: 20,
    rating: 4.7,
    bio: 'Specialist in sports injuries and joint replacements.',
  },
  {
    id: '4',
    userId: '6',
    firstName: 'Lisa',
    lastName: 'Thompson',
    specialization: 'Pediatrics',
    experience: 10,
    rating: 4.9,
    bio: 'Caring pediatrician focused on child development.',
  },
];

// Cache for generated time slots to ensure consistency during a session
const slotsCache: Record<string, TimeSlot[]> = {};

const generateTimeSlots = (date: string): TimeSlot[] => {
  // Return cached slots if already generated
  if (slotsCache[date]) {
    return slotsCache[date];
  }

  const slots: TimeSlot[] = [];
  const hours = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'];
  const endHours = ['09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'];

  hours.forEach((time, index) => {
    slots.push({
      id: `${date}-${index}`,
      startTime: time,
      endTime: endHours[index],
      isAvailable: true, // All slots available for demo
    });
  });

  // Cache the slots
  slotsCache[date] = slots;
  return slots;
};

// Use a mutable array to store appointments (persists during session)
const mockAppointments: Appointment[] = [
  {
    id: '1',
    patientId: '3',
    doctorId: '1',
    date: new Date().toISOString().split('T')[0],
    startTime: '10:00',
    endTime: '10:30',
    status: 'scheduled',
    type: 'consultation',
    doctor: mockDoctors[0],
    patient: {
      id: '3',
      userId: '7',
      firstName: 'Emily',
      lastName: 'Johnson',
      dateOfBirth: '1992-05-15',
      gender: 'female',
      phone: '+1 (555) 123-4567',
    },
  },
  {
    id: '2',
    patientId: '3',
    doctorId: '2',
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    startTime: '14:00',
    endTime: '14:30',
    status: 'scheduled',
    type: 'follow-up',
    doctor: mockDoctors[1],
    patient: {
      id: '3',
      userId: '7',
      firstName: 'Emily',
      lastName: 'Johnson',
      dateOfBirth: '1992-05-15',
      gender: 'female',
      phone: '+1 (555) 123-4567',
    },
  },
];

export const appointmentService = {
  async getDoctors(): Promise<Doctor[]> {
    try {
      const response = await api.get<Doctor[]>('/doctors');
      return response.data;
    } catch {
      return mockDoctors;
    }
  },

  async getDoctorById(id: string): Promise<Doctor> {
    try {
      const response = await api.get<Doctor>(`/doctors/${id}`);
      return response.data;
    } catch {
      const doctor = mockDoctors.find(d => d.id === id);
      if (!doctor) throw new Error('Doctor not found');
      return doctor;
    }
  },

  async getAvailability(doctorId: string, month: string): Promise<DayAvailability[]> {
    try {
      const response = await api.get<DayAvailability[]>(`/doctors/${doctorId}/availability`, {
        params: { month },
      });
      return response.data;
    } catch {
      // Generate mock availability for the month
      const availability: DayAvailability[] = [];
      const [year, monthNum] = month.split('-').map(Number);
      const daysInMonth = new Date(year, monthNum, 0).getDate();

      for (let day = 1; day <= daysInMonth; day++) {
        const date = `${year}-${String(monthNum).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const dateObj = new Date(date);
        // Skip weekends
        if (dateObj.getDay() !== 0 && dateObj.getDay() !== 6) {
          availability.push({
            date,
            slots: generateTimeSlots(date),
          });
        }
      }

      return availability;
    }
  },

  async getAppointments(params?: { patientId?: string; doctorId?: string; status?: string }): Promise<Appointment[]> {
    try {
      const response = await api.get<Appointment[]>('/appointments', { params });
      return response.data;
    } catch {
      return mockAppointments;
    }
  },

  async getAppointmentById(id: string): Promise<Appointment> {
    try {
      const response = await api.get<Appointment>(`/appointments/${id}`);
      return response.data;
    } catch {
      const appointment = mockAppointments.find(a => a.id === id);
      if (!appointment) throw new Error('Appointment not found');
      return appointment;
    }
  },

  async createAppointment(data: Partial<Appointment>): Promise<Appointment> {
    try {
      const response = await api.post<Appointment>('/appointments', data);
      return response.data;
    } catch {
      // Find the doctor to include in the appointment
      const doctor = mockDoctors.find(d => d.id === data.doctorId);
      const newAppointment: Appointment = {
        id: Math.random().toString(36).substr(2, 9),
        patientId: data.patientId || '',
        doctorId: data.doctorId || '',
        date: data.date || '',
        startTime: data.startTime || '',
        endTime: data.endTime || '',
        status: 'scheduled',
        type: data.type || 'consultation',
        notes: data.notes,
        doctor,
      };
      // Add to mock appointments so it shows in lists
      mockAppointments.push(newAppointment);
      return newAppointment;
    }
  },

  async updateAppointment(id: string, data: Partial<Appointment>): Promise<Appointment> {
    try {
      const response = await api.put<Appointment>(`/appointments/${id}`, data);
      return response.data;
    } catch {
      const appointment = mockAppointments.find(a => a.id === id);
      if (!appointment) throw new Error('Appointment not found');
      return { ...appointment, ...data };
    }
  },

  async cancelAppointment(id: string): Promise<void> {
    try {
      await api.delete(`/appointments/${id}`);
    } catch {
      // Mock success
    }
  },
};

export default appointmentService;
