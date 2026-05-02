import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Doctor, Appointment, TimeSlot, DayAvailability } from '@/types';

interface AppointmentContextType {
    doctors: Doctor[];
    appointments: Appointment[];
    addAppointment: (appointment: Omit<Appointment, 'id' | 'status' | 'doctor'>) => Promise<Appointment>;
    getDoctorById: (id: string) => Doctor | undefined;
    getAppointmentsByPatientId: (patientId: string) => Appointment[];
    getAvailability: (doctorId: string, date: string) => Promise<DayAvailability[]>;
    cancelAppointment: (id: string) => Promise<void>;
    rescheduleAppointment: (id: string, newDate: string, newStartTime: string) => Promise<void>;
}

const AppointmentContext = createContext<AppointmentContextType | undefined>(undefined);

// Mock Doctors Data
const MOCK_DOCTORS: Doctor[] = [
    {
        id: 'd1',
        userId: 'u_d1',
        firstName: 'Sarah',
        lastName: 'Wilson',
        specialization: 'Cardiologist',
        experience: 12,
        rating: 4.9,
        bio: 'Expert in cardiovascular health with over a decade of experience.',
        avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300&h=300'
    },
    {
        id: 'd2',
        userId: 'u_d2',
        firstName: 'Michael',
        lastName: 'Chen',
        specialization: 'Neurologist',
        experience: 15,
        rating: 4.8,
        bio: 'Specializing in neurological disorders and brain health.',
        avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=300&h=300'
    },
    {
        id: 'd3',
        userId: 'u_d3',
        firstName: 'Emily',
        lastName: 'Brooks',
        specialization: 'Pediatrician',
        experience: 8,
        rating: 4.9,
        bio: 'Dedicated to providing the best care for children and adolescents.',
        avatar: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&q=80&w=300&h=300'
    },
    {
        id: 'd4',
        userId: 'u_d4',
        firstName: 'James',
        lastName: 'Carter',
        specialization: 'Orthopedic Surgeon',
        experience: 20,
        rating: 4.7,
        bio: 'Specialist in bone, joint, and muscle health.',
        avatar: 'https://images.unsplash.com/photo-1622253692010-333188c1c854?auto=format&fit=crop&q=80&w=300&h=300'
    },
    {
        id: 'd5',
        userId: 'u_d5',
        firstName: 'Olivia',
        lastName: 'Martinez',
        specialization: 'Dermatologist',
        experience: 10,
        rating: 4.8,
        bio: 'Expert in skin health and cosmetic dermatology.',
        avatar: 'https://images.unsplash.com/photo-1527613426441-4da17471d66d?auto=format&fit=crop&q=80&w=300&h=300'
    }
];

export const AppointmentProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [doctors] = useState<Doctor[]>(MOCK_DOCTORS);
    const [appointments, setAppointments] = useState<Appointment[]>([]);

    const addAppointment = async (newAppointment: Omit<Appointment, 'id' | 'status' | 'doctor'>) => {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        const appointment: Appointment = {
            ...newAppointment,
            id: Math.random().toString(36).substr(2, 9),
            status: 'scheduled',
            doctor: doctors.find(d => d.id === newAppointment.doctorId)
        };

        setAppointments(prev => [...prev, appointment]);
        return appointment;
    };

    const getDoctorById = (id: string) => {
        return doctors.find(d => d.id === id);
    };

    const getAppointmentsByPatientId = (patientId: string) => {
        return appointments.filter(a => a.patientId === patientId);
    };

    const getAvailability = async (doctorId: string, monthStr: string): Promise<DayAvailability[]> => {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));

        // Generate slots for the requested month
        const [year, month] = monthStr.split('-').map(Number);
        const daysInMonth = new Date(year, month, 0).getDate();
        const availability: DayAvailability[] = [];

        for (let i = 1; i <= daysInMonth; i++) {
            const date = `${year}-${String(month).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
            const dayOfWeek = new Date(date).getDay();

            // Skip weekends (0=Sun, 6=Sat)
            if (dayOfWeek === 0 || dayOfWeek === 6) continue;

            const slots: TimeSlot[] = [];
            const startHour = 9;
            const endHour = 17; // 5 PM

            for (let h = startHour; h < endHour; h++) {
                const time = `${h > 12 ? h - 12 : h}:00 ${h >= 12 ? 'PM' : 'AM'}`;
                const endTimeValue = h + 1;
                const endTime = `${endTimeValue > 12 ? endTimeValue - 12 : endTimeValue}:00 ${endTimeValue >= 12 ? 'PM' : 'AM'}`;

                // Check if slot is already booked
                const isBooked = appointments.some(a =>
                    a.doctorId === doctorId &&
                    a.date === date &&
                    a.startTime === time
                );

                slots.push({
                    id: `${date}-${h}`,
                    startTime: time,
                    endTime: endTime,
                    isAvailable: !isBooked
                });
            }

            availability.push({ date, slots });
        }

        return availability;
    };

    const cancelAppointment = async (id: string) => {
        await new Promise(resolve => setTimeout(resolve, 500));
        setAppointments(prev => prev.map(apt =>
            apt.id === id ? { ...apt, status: 'cancelled' as const } : apt
        ));
    };

    const rescheduleAppointment = async (id: string, newDate: string, newStartTime: string) => {
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Validate input
        if (!newDate || !newStartTime) {
            throw new Error('Date and time are required');
        }

        setAppointments(prev => prev.map(apt => {
            if (apt.id === id) {
                return {
                    ...apt,
                    date: newDate,
                    startTime: newStartTime,
                    // Calculate end time (assuming 30-minute appointments)
                    endTime: calculateEndTime(newStartTime),
                    status: 'scheduled' as const,
                };
            }
            return apt;
        }));
    };

    // Helper function to calculate end time (30 minutes after start time)
    const calculateEndTime = (startTime: string): string => {
        const [hours, minutes] = startTime.split(':').map(Number);
        let endHours = hours;
        let endMinutes = minutes + 30;
        
        if (endMinutes >= 60) {
            endHours += 1;
            endMinutes -= 60;
        }
        
        return `${String(endHours).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}`;
    };

    return (
        <AppointmentContext.Provider value={{
            doctors,
            appointments,
            addAppointment,
            getDoctorById,
            getAppointmentsByPatientId,
            getAvailability,
            cancelAppointment,
            rescheduleAppointment
        }}>
            {children}
        </AppointmentContext.Provider>
    );
};

export const useAppointment = () => {
    const context = useContext(AppointmentContext);
    if (context === undefined) {
        throw new Error('useAppointment must be used within an AppointmentProvider');
    }
    return context;
};
