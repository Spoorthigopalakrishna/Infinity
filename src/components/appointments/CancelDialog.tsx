import React, { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import type { Appointment } from '@/types';

interface CancelDialogProps {
  isOpen: boolean;
  appointment: Appointment | null;
  onClose: () => void;
  onCancel: (appointmentId: string) => Promise<void>;
  isLoading?: boolean;
}

const CancelDialog: React.FC<CancelDialogProps> = ({
  isOpen,
  appointment,
  onClose,
  onCancel,
  isLoading = false,
}) => {
  const [isCancelling, setIsCancelling] = useState(false);

  const handleConfirmCancel = async () => {
    if (!appointment) return;

    try {
      setIsCancelling(true);
      await onCancel(appointment.id);
      toast.success('Appointment cancelled successfully');
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to cancel appointment');
    } finally {
      setIsCancelling(false);
    }
  };

  if (!appointment) return null;

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
            <div>
              <AlertDialogTitle>Cancel Appointment?</AlertDialogTitle>
              <AlertDialogDescription className="mt-2">
                Are you sure you want to cancel your appointment with{' '}
                <span className="font-semibold text-foreground">
                  Dr. {appointment.doctor?.firstName} {appointment.doctor?.lastName}
                </span>
                {' '}on{' '}
                <span className="font-semibold text-foreground">
                  {new Date(appointment.date).toLocaleDateString()} at {appointment.startTime}
                </span>
                ?
              </AlertDialogDescription>
            </div>
          </div>
        </AlertDialogHeader>

        <div className="my-4 p-3 rounded-lg bg-destructive/5 border border-destructive/20">
          <p className="text-xs text-destructive">
            This action cannot be undone. You can reschedule your appointment later if needed.
          </p>
        </div>

        <AlertDialogCancel disabled={isCancelling || isLoading}>
          Keep Appointment
        </AlertDialogCancel>
        <AlertDialogAction
          onClick={handleConfirmCancel}
          disabled={isCancelling || isLoading}
          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
        >
          {isCancelling ? 'Cancelling...' : 'Yes, Cancel Appointment'}
        </AlertDialogAction>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default CancelDialog;
