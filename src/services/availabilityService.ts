import appointmentService from './appointmentService';

export type Availability = {
  id: string;
  doctorId: string;
  start: string; // ISO
  end: string; // ISO
  status: 'available' | 'blocked';
  recurring?: { frequency: 'daily' | 'weekly'; daysOfWeek?: number[] };
};

const LS_KEY = 'local_availabilities_v1';

const readLocal = (): Availability[] => {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const writeLocal = (arr: Availability[]) => {
  localStorage.setItem(LS_KEY, JSON.stringify(arr));
};

export const availabilityService = {
  async getMonthAvailability(doctorId: string, month: string) {
    try {
      const base = await appointmentService.getAvailability(doctorId, month);
      const local = readLocal().filter(a => a.doctorId === doctorId);
      const availabilities: Availability[] = [];
      
      if (Array.isArray(base)) {
        base.forEach(day => {
          if (day && day.slots && Array.isArray(day.slots)) {
            day.slots.forEach(slot => {
              const start = `${day.date}T${slot.startTime}:00`;
              const end = `${day.date}T${slot.endTime}:00`;
              availabilities.push({ 
                id: slot.id, 
                doctorId, 
                start, 
                end, 
                status: slot.isAvailable ? 'available' : 'blocked' 
              });
            });
          }
        });
      }
      
      const map = new Map(availabilities.map(a => [a.id, a]));
      local.forEach(l => map.set(l.id, l));
      const result = Array.from(map.values());
      console.log(`[AvailService] getMonthAvailability: doctorId=${doctorId} month=${month} total=${result.length} slots`);
      return result;
    } catch (error) {
      console.error('Error getting month availability:', error);
      // Fallback: return only local availabilities
      const local = readLocal().filter(a => a.doctorId === doctorId);
      console.log(`[AvailService] fallback: doctorId=${doctorId} local=${local.length} slots`);
      return local;
    }
  },

  async create(availability: Availability) {
    const all = readLocal();
    all.push(availability);
    writeLocal(all);
    localStorage.setItem('avail_sync', Date.now().toString());
    return availability;
  },

  async update(id: string, data: Partial<Availability>) {
    const all = readLocal();
    const idx = all.findIndex(a => a.id === id);
    if (idx !== -1) {
      all[idx] = { ...all[idx], ...data };
      writeLocal(all);
      localStorage.setItem('avail_sync', Date.now().toString());
      return all[idx];
    }
    throw new Error('Availability not found');
  },

  async remove(id: string) {
    const all = readLocal().filter(a => a.id !== id);
    writeLocal(all);
    localStorage.setItem('avail_sync', Date.now().toString());
  },
};

export default availabilityService;
