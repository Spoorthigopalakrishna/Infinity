import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Calendar, Filter } from 'lucide-react';
import AppointmentCard from '@/components/dashboard/AppointmentCard';
import RescheduleDialog from '@/components/appointments/RescheduleDialog';
import CancelDialog from '@/components/appointments/CancelDialog';
import { useAuth } from '@/contexts/AuthContext';
import { useAppointment } from '@/contexts/AppointmentContext';
import type { Appointment } from '@/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const PatientAppointmentsPage: React.FC = () => {
  const { user } = useAuth();
  const { getAppointmentsByPatientId, cancelAppointment, rescheduleAppointment } = useAppointment();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'scheduled' | 'completed' | 'cancelled'>('all');
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        if (user?.id) {
          // In a real app, this might be async. 
          // Since our context is synchronous for getAppointmentsByPatientId (in-memory), 
          // we can just set it. But simulating async feel is fine.
          const data = getAppointmentsByPatientId(user.id);
          setAppointments(data);
        }
      } catch (error) {
        console.error('Failed to fetch appointments:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAppointments();
  }, [user?.id, getAppointmentsByPatientId]);

  const handleCancel = async (id: string) => {
    try {
      setIsSubmitting(true);
      await cancelAppointment(id);
      // Refresh list
      if (user?.id) {
        setAppointments(getAppointmentsByPatientId(user.id));
      }
      toast.success('Appointment cancelled successfully');
    } catch {
      toast.error('Failed to cancel appointment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReschedule = async (id: string, newDate: string, newStartTime: string) => {
    try {
      setIsSubmitting(true);
      await rescheduleAppointment(id, newDate, newStartTime);
      // Refresh list
      if (user?.id) {
        setAppointments(getAppointmentsByPatientId(user.id));
      }
    } catch {
      throw new Error('Failed to reschedule appointment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openRescheduleDialog = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setRescheduleOpen(true);
  };

  const openCancelDialog = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setCancelOpen(true);
  };

  const filteredAppointments = appointments.filter(apt =>
    filter === 'all' ? true : apt.status === filter
  );

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
          <div className="h-8 w-48 bg-muted rounded animate-pulse" />
          <div className="h-10 w-40 bg-muted rounded animate-pulse" />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-48 rounded-xl bg-card border border-border animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">My Appointments</h1>
          <p className="text-muted-foreground">View and manage your appointments</p>
        </div>
        <Button asChild variant="primary">
          <Link to="/patient/appointments/book" className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Book Appointment
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <Filter className="h-4 w-4 text-muted-foreground flex-shrink-0" />
        {(['all', 'scheduled', 'completed', 'cancelled'] as const).map(status => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors whitespace-nowrap',
              filter === status
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            )}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Appointments List */}
      {filteredAppointments.length === 0 ? (
        <div className="text-center py-12">
          <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No appointments found</h3>
          <p className="text-muted-foreground mb-6">
            {filter === 'all'
              ? "You haven't booked any appointments yet"
              : `No ${filter} appointments`}
          </p>
          <Button asChild variant="primary">
            <Link to="/patient/appointments/book" className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Book Your First Appointment
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredAppointments.map(appointment => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              variant="full"
              onCancel={appointment.status === 'scheduled' ? () => openCancelDialog(appointment) : undefined}
              onReschedule={appointment.status === 'scheduled' ? () => openRescheduleDialog(appointment) : undefined}
            />
          ))}
        </div>
      )}

      {/* Reschedule Dialog */}
      <RescheduleDialog
        isOpen={rescheduleOpen}
        appointment={selectedAppointment}
        onClose={() => {
          setRescheduleOpen(false);
          setSelectedAppointment(null);
        }}
        onReschedule={handleReschedule}
        isLoading={isSubmitting}
      />

      {/* Cancel Dialog */}
      <CancelDialog
        isOpen={cancelOpen}
        appointment={selectedAppointment}
        onClose={() => {
          setCancelOpen(false);
          setSelectedAppointment(null);
        }}
        onCancel={handleCancel}
        isLoading={isSubmitting}
      />
    </div>
  );
};

export default PatientAppointmentsPage;
