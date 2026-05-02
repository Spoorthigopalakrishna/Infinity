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
  leftContent,
  selected: externalSelected,
  className = "",
}: {
  doctorId: string;
  role?: 'patient' | 'doctor';
  onDateSelect?: (date: Date) => void;
  leftContent?: React.ReactNode;
  selected?: Date;
  className?: string;
}) {
  const [internalSelected, setInternalSelected] = useState<Date>(new Date());
  const selected = externalSelected || internalSelected;
  const setSelected = (date: Date) => {
    setInternalSelected(date);
    if (onDateSelect) onDateSelect(date);
  };

  const [slots, setSlots] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const rt = useRealTime();

  const monthKey = useMemo(() => `${selected.getFullYear()}-${String(selected.getMonth() + 1).padStart(2, '0')}`, [selected]);

  const load = async () => {
    try {
      setIsLoading(true);
      if (!doctorId) return;

      const data = await availabilityService.getMonthAvailability(doctorId, monthKey);
      const appts = await appointmentService.getAppointments({ doctorId });
      const merged = data.map(d => ({ ...d, status: d.status }));

      appts.forEach(a => {
        const id = `${a.date}-${a.startTime}`;
        const slot = merged.find((m: any) => m.id === id || m.id === a.id);
        if (slot) slot.status = 'blocked';
      });

      setSlots(merged);
    } catch (error) {
      console.error('Error loading availability:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();

    const unsub = rt.on('availability:updated', (payload) => {
      const p = payload as { doctorId?: string } | undefined;
      if (p?.doctorId === doctorId || !p?.doctorId) load();
    });

    const unsub2 = rt.on('appointment:booked', (payload) => {
      const p = payload as { doctorId?: string } | undefined;
      if (p?.doctorId === doctorId || !p?.doctorId) load();
    });

    return () => {
      unsub();
      unsub2();
    };
  }, [doctorId, monthKey]);

  const byDate = sliceSlots(slots);
  const todayKey = `${selected.getFullYear()}-${String(selected.getMonth() + 1).padStart(2, '0')}-${String(selected.getDate()).padStart(2, '0')}`;
  const daySlots = (byDate[todayKey] || []).map((s: any) => ({ id: s.id, start: s.start, end: s.end, status: s.status }));

  const handleDateSelect = (date: Date | undefined) => {
    if (date) setSelected(date);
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
      const startTime = s.start.split('T')[1].substring(0, 5);
      const endTime = s.end.split('T')[1].substring(0, 5);
      await appointmentService.createAppointment({ doctorId, patientId: 'current', date, startTime, endTime });
      rt.emit({ type: 'appointment:booked', payload: { doctorId } });
      await load();
      toast.success('Appointment booked successfully');
    } catch (err) {
      console.error('Booking error:', err);
      toast.error('Failed to book appointment');
      await load();
    }
  };

  return (
    <div className={`w-full grid ${leftContent ? 'grid-cols-1 lg:grid-cols-3 gap-8 items-start' : 'grid-cols-1 gap-8 items-start'} ${className}`}>
      {leftContent && (
        <div className="w-full">
          {leftContent}
        </div>
      )}
      <div className="w-full flex flex-col items-center">
        <DayPicker
          selected={selected}
          onSelect={handleDateSelect}
          showOutsideDays={true}
          classNames={{
            caption_label: "text-[16px] font-bold text-white",
            nav_button: "h-8 w-8 bg-transparent hover:bg-[#1f2937] rounded-full text-white transition-colors flex items-center justify-center opacity-70 hover:opacity-100",
            nav_button_previous: "absolute left-1",
            nav_button_next: "absolute right-1",
            head_row: "flex w-full mt-2 justify-between",
            head_cell: "text-cyan-400 font-medium text-[13px] w-10 flex items-center justify-center",
            row: "flex w-full mt-2 justify-between",
            cell: "p-0 relative flex items-center justify-center focus-within:relative focus-within:z-20",
            day: "h-10 w-10 p-0 font-medium flex items-center justify-center hover:bg-[#1f2937] active:bg-[#374151] rounded-full transition-all text-white outline-none",
            day_today: "bg-[#1f2937]",
            day_selected: "!bg-[#00e5ff] !text-black hover:!bg-[#00e5ff] font-bold shadow-[0_0_15px_rgba(0,229,255,0.4)]",
            day_outside: "text-slate-600 opacity-40 hover:!bg-transparent",
            table: "w-full border-collapse space-y-1",
            nav: "flex items-center",
            caption: "flex justify-center pt-2 pb-4 relative items-center w-full",
          }}
        />
      </div>

      <div className="w-full">
        <h4 className="font-bold mb-4 text-foreground">Available Time Slots</h4>
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-[44px] rounded-lg bg-[#1f2937] animate-pulse" />
            ))}
          </div>
        ) : daySlots.length === 0 ? (
          <div className="text-sm text-slate-400 text-center py-6 bg-[#1f2937]/30 rounded-xl border border-dashed border-slate-700">No slots available for this date</div>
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
