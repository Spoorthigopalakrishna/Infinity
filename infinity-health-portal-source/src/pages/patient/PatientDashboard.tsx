import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, FileText, Plus, TrendingUp } from 'lucide-react';
import StatCard from '@/components/dashboard/StatCard';
import AppointmentCard from '@/components/dashboard/AppointmentCard';
import userService from '@/services/userService';
import appointmentService from '@/services/appointmentService';
import type { DashboardStats, Appointment } from '@/types';

const PatientDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, appointmentsData] = await Promise.all([
          userService.getPatientStats(),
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
            <div key={i} className="h-32 rounded-xl bg-card border border-primary/20 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Patient Dashboard</h1>
          <p className="text-muted-foreground">Manage your health and appointments</p>
        </div>
        <Link to="/patient/appointments/book" className="btn-primary">
          <Plus className="h-5 w-5" />
          Book Appointment
        </Link>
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
          isHighlighted
        />
        <StatCard
          title="Medical Records"
          value={8}
          icon={FileText}
          variant="primary"
        />
      </div>

      {/* Upcoming Appointments */}
      <div className="bg-card rounded-xl border border-border p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-semibold text-lg text-foreground">Upcoming Appointments</h2>
          <Link to="/patient/appointments" className="text-sm text-primary hover:text-primary/80 transition-colors">
            View all
          </Link>
        </div>
        {appointments.length === 0 ? (
          <div className="text-center py-8">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground mb-4">No upcoming appointments</p>
            <Link to="/patient/appointments/book" className="btn-primary">
              <Plus className="h-5 w-5" />
              Book Your First Appointment
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {appointments.slice(0, 2).map(appointment => (
              <AppointmentCard key={appointment.id} appointment={appointment} variant="full" />
            ))}
          </div>
        )}
      </div>

      {/* Health Tips */}
      <div className="bg-card rounded-xl border border-primary/30 p-6">
        <h2 className="font-display font-semibold text-lg text-foreground mb-4">Health Tip of the Day</h2>
        <p className="text-muted-foreground">
          Regular check-ups are essential for maintaining good health. Schedule your annual physical 
          examination to catch potential health issues early and keep track of your vital signs.
        </p>
      </div>
    </div>
  );
};

export default PatientDashboard;