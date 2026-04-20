import React, { useEffect, useMemo, useState } from 'react';
import { Calendar as DayPicker } from '@/components/ui/calendar';
import SlotSelector from './SlotSelector';
import availabilityService from '@/services/availabilityService';
import appointmentService from '@/services/appointmentService';
import { useRealTime } from '@/contexts/RealTimeContext';
import { toast } from '@/components/ui/sonner';

function sliceSlots(avail: { id: string; start: string; end: string; status: "available" | "blocked" | "booked" }[]) {
  const map: Record<string, any[]> = {};
  avail.forEach(a => {
    const date = a.start.split('T')[0];
    if (!map[date]) map[date] = [];
    map[date].push(a);
  });
  return map;
}

export default function CalendarView({ 
  doctorId, 
  role = 'patient',
  onDateSelect,
}: { 
  doctorId: string; 
  role?: 'patient' | 'doctor';
  onDateSelect?: (date: Date) => void;
}) {
  const [selected, setSelected] = useState<Date>(new Date());
  const [slots, setSlots] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const rt = useRealTime();

  const monthKey = useMemo(() => `${selected.getFullYear()}-${String(selected.getMonth() + 1).padStart(2, '0')}`, [selected]);

  const load = async () => {
    try {
      setIsLoading(true);
      if (!doctorId) {
        console.log('[CalendarView.load] No doctorId');
        return;
      }
      
      console.log(`[CalendarView.load] doctorId=${doctorId} monthKey=${monthKey}`);
      const data = await availabilityService.getMonthAvailability(doctorId, monthKey);
      console.log(`[CalendarView.load] Got ${data.length} slots:`, data);
      
      const appts = await appointmentService.getAppointments({ doctorId });
      console.log(`[CalendarView.load] Got ${appts.length} appointments`);
      
      const merged = data.map(d => ({ ...d, status: d.status }));
      
      appts.forEach(a => {
        const id = `${a.date}-${a.startTime}`;
        const slot = merged.find((m: any) => m.id === id || m.id === a.id);
        if (slot) slot.status = 'blocked';
      });
      
      console.log(`[CalendarView.load] Final ${merged.length} slots`);
      setSlots(merged);
    } catch (error) {
      console.error('Error loading availability:', error);
      // Don't show error toast - availabilityService has fallback
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
    
    const unsub = rt.on('availability:updated', (payload) => {
      if (payload?.doctorId === doctorId || !payload?.doctorId) {
        load();
      }
    });
    
    const unsub2 = rt.on('appointment:booked', (payload) => {
      if (payload?.doctorId === doctorId || !payload?.doctorId) {
        load();
      }
    });
    
    return () => {
      unsub();
      unsub2();
    };
  }, [doctorId, monthKey]);

  const byDate = sliceSlots(slots);
  const todayKey = `${selected.getFullYear()}-${String(selected.getMonth() + 1).padStart(2, '0')}-${String(selected.getDate()).padStart(2, '0')}`;
  const daySlots = (byDate[todayKey] || []).map((s: any) => ({ id: s.id, start: s.start, end: s.end, status: s.status }));
  console.log(`[CalendarView] todayKey=${todayKey} daySlots=${daySlots.length}`);

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      setSelected(date);
      if (onDateSelect) onDateSelect(date);
    }
  };

  const handleSlotClick = async (s: any) => {
    if (role === 'doctor') {
      try {
        const newStatus = s.status === 'blocked' ? 'available' : 'blocked';
        await availabilityService.update(s.id, { status: newStatus });
        rt.emit({ type: 'availability:updated', payload: { doctorId } });
        await load();
        toast.success(`Slot ${newStatus === 'blocked' ? 'blocked' : 'unblocked'}`);
      } catch (error) {
        console.error('Error updating slot:', error);
        toast.error('Failed to update slot');
      }
      return;
    }

    const confirm = window.confirm(`Book appointment on ${new Date(s.start).toLocaleString()}?`);
    if (!confirm) return;
    
    setSlots(prev => prev.map(p => (p.id === s.id ? { ...p, status: 'booked' } : p)));
    try {
      const date = s.start.split('T')[0];
      // Extract time directly from ISO string format (HH:MM)
      const startTime = s.start.split('T')[1].substring(0, 5);
      const endTime = s.end.split('T')[1].substring(0, 5);
      await appointmentService.createAppointment({ doctorId, patientId: 'current', date, startTime, endTime });
      rt.emit({ type: 'appointment:booked', payload: { doctorId } });
      await load();
      toast.success('Appointment booked successfully');
    } catch (err) {
      console.error('Booking error:', err);
      toast.error('Failed to book appointment - may be double-booked');
      await load();
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
        <h4 className="text-sm font-semibold text-muted-foreground mb-2">SELECTED DATE</h4>
        <div className="text-2xl font-bold text-primary mb-1">
          {selected.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
        <div className="text-xs text-muted-foreground">
          {daySlots.length} slot{daySlots.length !== 1 ? 's' : ''}
        </div>
      </div>

      <div className="border rounded-lg p-3 bg-card">
        <DayPicker selected={selected} onSelect={handleDateSelect} />
      </div>

      <div className="p-3 bg-card border rounded-md">
        <h4 className="font-medium mb-3 text-sm">Available Slots</h4>
        {isLoading ? (
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-10 rounded bg-muted animate-pulse" />
            ))}
          </div>
        ) : daySlots.length === 0 ? (
          <div className="text-sm text-muted-foreground text-center py-4">No slots available</div>
        ) : (
          <SlotSelector
            slots={daySlots.map(s => ({ id: s.id, start: s.start, end: s.end, status: s.status }))}
            onClick={handleSlotClick}
            role={role}
          />
        )}
      </div>
    </div>
  );
}
