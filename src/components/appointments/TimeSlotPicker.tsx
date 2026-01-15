import React from 'react';
import { cn } from '@/lib/utils';
import type { TimeSlot } from '@/types';
import { Clock } from 'lucide-react';

interface TimeSlotPickerProps {
  slots: TimeSlot[];
  selectedSlot: string | null;
  onSelectSlot: (slotId: string) => void;
  isLoading?: boolean;
}

const TimeSlotPicker: React.FC<TimeSlotPickerProps> = ({
  slots,
  selectedSlot,
  onSelectSlot,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
        <h3 className="font-display font-semibold text-lg text-foreground mb-4">
          Available Time Slots
        </h3>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="h-10 rounded-lg bg-muted animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  const availableSlots = slots.filter(slot => slot.isAvailable);
  const unavailableSlots = slots.filter(slot => !slot.isAvailable);

  if (slots.length === 0) {
    return (
      <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
        <h3 className="font-display font-semibold text-lg text-foreground mb-4">
          Available Time Slots
        </h3>
        <div className="text-center py-8">
          <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">
            Select a date to view available time slots
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
      <h3 className="font-display font-semibold text-lg text-foreground mb-4">
        Available Time Slots
      </h3>

      {availableSlots.length === 0 ? (
        <div className="text-center py-8">
          <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">
            No available slots for this date
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-4">
            {availableSlots.map(slot => (
              <button
                key={slot.id}
                onClick={() => onSelectSlot(slot.id)}
                className={cn(
                  'time-slot time-slot-available',
                  selectedSlot === slot.id && 'time-slot-selected'
                )}
              >
                {slot.startTime}
              </button>
            ))}
          </div>

          {unavailableSlots.length > 0 && (
            <div className="pt-4 border-t border-border">
              <p className="text-sm text-muted-foreground mb-3">Unavailable</p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {unavailableSlots.map(slot => (
                  <div
                    key={slot.id}
                    className="time-slot opacity-50 cursor-not-allowed bg-muted/50 line-through"
                  >
                    {slot.startTime}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default TimeSlotPicker;
