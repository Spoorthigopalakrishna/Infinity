import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Users, TrendingUp, Stethoscope, FileText } from 'lucide-react';
import StatCard from '@/components/dashboard/StatCard';
import AppointmentCard from '@/components/dashboard/AppointmentCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import userService from '@/services/userService';
import appointmentService from '@/services/appointmentService';
import type { DashboardStats, Appointment } from '@/types';
import CalendarView from '@/components/calendar/CalendarView';
import AvailabilityManager from '@/components/calendar/AvailabilityManager';
import { RealTimeProvider } from '@/contexts/RealTimeContext';

const DoctorDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Map user ID to doctor ID - for now, use '1' as default (matches mock doctor)
  // In production, this would be fetched from backend
  const doctorId = user?.id === 'doctor-1' || user?.role === 'doctor' ? '1' : '2';

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, appointmentsData] = await Promise.all([
          userService.getDoctorStats(),
          appointmentService.getAppointments({ status: 'scheduled' }),
        ]);
        setStats(statsData);
        setAppointments(Array.isArray(appointmentsData) ? appointmentsData : []);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 rounded-xl bg-card border border-border animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <RealTimeProvider>
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Doctor Dashboard</h1>
        <p className="text-muted-foreground">Manage your schedule and patients</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Appointments"
          value={stats?.totalAppointments || 0}
          icon={Calendar}
          variant="primary"
        />
        <StatCard
          title="Upcoming"
          value={stats?.upcomingAppointments || 0}
          icon={Clock}
          variant="info"
        />
        <StatCard
          title="Completed"
          value={stats?.completedAppointments || 0}
          icon={TrendingUp}
          variant="success"
        />
        <StatCard
          title="Cancelled"
          value={stats?.cancelledAppointments || 0}
          icon={Users}
          variant="warning"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Today's Schedule */}
        <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display font-semibold text-lg text-foreground">Today's Schedule</h2>
            <span className="text-sm text-muted-foreground">
              {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          </div>
          {appointments.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No appointments scheduled for today</p>
            </div>
          ) : (
            <div className="space-y-3">
              {appointments.slice(0, 4).map(appointment => (
                <AppointmentCard key={appointment.id} appointment={appointment} variant="compact" />
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
          <h2 className="font-display font-semibold text-lg text-foreground mb-6">Quick Actions</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <button 
              onClick={() => navigate('/doctor/schedule')}
              className="flex items-center gap-3 p-4 rounded-lg bg-primary/5 border border-primary/20 hover:bg-primary/10 transition-colors">
              <Calendar className="h-5 w-5 text-primary" />
              <span className="font-medium text-foreground">View Schedule</span>
            </button>
            <button 
              onClick={() => navigate('/doctor/patients')}
              className="flex items-center gap-3 p-4 rounded-lg bg-info/5 border border-info/20 hover:bg-info/10 transition-colors">
              <Users className="h-5 w-5 text-info" />
              <span className="font-medium text-foreground">My Patients</span>
            </button>
            <button 
              onClick={() => navigate('/doctor/appointments')}
              className="flex items-center gap-3 p-4 rounded-lg bg-success/5 border border-success/20 hover:bg-success/10 transition-colors">
              <Stethoscope className="h-5 w-5 text-success" />
              <span className="font-medium text-foreground">Consultations</span>
            </button>
            <button 
              onClick={() => navigate('/doctor/records')}
              className="flex items-center gap-3 p-4 rounded-lg bg-warning/5 border border-warning/20 hover:bg-warning/10 transition-colors">
              <FileText className="h-5 w-5 text-warning" />
              <span className="font-medium text-foreground">Medical Records</span>
            </button>
          </div>
        </div>
        <div className="md:col-span-2">
          <Card className="bg-card/50 border-border/40">
            <CardHeader>
              <CardTitle className="text-lg">Availability & Calendar</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <AvailabilityManager doctorId={doctorId} />
                </div>
                <div>
                  <CalendarView doctorId={doctorId} role="doctor" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
    </RealTimeProvider>
  );
};

export default DoctorDashboard;
