import React, { createContext, useContext, useEffect, useRef } from 'react';

type EventPayload = { type: string; payload: unknown };

type RealTimeContextValue = {
  emit: (event: EventPayload) => void;
  on: (type: string, handler: (payload: unknown) => void) => () => void;
};

const RealTimeContext = createContext<RealTimeContextValue | null>(null);

export const RealTimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const listeners = useRef<Record<string, Set<(p: unknown) => void>>>({});

  useEffect(() => {
    const cb = (e: StorageEvent) => {
      if (!e.key) return;
      if (e.key !== 'rtc_event') return;
      try {
        const data: EventPayload = JSON.parse(e.newValue || 'null');
        if (!data) return;
        const set = listeners.current[data.type];
        if (set) set.forEach(fn => fn(data.payload));
      } catch (err) {
        // ignore
      }
    };
    window.addEventListener('storage', cb);
    return () => window.removeEventListener('storage', cb);
  }, []);

  const emit = (event: EventPayload) => {
    try {
      // Set to localStorage to trigger storage events across tabs
      localStorage.setItem('rtc_event', JSON.stringify(event));
      // Also call local listeners directly
      const set = listeners.current[event.type];
      if (set) set.forEach(fn => fn(event.payload));
    } catch (err) {
      // ignore
    }
  };

  const on = (type: string, handler: (p: unknown) => void) => {
    if (!listeners.current[type]) listeners.current[type] = new Set();
    listeners.current[type].add(handler);
    return () => listeners.current[type].delete(handler);
  };

  return <RealTimeContext.Provider value={{ emit, on }}>{children}</RealTimeContext.Provider>;
};

export const useRealTime = () => {
  const ctx = useContext(RealTimeContext);
  if (!ctx) throw new Error('useRealTime must be used within RealTimeProvider');
  return ctx;
};

export default RealTimeContext;
