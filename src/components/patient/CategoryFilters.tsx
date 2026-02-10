import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  activeCategory: string;
}

const pillClass = (active: boolean) =>
  cn(
    'px-3 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap',
    active ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-muted text-muted-foreground hover:bg-muted/80'
  );

const CategoryFilters: React.FC<Props> = ({ activeCategory }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [q, setQ] = useState(() => searchParams.get('q') || '');
  const [type, setType] = useState(() => searchParams.get('type') || 'all');
  const [status, setStatus] = useState(() => searchParams.get('status') || 'all');
  const [range, setRange] = useState(() => searchParams.get('range') || '30');

  useEffect(() => {
    setQ(searchParams.get('q') || '');
    setType(searchParams.get('type') || 'all');
    setStatus(searchParams.get('status') || 'all');
    setRange(searchParams.get('range') || '30');
  }, [searchParams]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value === '' || value === 'all') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const quickDashboardOptions = useMemo(() => [
    { id: 'all', label: 'All' },
    { id: 'upcoming', label: 'Upcoming' },
    { id: 'completed', label: 'Completed' },
  ], []);

  // UI per category
  if (activeCategory === 'appointments') {
    return (
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          {(['all', 'scheduled', 'completed', 'cancelled'] as const).map(s => (
            <button
              key={s}
              aria-pressed={status === s}
              onClick={() => updateParam('status', s)}
              className={pillClass(status === s)}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="ml-auto min-w-[200px]">
          <label className="sr-only">Search appointments</label>
          <div className="relative">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                updateParam('q', e.target.value);
              }}
              placeholder="Search by doctor or notes..."
              className="input-medical pl-9"
            />
          </div>
        </div>
      </div>
    );
  }

  if (activeCategory === 'records' || activeCategory === 'medical-records') {
    return (
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <select
            value={type}
            onChange={(e) => updateParam('type', e.target.value)}
            className="rounded-lg border px-3 py-2 bg-background text-sm"
            aria-label="Filter by record type"
          >
            <option value="all">All types</option>
            <option value="lab">Lab Results</option>
            <option value="imaging">Imaging</option>
            <option value="consultation">Consultation</option>
          </select>
        </div>

        <div className="ml-auto min-w-[200px]">
          <label className="sr-only">Search records</label>
          <div className="relative">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                updateParam('q', e.target.value);
              }}
              placeholder="Search records or doctor..."
              className="input-medical pl-9"
            />
          </div>
        </div>
      </div>
    );
  }

  if (activeCategory === 'dashboard') {
    return (
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          {quickDashboardOptions.map(opt => (
            <button
              key={opt.id}
              aria-pressed={range === opt.id}
              onClick={() => updateParam('range', opt.id)}
              className={pillClass(range === opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="ml-auto min-w-[200px]">
          <label className="sr-only">Search dashboard</label>
          <div className="relative">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                updateParam('q', e.target.value);
              }}
              placeholder="Search dashboard..."
              className="input-medical pl-9"
            />
          </div>
        </div>
      </div>
    );
  }

  if (activeCategory === 'profile' || activeCategory === 'book') {
    return null; // no filters for profile or booking
  }

  return null;
};

export default CategoryFilters;
