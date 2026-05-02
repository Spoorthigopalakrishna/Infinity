import React from 'react';

type Slot = {
  id: string;
  start: string; // ISO
  end: string; // ISO
  status: 'available' | 'booked' | 'blocked';
};

export const timeLabel = (iso: string) => {
  try {
    // Handle both formats: "2026-02-07T10:00:00" and "2026-02-07T10:00:00Z"
    const d = new Date(iso);
    // Extract HH:MM from either format
    const parts = iso.split('T')[1];
    if (parts) {
      const time = parts.substring(0, 5); // Gets "HH:MM"
      return time;
    }
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return iso;
  }
};

export default function SlotSelector({
  slots,
  onClick,
  role = 'patient'
}: {
  slots: Slot[];
  onClick: (s: Slot) => void;
  role?: 'patient' | 'doctor';
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {slots.map(s => {
        const isAvailable = s.status === 'available';
        const isBooked = s.status === 'booked';
        const isBlocked = s.status === 'blocked';

        let cls = 'bg-[#dcfce7] text-[#166534] border-[#bbf7d0]';
        if (isBooked) cls = 'bg-red-100 text-red-800 border-red-300';
        if (isBlocked) cls = 'bg-[#1f2937] text-slate-400 border-slate-700 opacity-60';

        const isClickable = role === 'doctor' ? (isAvailable || isBlocked) : isAvailable;

        return (
          <button
            key={s.id}
            onClick={() => onClick(s)}
            className={`py-1.5 px-2.5 rounded-lg text-[13px] border transition-all ${cls} flex items-center justify-center min-w-[110px] ${isClickable ? 'cursor-pointer hover:opacity-80 hover:-translate-y-0.5' : 'cursor-not-allowed'
              }`}
            disabled={!isClickable}
            title={
              role === 'doctor'
                ? `Click to ${isBlocked ? 'unblock' : 'block'} this slot`
                : isBooked ? 'This slot is booked' : 'Click to book'
            }
          >
            <div className="font-medium leading-tight flex items-center whitespace-nowrap">
              <span>{timeLabel(s.start)}</span>
              <span className="opacity-50 mx-1">-</span>
              <span>{timeLabel(s.end)}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
