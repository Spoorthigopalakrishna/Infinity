import React, { useEffect, useState } from 'react';
import { Calendar, Clock, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import appointmentService from '@/services/appointmentService';
import CalendarView from '@/components/calendar/CalendarView';
import AvailabilityManager from '@/components/calendar/AvailabilityManager';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RealTimeProvider, useRealTime } from '@/contexts/RealTimeContext';
import { useAuth } from '@/contexts/AuthContext';
import type { Appointment } from '@/types';

const DoctorScheduleContent: React.FC = () => {
  const { user } = useAuth();
  const rt = useRealTime();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'scheduled' | 'completed' | 'cancelled'>('scheduled');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const loadAppointments = async () => {
    try {
      const data = await appointmentService.getAppointments({ status: filter });
      setAppointments(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch appointments:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
    const unsub = rt.on('appointment:booked', () => loadAppointments());
    return unsub;
  }, [filter]);

  // Filter appointments for selected date
  const selectedDateStr = selectedDate.toISOString().split('T')[0];
  const appointmentsForDate = appointments.filter(a => a.date === selectedDateStr);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Schedule & Availability</h1>
        <p className="text-muted-foreground">Manage your schedule, set availability, and view appointments</p>
      </div>

      {/* Calendar + Availability Manager Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <Card className="lg:col-span-1 bg-card/50 border-border/40">
          <CardHeader>
            <CardTitle className="text-base">Calendar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4">
              {/* Date Picker Display */}
              <div className="flex items-center justify-between mb-2">
                <button
                  onClick={() => setSelectedDate(new Date(selectedDate.getTime() - 86400000))}
                  className="p-1 hover:bg-muted rounded transition-colors"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <div className="text-center">
                  <div className="text-sm font-medium text-muted-foreground">
                    {selectedDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                  </div>
                  <div className="text-2xl font-bold text-primary">{selectedDate.getDate()}</div>
                  <div className="text-xs text-muted-foreground">
                    {selectedDate.toLocaleDateString('en-US', { weekday: 'short' })}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedDate(new Date(selectedDate.getTime() + 86400000))}
                  className="p-1 hover:bg-muted rounded transition-colors"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
              
              {/* Month Calendar */}
              <CalendarView doctorId={user?.id || '1'} role="doctor" />
            </div>
          </CardContent>
        </Card>

        {/* Availability Manager */}
        <Card className="lg:col-span-1 bg-card/50 border-border/40">
          <CardHeader>
            <CardTitle className="text-base">Set Availability</CardTitle>
          </CardHeader>
          <CardContent>
            <AvailabilityManager doctorId={user?.id || '1'} onSaved={loadAppointments} />
          </CardContent>
        </Card>

        {/* Date Summary */}
        <Card className="lg:col-span-1 bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20">
          <CardHeader>
            <CardTitle className="text-base">Selected Date</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="p-3 bg-primary/10 border border-primary/30 rounded-lg">
              <div className="text-2xl font-bold text-primary mb-1">
                {selectedDate.toLocaleDateString('en-US', { weekday: 'long' })}
              </div>
              <div className="text-sm text-muted-foreground">
                {selectedDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
            </div>
            <div className="p-3 bg-card border border-border rounded-lg">
              <p className="text-xs font-medium text-muted-foreground mb-1">APPOINTMENTS TODAY</p>
              <p className="text-2xl font-bold text-foreground">{appointmentsForDate.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter & Appointments */}
      <div>
        <div className="flex gap-3 flex-wrap mb-4">
          {(['all', 'scheduled', 'completed', 'cancelled'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors capitalize ${
                filter === status
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card border border-border text-foreground hover:bg-muted'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Appointments List for Selected Date */}
        <Card className="bg-card/50 border-border/40">
          <CardHeader>
            <CardTitle className="text-lg">
              Appointments on {selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {isLoading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-20 rounded-lg bg-muted animate-pulse" />
                  ))}
                </div>
              ) : appointmentsForDate.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No appointments on this date</p>
                </div>
              ) : (
                appointmentsForDate.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="bg-card border border-border rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                      <div className="space-y-1">
                        <h3 className="font-semibold text-foreground">
                          {appointment.patient?.firstName} {appointment.patient?.lastName}
                        </h3>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            <span>{appointment.startTime} - {appointment.endTime}</span>
                          </div>
                        </div>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium capitalize whitespace-nowrap ${
                          appointment.status === 'scheduled'
                            ? 'bg-blue-100 text-blue-700'
                            : appointment.status === 'completed'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {appointment.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const DoctorSchedulePage: React.FC = () => {
  return (
    <RealTimeProvider>
      <DoctorScheduleContent />
    </RealTimeProvider>
  );
};

export default DoctorSchedulePage;
