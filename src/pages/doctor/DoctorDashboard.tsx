import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Users, TrendingUp, Stethoscope, FileText, AlertTriangle } from 'lucide-react';
import StatCard from '@/components/dashboard/StatCard';
import AppointmentCard from '@/components/dashboard/AppointmentCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import userService from '@/services/userService';
import appointmentService from '@/services/appointmentService';
import type { DashboardStats, Appointment } from '@/types';
import ReminderViews from '@/components/dashboard/ReminderViews';
import CalendarView from '@/components/calendar/CalendarView';
import AvailabilityManager from '@/components/calendar/AvailabilityManager';
import { RealTimeProvider } from '@/contexts/RealTimeContext';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { toast } from 'sonner';

const DoctorDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Mock data for charts
  const dailyAppointmentsData = [
    { day: 'Mon', appointments: 8 },
    { day: 'Tue', appointments: 12 },
    { day: 'Wed', appointments: 6 },
    { day: 'Thu', appointments: 10 },
    { day: 'Fri', appointments: 14 },
    { day: 'Sat', appointments: 4 },
    { day: 'Sun', appointments: 2 },
  ];

  const patientHealthTrendsData = [
    { month: 'Jan', severity: 3.2 },
    { month: 'Feb', severity: 2.8 },
    { month: 'Mar', severity: 3.5 },
    { month: 'Apr', severity: 2.9 },
    { month: 'May', severity: 3.1 },
    { month: 'Jun', severity: 2.7 },
  ];

  const emergencyCases = 5; // Mock emergency cases count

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
        toast.error('Failed to load dashboard data.');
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
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">Doctor Dashboard - Welcome, Dr. Smith</h1>
            <p className="text-muted-foreground">Manage your schedule and patients</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
            <button aria-label="View urgent alerts" className="p-2 rounded-lg hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <AlertTriangle className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            </button>
          </div>
        </div>


        {/* Row 1 (Overview Section) */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Patient Overview Card */}
          <StatCard
            title="Patient Overview"
            value={150}
            icon={Users}
            variant="primary"
          />

          {/* Daily Appointments Line Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Daily Appointments</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={{ appointments: { label: "Appointments", color: "hsl(var(--primary))" } }}>
                <LineChart data={dailyAppointmentsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="appointments" stroke="var(--color-appointments)" strokeWidth={2} />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Emergency Cases Alert Card */}
          <StatCard
            title="Emergency Cases"
            value={emergencyCases}
            icon={AlertTriangle}
            variant="warning"
          />
        </div>

        {/* Reminder Views */}
        <div className="grid gap-6">
          <ReminderViews />
        </div>

        {/* Dashboard Content Bottom Area - Workflow & Quick Actions */}
        <div className="w-full space-y-6">
          {/* Availability & Calendar Full-Width Container */}
          <Card className="w-full shadow-sm">
            <CardHeader>
              <CardTitle className="text-xl font-display font-semibold">Availability, Calendar & Available Time Slots</CardTitle>
            </CardHeader>
            <CardContent>
              <CalendarView
                doctorId={doctorId}
                role="doctor"
                leftContent={
                  <div className="space-y-6 w-full">
                    <AvailabilityManager doctorId={doctorId} />
                  </div>
                }
              />
            </CardContent>
          </Card>

          {/* Quick Actions (Directly below Calendar workflow) */}
          <div className="bg-card rounded-xl border border-border p-6 shadow-sm w-full">
            <h2 className="font-display font-semibold text-lg text-foreground mb-6">Quick Actions</h2>
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
              <button
                onClick={() => navigate('/doctor/schedule')}
                className="flex items-center gap-3 p-4 rounded-lg bg-primary/5 border border-primary/20 hover:bg-primary/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Calendar className="h-5 w-5 text-primary" aria-hidden="true" />
                <span className="font-medium text-foreground truncate" title="Add Availability">Add Availability</span>
              </button>
              <button
                onClick={() => navigate('/doctor/schedule')}
                className="flex items-center gap-3 p-4 rounded-lg bg-warning/5 border border-warning/20 hover:bg-warning/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Clock className="h-5 w-5 text-warning" aria-hidden="true" />
                <span className="font-medium text-foreground truncate" title="Block Time">Block Time</span>
              </button>
              <button
                onClick={() => navigate('/doctor/appointments')}
                className="flex items-center gap-3 p-4 rounded-lg bg-success/5 border border-success/20 hover:bg-success/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Users className="h-5 w-5 text-success" aria-hidden="true" />
                <span className="font-medium text-foreground truncate" title="Schedule Meeting">Schedule Meeting</span>
              </button>
              <button
                onClick={() => navigate('/doctor/patients')}
                className="flex items-center gap-3 p-4 rounded-lg bg-info/5 border border-info/20 hover:bg-info/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Stethoscope className="h-5 w-5 text-info" aria-hidden="true" />
                <span className="font-medium text-foreground truncate" title="My Patients">My Patients</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </RealTimeProvider>
  );
};

export default DoctorDashboard;
