import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { cn } from '@/lib/utils';
import { User, Phone, Calendar, Droplets, AlertTriangle, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';

const patientSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.enum(['male', 'female', 'other'], {
    required_error: 'Please select a gender',
  }),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  bloodType: z.string().optional(),
  allergies: z.string().optional(),
  emergencyContactName: z.string().min(2, 'Emergency contact name is required'),
  emergencyContactPhone: z.string().min(10, 'Phone number must be at least 10 digits'),
  emergencyContactRelationship: z.string().min(2, 'Relationship is required'),
});

type PatientFormData = z.infer<typeof patientSchema>;

interface PatientDetailsFormProps {
  defaultValues?: Partial<PatientFormData>;
  onSubmit: (data: PatientFormData) => void;
  isLoading?: boolean;
}

const PatientDetailsForm: React.FC<PatientDetailsFormProps> = ({
  defaultValues,
  onSubmit,
  isLoading = false,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PatientFormData>({
    resolver: zodResolver(patientSchema),
    defaultValues,
  });

  // Reset form when defaultValues change (after data is fetched)
  useEffect(() => {
    if (defaultValues) {
      reset(defaultValues);
    }
  }, [defaultValues, reset]);

  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* Personal Information */}
      <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-primary/10">
            <User className="h-5 w-5 text-primary" />
          </div>
          <h3 className="font-display font-semibold text-lg text-foreground">
            Personal Information
          </h3>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              First Name
            </label>
            <input
              {...register('firstName')}
              className={cn('input-medical', errors.firstName && 'border-destructive')}
              placeholder="Enter first name"
            />
            {errors.firstName && (
              <p className="mt-1 text-sm text-destructive">{errors.firstName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Last Name
            </label>
            <input
              {...register('lastName')}
              className={cn('input-medical', errors.lastName && 'border-destructive')}
              placeholder="Enter last name"
            />
            {errors.lastName && (
              <p className="mt-1 text-sm text-destructive">{errors.lastName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              <span className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                Date of Birth
              </span>
            </label>
            <input
              type="date"
              {...register('dateOfBirth')}
              className={cn('input-medical', errors.dateOfBirth && 'border-destructive')}
            />
            {errors.dateOfBirth && (
              <p className="mt-1 text-sm text-destructive">{errors.dateOfBirth.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Gender
            </label>
            <select
              {...register('gender')}
              className={cn('input-medical', errors.gender && 'border-destructive')}
            >
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
            {errors.gender && (
              <p className="mt-1 text-sm text-destructive">{errors.gender.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              <span className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                Phone Number
              </span>
            </label>
            <input
              type="tel"
              {...register('phone')}
              className={cn('input-medical', errors.phone && 'border-destructive')}
              placeholder="+1 (555) 000-0000"
            />
            {errors.phone && (
              <p className="mt-1 text-sm text-destructive">{errors.phone.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              <span className="flex items-center gap-2">
                <Droplets className="h-4 w-4 text-muted-foreground" />
                Blood Type
              </span>
            </label>
            <select {...register('bloodType')} className="input-medical">
              <option value="">Select blood type</option>
              {bloodTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Medical Information */}
      <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-warning/10">
            <AlertTriangle className="h-5 w-5 text-warning" />
          </div>
          <h3 className="font-display font-semibold text-lg text-foreground">
            Medical Information
          </h3>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Known Allergies
          </label>
          <textarea
            {...register('allergies')}
            className="input-medical min-h-[100px] resize-none"
            placeholder="List any known allergies (e.g., Penicillin, Peanuts, Latex)"
          />
        </div>
      </div>

      {/* Emergency Contact */}
      <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-destructive/10">
            <Heart className="h-5 w-5 text-destructive" />
          </div>
          <h3 className="font-display font-semibold text-lg text-foreground">
            Emergency Contact
          </h3>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Contact Name
            </label>
            <input
              {...register('emergencyContactName')}
              className={cn('input-medical', errors.emergencyContactName && 'border-destructive')}
              placeholder="Full name"
            />
            {errors.emergencyContactName && (
              <p className="mt-1 text-sm text-destructive">{errors.emergencyContactName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Contact Phone
            </label>
            <input
              type="tel"
              {...register('emergencyContactPhone')}
              className={cn('input-medical', errors.emergencyContactPhone && 'border-destructive')}
              placeholder="+1 (555) 000-0000"
            />
            {errors.emergencyContactPhone && (
              <p className="mt-1 text-sm text-destructive">{errors.emergencyContactPhone.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Relationship
            </label>
            <input
              {...register('emergencyContactRelationship')}
              className={cn('input-medical', errors.emergencyContactRelationship && 'border-destructive')}
              placeholder="e.g., Spouse, Parent"
            />
            {errors.emergencyContactRelationship && (
              <p className="mt-1 text-sm text-destructive">{errors.emergencyContactRelationship.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* Submit button */}
      <div className="flex justify-end">
        <Button type="submit" variant="primary" disabled={isLoading}>
          {isLoading ? (
            <>
              <div className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              Saving...
            </>
          ) : (
            'Save Changes'
          )}
        </Button>
      </div>
    </form>
  );
};

export default PatientDetailsForm;
