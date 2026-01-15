import React from 'react';
import { cn } from '@/lib/utils';
import type { Doctor } from '@/types';
import { Star, Clock, Award } from 'lucide-react';

interface DoctorCardProps {
  doctor: Doctor;
  isSelected?: boolean;
  onSelect: (doctorId: string) => void;
}

const DoctorCard: React.FC<DoctorCardProps> = ({
  doctor,
  isSelected = false,
  onSelect,
}) => {
  return (
    <button
      onClick={() => onSelect(doctor.id)}
      className={cn(
        'w-full p-5 rounded-xl border text-left transition-all duration-200',
        isSelected
          ? 'border-primary bg-primary/5 ring-2 ring-primary shadow-glow'
          : 'border-border bg-card hover:border-primary/50 hover:shadow-md'
      )}
    >
      <div className="flex items-start gap-4">
        <div className="h-16 w-16 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
          <span className="text-xl font-bold text-primary">
            {doctor.firstName[0]}{doctor.lastName[0]}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-foreground">
            Dr. {doctor.firstName} {doctor.lastName}
          </h4>
          <p className="text-sm text-muted-foreground mb-2">
            {doctor.specialization}
          </p>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="flex items-center gap-1 text-warning">
              <Star className="h-4 w-4 fill-current" />
              {doctor.rating.toFixed(1)}
            </span>
            <span className="flex items-center gap-1 text-muted-foreground">
              <Clock className="h-4 w-4" />
              {doctor.experience} years
            </span>
          </div>
        </div>
        {isSelected && (
          <div className="h-6 w-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
            <Award className="h-4 w-4 text-primary-foreground" />
          </div>
        )}
      </div>
      {doctor.bio && (
        <p className="mt-3 text-sm text-muted-foreground line-clamp-2">
          {doctor.bio}
        </p>
      )}
    </button>
  );
};

export default DoctorCard;
