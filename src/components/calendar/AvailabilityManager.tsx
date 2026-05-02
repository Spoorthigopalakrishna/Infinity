import React, { useState } from 'react';
import availabilityService from '@/services/availabilityService';
import { useRealTime } from '@/contexts/RealTimeContext';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/sonner';
import { Loader2 } from 'lucide-react';

export default function AvailabilityManager({ doctorId, onSaved }: { doctorId: string; onSaved?: () => void }) {
  const [date, setDate] = useState('');
  const [start, setStart] = useState('09:00');
  const [end, setEnd] = useState('09:30');
  const [isLoading, setIsLoading] = useState(false);
  const rt = useRealTime();

  const handleAdd = async () => {
    if (!date) {
      toast.error('Please select a date');
      return;
    }

    if (start >= end) {
      toast.error('End time must be after start time');
      return;
    }

    setIsLoading(true);
    try {
      const id = `${date}-${start}`;
      const payload = {
        id,
        doctorId,
        start: `${date}T${start}:00`,
        end: `${date}T${end}:00`,
        status: 'available' as const
      };
      console.log('[AvailabilityManager] Creating availability:', payload);
      await availabilityService.create(payload);
      console.log('[AvailabilityManager] Created! Emitting event...');
      rt.emit({ type: 'availability:updated', payload: { doctorId } });

      toast.success('Availability added successfully');
      setDate('');
      setStart('09:00');
      setEnd('09:30');

      if (onSaved) onSaved();
    } catch (error) {
      console.error('[AvailabilityManager] Failed to add availability:', error);
      toast.error('Failed to add availability');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2 text-left">
        <label className="text-sm font-medium text-white">Date</label>
        <input
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
          className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary h-[42px]"
          disabled={isLoading}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 text-left">
        <div className="space-y-2">
          <label className="text-sm font-medium text-white">Start Time</label>
          <input
            type="time"
            value={start}
            onChange={e => setStart(e.target.value)}
            className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary h-[42px]"
            disabled={isLoading}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-white">End Time</label>
          <input
            type="time"
            value={end}
            onChange={e => setEnd(e.target.value)}
            className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary h-[42px]"
            disabled={isLoading}
          />
        </div>
      </div>

      <Button
        onClick={handleAdd}
        disabled={isLoading}
        className="w-full h-[42px] mt-2 bg-[#00e5ff] text-black font-semibold hover:bg-[#00cce6]"
      >
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {isLoading ? 'Adding...' : 'Add Availability'}
      </Button>
    </div>
  );
}
