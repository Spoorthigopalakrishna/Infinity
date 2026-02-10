import React, { useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Calendar, Clock, FileText, User, Plus } from 'lucide-react';

export type Category = {
  id: string;
  label: string;
  icon?: React.ElementType;
};

interface CategoryTabsProps {
  value: string;
  onChange: (value: string) => void;
  categories?: Category[];
}

const defaultCategories: Category[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Calendar },
  { id: 'appointments', label: 'Appointments', icon: Clock },
  { id: 'book', label: 'Book Appointments', icon: Plus },
  { id: 'records', label: 'Records', icon: FileText },
  { id: 'medical-records', label: 'Medical Records', icon: FileText },
  { id: 'profile', label: 'Profile', icon: User },
];

const CategoryTabs: React.FC<CategoryTabsProps> = ({ value, onChange, categories = defaultCategories }) => {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const index = categories.findIndex(c => c.id === value);
    if (refs.current[index]) {
      refs.current[index]?.focus();
    }
  }, [value, categories]);

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'ArrowRight') {
      const next = (index + 1) % categories.length;
      onChange(categories[next].id);
    } else if (e.key === 'ArrowLeft') {
      const prev = (index - 1 + categories.length) % categories.length;
      onChange(categories[prev].id);
    }
  };

  return (
    <nav className="overflow-x-auto">
      <div
        role="tablist"
        aria-label="Patient categories"
        className="flex items-center gap-2 pb-2">
        {categories.map((cat, i) => {
          const Icon = cat.icon;
          const active = cat.id === value;
          return (
            <button
              key={cat.id}
              role="tab"
              aria-selected={active}
              aria-controls={`panel-${cat.id}`}
              tabIndex={active ? 0 : -1}
              ref={el => (refs.current[i] = el)}
              onKeyDown={(e) => handleKeyDown(e, i)}
              onClick={() => onChange(cat.id)}
              className={cn(
                'flex items-center gap-2 whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                active
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              )}
            >
              {Icon && <Icon className="h-4 w-4" />}
              <span className="hidden sm:inline">{cat.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default CategoryTabs;
