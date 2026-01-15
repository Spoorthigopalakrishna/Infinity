import React, { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { DayAvailability } from '@/types';

interface AppointmentCalendarProps {
  availability: DayAvailability[];
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
  onMonthChange: (month: string) => void;
}

const AppointmentCalendar: React.FC<AppointmentCalendarProps> = ({
  availability,
  selectedDate,
  onSelectDate,
  onMonthChange,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    const days: (Date | null)[] = [];
    
    // Add empty slots for days before the first of the month
    for (let i = 0; i < firstDay.getDay(); i++) {
      days.push(null);
    }
    
    // Add all days of the month
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }
    
    return days;
  }, [currentDate]);

  const getDateString = (date: Date): string => {
    return date.toISOString().split('T')[0];
  };

  const getDayStatus = (date: Date): 'available' | 'booked' | 'past' | 'weekend' => {
    const dateString = getDateString(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (date < today) return 'past';
    if (date.getDay() === 0 || date.getDay() === 6) return 'weekend';

    const dayAvailability = availability.find(d => d.date === dateString);
    if (dayAvailability) {
      const hasAvailableSlots = dayAvailability.slots.some(s => s.isAvailable);
      return hasAvailableSlots ? 'available' : 'booked';
    }
    
    return 'available';
  };

  const handlePrevMonth = () => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
    setCurrentDate(newDate);
    onMonthChange(`${newDate.getFullYear()}-${String(newDate.getMonth() + 1).padStart(2, '0')}`);
  };

  const handleNextMonth = () => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
    setCurrentDate(newDate);
    onMonthChange(`${newDate.getFullYear()}-${String(newDate.getMonth() + 1).padStart(2, '0')}`);
  };

  const handleDayClick = (date: Date) => {
    const status = getDayStatus(date);
    if (status === 'available') {
      onSelectDate(getDateString(date));
    }
  };

  return (
    <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display font-semibold text-lg text-foreground">
          {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevMonth}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
          >
            <ChevronLeft className="h-5 w-5 text-foreground" />
          </button>
          <button
            onClick={handleNextMonth}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
          >
            <ChevronRight className="h-5 w-5 text-foreground" />
          </button>
        </div>
      </div>

      {/* Day names */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {daysOfWeek.map(day => (
          <div
            key={day}
            className="text-center text-sm font-medium text-muted-foreground py-2"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((date, index) => {
          if (!date) {
            return <div key={`empty-${index}`} className="h-10" />;
          }

          const status = getDayStatus(date);
          const dateString = getDateString(date);
          const isSelected = selectedDate === dateString;
          const isToday = getDateString(new Date()) === dateString;

          return (
            <button
              key={dateString}
              onClick={() => handleDayClick(date)}
              disabled={status === 'past' || status === 'weekend' || status === 'booked'}
              className={cn(
                'calendar-day relative',
                status === 'available' && 'calendar-day-available',
                status === 'booked' && 'calendar-day-booked',
                status === 'past' && 'text-muted-foreground/50 cursor-not-allowed',
                status === 'weekend' && 'text-muted-foreground/30 cursor-not-allowed',
                isSelected && 'calendar-day-selected',
                isToday && !isSelected && 'ring-2 ring-primary ring-offset-2'
              )}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-6 pt-4 border-t border-border">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-success/20 border border-success/30" />
          <span className="text-sm text-muted-foreground">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-destructive/20 border border-destructive/30" />
          <span className="text-sm text-muted-foreground">Booked</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-primary" />
          <span className="text-sm text-muted-foreground">Selected</span>
        </div>
      </div>
    </div>
  );
};

export default AppointmentCalendar;
