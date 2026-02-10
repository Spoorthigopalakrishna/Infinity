import React from 'react';
import InteractiveCalendarDemo from '@/components/interactive/InteractiveCalendar';
import { RealTimeProvider } from '@/contexts/RealTimeContext';

export default function InteractiveCalendarDemoPage(){
  return (
    <RealTimeProvider>
      <div className="max-w-5xl mx-auto p-6">
        <InteractiveCalendarDemo />
      </div>
    </RealTimeProvider>
  );
}
