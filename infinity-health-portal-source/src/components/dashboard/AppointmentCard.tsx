import React from 'react';
import { cn } from '@/lib/utils';
import type { Appointment } from '@/types';
import { Calendar, Clock, User, Video, MapPin } from 'lucide-react';

interface AppointmentCardProps {
  appointment: Appointment;
  variant?: 'compact' | 'full';
  onCancel?: () => void;
  onReschedule?: () => void;
}

const AppointmentCard: React.FC<AppointmentCardProps> = ({
  appointment,
  variant = 'compact',
  onCancel,
  onReschedule,
}) => {
  const statusColors = {
    scheduled: 'bg-primary/10 text-primary border-primary/30',
    completed: 'bg-success/10 text-success border-success/30',
    cancelled: 'bg-destructive/10 text-destructive border-destructive/30',
    'no-show': 'bg-warning/10 text-warning border-warning/30',
  };

  const typeIcons = {
    consultation: Video,
    'follow-up': User,
    emergency: MapPin,
    routine: Calendar,
  };

  const TypeIcon = typeIcons[appointment.type] || Calendar;

  if (variant === 'compact') {
    return (
      <div className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border hover:border-primary/30 transition-all duration-200">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 border border-primary/30">
          <TypeIcon className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-foreground truncate">
            {appointment.doctor?.firstName} {appointment.doctor?.lastName}
          </p>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {new Date(appointment.date).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {appointment.startTime}
            </span>
          </div>
        </div>
        <span
          className={cn(
            'px-3 py-1 rounded-full text-xs font-medium capitalize border',
            statusColors[appointment.status]
          )}
        >
          {appointment.status}
        </span>
      </div>
    );
  }

  return (
    <div className="p-6 rounded-xl bg-card border border-border hover:border-primary/30 transition-all duration-200">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 border border-primary/30">
            <TypeIcon className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="font-semibold text-lg text-foreground">
              {appointment.doctor?.firstName} {appointment.doctor?.lastName}
            </p>
            <p className="text-sm text-muted-foreground capitalize">
              {appointment.type.replace('-', ' ')} Appointment
            </p>
          </div>
        </div>
        <span
          className={cn(
            'px-3 py-1 rounded-full text-xs font-medium capitalize border',
            statusColors[appointment.status]
          )}
        >
          {appointment.status}
        </span>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-center gap-3 text-sm">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="text-foreground">
            {new Date(appointment.date).toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <span className="text-foreground">
            {appointment.startTime} - {appointment.endTime}
          </span>
        </div>
      </div>

      {appointment.notes && (
        <p className="text-sm text-muted-foreground mb-4 p-3 rounded-lg bg-muted/50 border border-border">
          {appointment.notes}
        </p>
      )}

      {appointment.status === 'scheduled' && (onCancel || onReschedule) && (
        <div className="flex gap-3 pt-4 border-t border-border">
          {onReschedule && (
            <button onClick={onReschedule} className="btn-secondary flex-1 py-2">
              Reschedule
            </button>
          )}
          {onCancel && (
            <button
              onClick={onCancel}
              className="flex-1 py-2 px-4 rounded-lg border border-destructive/50 text-destructive hover:bg-destructive/10 transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default AppointmentCard;