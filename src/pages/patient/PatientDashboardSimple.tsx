import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import appointmentService from '@/services/appointmentService';
import CalendarView from '@/components/calendar/CalendarView';
import { RealTimeProvider, useRealTime } from '@/contexts/RealTimeContext';
import type { Appointment } from '@/types';

const PatientDashboardContent: React.FC = () => {
  const { user } = useAuth();
  const rt = useRealTime();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [calendarRefresh, setCalendarRefresh] = useState(0);

  const loadData = async () => {
    try {
      const [doctorsData, appointmentsData] = await Promise.all([
        appointmentService.getDoctors(),
        appointmentService.getAppointments({}),
      ]);
      
      setDoctors(Array.isArray(doctorsData) ? doctorsData : []);
      setAppointments(Array.isArray(appointmentsData) ? appointmentsData : []);
      
      if (Array.isArray(doctorsData) && doctorsData.length > 0) {
        setSelectedDoctorId(doctorsData[0]?.id || '');
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    
    // Listen for real-time availability updates
    const unsubAvail = rt.on('availability:updated', () => {
      console.log('Availability updated, refreshing calendar...');
      setCalendarRefresh(prev => prev + 1);
    });
    
    // Listen for appointment bookings
    const unsubAppt = rt.on('appointment:booked', () => {
      console.log('Appointment booked, reloading data...');
      loadData();
    });
    
    return () => {
      unsubAvail();
      unsubAppt();
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Patient Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome, {user?.firstName || 'Patient'}! Manage your appointments and medical information.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Upcoming Appointments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{appointments.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Available Doctors</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{doctors.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Your Email</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm font-mono">{user?.email}</div>
          </CardContent>
        </Card>
      </div>

      {/* Appointments Section */}
      <Card>
        <CardHeader>
          <CardTitle>Your Appointments</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <p className="text-muted-foreground">Loading appointments...</p>
            </div>
          ) : appointments.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <p className="text-muted-foreground">No appointments scheduled yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {appointments.map((apt) => (
                <div key={apt.id} className="p-4 border border-border rounded-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold">{apt.doctor?.firstName} {apt.doctor?.lastName}</h3>
                      <p className="text-sm text-muted-foreground">
                        {new Date(apt.date).toLocaleDateString()} • {apt.startTime}
                      </p>
                    </div>
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                      {apt.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Book Appointment Section */}
      <Card>
        <CardHeader>
          <CardTitle>Book an Appointment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <p className="text-muted-foreground">Loading doctors...</p>
          ) : doctors.length === 0 ? (
            <p className="text-muted-foreground">No doctors available</p>
          ) : (
            <>
              <div>
                <label className="text-sm font-medium">Select Doctor</label>
                <select
                  value={selectedDoctorId}
                  onChange={(e) => setSelectedDoctorId(e.target.value)}
                  className="w-full mt-2 p-2 border border-border rounded-md bg-background"
                >
                  {doctors.map((doctor) => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.firstName} {doctor.lastName} - {doctor.specialization}
                    </option>
                  ))}
                </select>
              </div>

              {selectedDoctorId && (
                <div>
                  <label className="text-sm font-medium">Available Slots</label>
                  <div className="mt-2 p-4 bg-card border border-border rounded-md">
                    <CalendarView key={`calendar-${selectedDoctorId}-${calendarRefresh}`} doctorId={selectedDoctorId} role="patient" />
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

const PatientDashboardSimple: React.FC = () => {
  return (
    <RealTimeProvider>
      <PatientDashboardContent />
    </RealTimeProvider>
  );
};

export default PatientDashboardSimple;
