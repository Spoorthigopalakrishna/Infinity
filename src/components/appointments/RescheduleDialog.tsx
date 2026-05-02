import React, { useState, useEffect } from 'react';
import { Calendar, Clock, AlertCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import type { Appointment } from '@/types';

interface RescheduleDialogProps {
  isOpen: boolean;
  appointment: Appointment | null;
  onClose: () => void;
  onReschedule: (appointmentId: string, newDate: string, newStartTime: string) => Promise<void>;
  isLoading?: boolean;
}

const RescheduleDialog: React.FC<RescheduleDialogProps> = ({
  isOpen,
  appointment,
  onClose,
  onReschedule,
  isLoading = false,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (appointment) {
      // Set default values to current appointment date and time
      setSelectedDate(appointment.date);
      setSelectedTime(appointment.startTime);
    }
  }, [appointment, isOpen]);

  const handleReschedule = async () => {
    if (!appointment || !selectedDate || !selectedTime) {
      toast.error('Please select both date and time');
      return;
    }

    // Validate that new date is in the future
    const newDateTime = new Date(`${selectedDate}T${selectedTime}`);
    const now = new Date();
    if (newDateTime <= now) {
      toast.error('Please select a future date and time');
      return;
    }

    // Validate that new date is different from current
    if (selectedDate === appointment.date && selectedTime === appointment.startTime) {
      toast.error('Please select a different date or time');
      return;
    }

    try {
      setIsSubmitting(true);
      await onReschedule(appointment.id, selectedDate, selectedTime);
      toast.success('Appointment rescheduled successfully!');
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to reschedule appointment');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!appointment) return null;

  // Generate available time slots (9 AM to 5 PM, 30-minute intervals)
  const timeSlots = [];
  for (let h = 9; h < 17; h++) {
    for (const m of [0, 30]) {
      const hour = String(h).padStart(2, '0');
      const minute = String(m).padStart(2, '0');
      timeSlots.push(`${hour}:${minute}`);
    }
  }

  // Get min date (today)
  const today = new Date().toISOString().split('T')[0];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reschedule Appointment</DialogTitle>
          <DialogDescription>
            Choose a new date and time for your appointment with{' '}
            <span className="font-semibold text-foreground">
              Dr. {appointment.doctor?.firstName} {appointment.doctor?.lastName}
            </span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Current Appointment Info */}
          <div className="p-4 rounded-lg bg-muted/50 border border-border">
            <p className="text-xs font-medium text-muted-foreground mb-3">Current Appointment</p>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-foreground">
                <Calendar className="h-4 w-4 text-primary" />
                <span>{new Date(appointment.date).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2 text-foreground">
                <Clock className="h-4 w-4 text-primary" />
                <span>{appointment.startTime}</span>
              </div>
            </div>
          </div>

          {/* New Date Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">New Date</label>
            <input
              type="date"
              min={today}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          {/* New Time Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">New Time</label>
            <select
              value={selectedTime}
              onChange={(e) => setSelectedTime(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="">Select a time</option>
              {timeSlots.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          {/* Info Alert */}
          <div className="flex gap-2 p-3 rounded-lg bg-primary/5 border border-primary/20">
            <AlertCircle className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
            <p className="text-xs text-primary">
              The appointment will be rescheduled to the new date and time. A confirmation will be sent to your email.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting || isLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleReschedule}
            disabled={isSubmitting || isLoading || !selectedDate || !selectedTime}
            className="bg-primary hover:bg-primary/90"
          >
            {isSubmitting ? 'Rescheduling...' : 'Reschedule'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default RescheduleDialog;
