import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRealTime } from '@/contexts/RealTimeContext';
import { Button } from '@/components/ui/button';

// Frontend-only types
export type Availability = {
  id: string;
  doctorId: string;
  startUtc: string; // ISO
  endUtc: string; // ISO
};

export type Appointment = {
  id: string;
  doctorId: string;
  patientId: string;
  startUtc: string;
  endUtc: string;
  status: 'tentative' | 'confirmed' | 'cancelled';
};

const uid = (p = '') => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}${p}`;

function slotRangeForDay(date: Date, startHour = 8, endHour = 18, stepMinutes = 30) {
  const slots: { start: Date; end: Date }[] = [];
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  for (let h = startHour; h < endHour; h++) {
    for (let m = 0; m < 60; m += stepMinutes) {
      const s = new Date(day);
      s.setHours(h, m, 0, 0);
      const e = new Date(s);
      e.setMinutes(e.getMinutes() + stepMinutes);
      slots.push({ start: s, end: e });
    }
  }
  return slots;
}

function toIso(d: Date) { return new Date(d.getTime() - d.getTimezoneOffset()*60000).toISOString().replace('.000',''); }

export default function InteractiveCalendarDemo({ doctorId = 'doc-1' }: { doctorId?: string }){
  const { emit, on } = useRealTime();
  const today = useMemo(() => new Date(), []);
  const [date] = useState(new Date(today.getFullYear(), today.getMonth(), today.getDate()));

  // local state (will be broadcast to other tabs/components)
  const [availabilities, setAvailabilities] = useState<Availability[]>(() => []);
  const [appointments, setAppointments] = useState<Appointment[]>(() => []);

  // timezone selector (few choices for demo)
  const tzOptions = ['local', 'UTC', 'America/New_York', 'Europe/London', 'Asia/Kolkata'];
  const [timezone, setTimezone] = useState('local');

  // subscribe to realtime broadcasts
  useEffect(() => {
    const off1 = on('availability.updated', (data: Availability[]) => setAvailabilities(data));
    const off2 = on('appointment.updated', (data: Appointment[]) => setAppointments(data));
    return () => { off1(); off2(); };
  }, [on]);

  // emit snapshots when local changes
  const broadcastAvailability = (next: Availability[]) => {
    setAvailabilities(next);
    emit({ type: 'availability.updated', payload: next });
  };

  const broadcastAppointments = (next: Appointment[]) => {
    setAppointments(next);
    emit({ type: 'appointment.updated', payload: next });
  };

  // doctor interactions: click to toggle a slot as available/removed
  const slots = useMemo(() => slotRangeForDay(date), [date]);

  function isSlotAvailable(sStart: Date, sEnd: Date) {
    const sIso = toIso(sStart);
    const eIso = toIso(sEnd);
    return availabilities.some(a => a.startUtc === sIso && a.endUtc === eIso);
  }

  function doctorToggleSlot(sStart: Date, sEnd: Date){
    const sIso = toIso(sStart);
    const eIso = toIso(sEnd);
    const exists = availabilities.find(a => a.startUtc === sIso && a.endUtc === eIso);
    if (exists) {
      const next = availabilities.filter(a => a.id !== exists.id);
      broadcastAvailability(next);
    } else {
      const next = [...availabilities, { id: uid('a'), doctorId, startUtc: sIso, endUtc: eIso }];
      broadcastAvailability(next);
    }
  }

  // patient books slot (optimistic)
  function patientBookSlot(patientId: string, sStart: Date, sEnd: Date){
    const sIso = toIso(sStart);
    const eIso = toIso(sEnd);
    // check availability
    const avail = availabilities.find(a => a.startUtc === sIso && a.endUtc === eIso);
    if (!avail) return alert('Slot no longer available');

    // optimistic tentative
    const tentative: Appointment = { id: uid('appt'), doctorId, patientId, startUtc: sIso, endUtc: eIso, status: 'tentative' };
    const next = [...appointments, tentative];
    broadcastAppointments(next);

    // simulate server confirmation after a short delay with conflict check
    setTimeout(()=>{
      const conflict = appointments.some(a => a.status === 'confirmed' && !(a.endUtc <= sIso || a.startUtc >= eIso) && a.doctorId === doctorId);
      if (conflict) {
        // remove tentative and notify
        broadcastAppointments(next.filter(a => a.id !== tentative.id));
        alert('Conflict: slot was taken. Please select another slot.');
      } else {
        // confirm
        const confirmed = tentative;
        confirmed.status = 'confirmed';
        const replaced = (next.filter(a => a.id !== tentative.id)).concat(confirmed);
        broadcastAppointments(replaced);
      }
    }, 800);
  }

  // helper renderers
  const renderTimeLabel = (d: Date) => {
    if (timezone === 'UTC') return d.toUTCString().split(' ')[4];
    if (timezone === 'local') return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    try {
      return new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', timeZone: timezone }).format(d);
    } catch {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Interactive Calendar (Frontend-only demo)</h2>
        <div className="flex items-center gap-3">
          <label htmlFor="timezone-select" className="text-sm text-muted-foreground">Timezone</label>
          <select id="timezone-select" value={timezone} onChange={e=>setTimezone(e.target.value)} className="border rounded p-1">
            {tzOptions.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Doctor panel */}
        <div className="p-4 border rounded"> 
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium">Doctor Dashboard</h3>
            <div className="text-sm text-muted-foreground">Date: {date.toDateString()}</div>
          </div>
          <div className="grid grid-cols-1 gap-1">
            {slots.map((s, i) => {
              const available = isSlotAvailable(s.start, s.end);
              const booked = appointments.some(a => a.status === 'confirmed' && !(a.endUtc <= toIso(s.start) || a.startUtc >= toIso(s.end)));
              let bg = 'bg-white';
              if (booked) bg = 'bg-red-50';
              else if (available) bg = 'bg-green-50';
              return (
                <div key={i} className={`p-2 rounded flex justify-between items-center border ${bg}`}>
                  <div>
                    <div className="font-medium">{renderTimeLabel(s.start)} — {renderTimeLabel(s.end)}</div>
                    <div className="text-xs text-muted-foreground">{available ? 'Available' : 'Free'}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant={available ? 'outline' : 'default'} size="sm" onClick={()=>doctorToggleSlot(s.start, s.end)}>
                      {available ? 'Remove' : 'Make Available'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Patient panel */}
        <div className="p-4 border rounded">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium">Patient Booking UI</h3>
            <div className="text-sm text-muted-foreground">Doctor: {doctorId}</div>
          </div>
          <div className="space-y-2">
            {slots.filter(s => isSlotAvailable(s.start, s.end)).map((s, i) => {
              const occupied = appointments.some(a=>a.status === 'confirmed' && !(a.endUtc <= toIso(s.start) || a.startUtc >= toIso(s.end)));
              return (
                <div key={i} className="flex items-center justify-between border rounded p-2">
                  <div>
                    <div className="font-medium">{renderTimeLabel(s.start)} — {renderTimeLabel(s.end)}</div>
                    <div className="text-xs text-muted-foreground">Available</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" disabled={occupied} variant={occupied ? 'ghost' : 'default'} onClick={()=>patientBookSlot('patient-1', s.start, s.end)}>
                      {occupied ? 'Taken' : 'Book'}
                    </Button>
                  </div>
                </div>
              );
            })}
            {slots.filter(s => isSlotAvailable(s.start, s.end)).length === 0 && <div className="text-sm text-muted-foreground">No available slots for this day.</div>}
          </div>

          <div className="mt-4">
            <h4 className="font-medium">Appointments</h4>
            <ul className="mt-2 space-y-1">
              {appointments.map(a => (
                <li key={a.id} className="flex justify-between items-center border rounded p-2">
                  <div>
                    <div className="font-medium">{a.patientId} — {new Date(a.startUtc).toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">{a.status}</div>
                  </div>
                  <div className="text-sm text-muted-foreground">{a.status === 'tentative' ? '…' : '✓'}</div>
                </li>
              ))}
              {appointments.length === 0 && <li className="text-sm text-muted-foreground">No appointments yet</li>}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
