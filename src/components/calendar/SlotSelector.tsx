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
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
      {slots.map(s => {
        const isAvailable = s.status === 'available';
        const isBooked = s.status === 'booked';
        const isBlocked = s.status === 'blocked';
        
        let cls = 'bg-green-100 text-green-800 border-green-300';
        if (isBooked) cls = 'bg-red-100 text-red-800 border-red-300';
        if (isBlocked) cls = 'bg-gray-100 text-gray-700 border-gray-300';
        
        // For doctors, allow toggling both available and blocked states
        const isClickable = role === 'doctor' ? (isAvailable || isBlocked) : isAvailable;
        
        return (
          <button
            key={s.id}
            onClick={() => onClick(s)}
            className={`py-2 px-2 rounded-md text-sm border transition-all ${cls} ${
              isClickable ? 'cursor-pointer hover:opacity-80 hover:shadow-md' : 'cursor-not-allowed opacity-60'
            }`}
            disabled={!isClickable}
            title={
              role === 'doctor' 
                ? `Click to ${isBlocked ? 'unblock' : 'block'} this slot`
                : isBooked ? 'This slot is booked' : 'Click to book'
            }
          >
            <div className="font-medium">{timeLabel(s.start)}</div>
            <div className="text-xs">{timeLabel(s.end)}</div>
          </button>
        );
      })}
    </div>
  );
}
