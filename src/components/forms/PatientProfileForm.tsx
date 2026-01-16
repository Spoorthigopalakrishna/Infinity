import React, { useEffect } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

interface PatientFormData {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  phoneNumber: string;
  email: string;
  address: string;
  medicalHistory: string;
}

interface PatientProfileFormProps {
  onSubmit: (data: PatientFormData) => Promise<void> | void;
  initialData?: Partial<PatientFormData>;
  isLoading?: boolean;
  submitButtonLabel?: string;
}

export const PatientProfileForm: React.FC<PatientProfileFormProps> = ({
  onSubmit,
  initialData,
  isLoading = false,
  submitButtonLabel = 'Save Patient',
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    watch,
  } = useForm<PatientFormData>({
    mode: 'onBlur',
    defaultValues: {
      firstName: initialData?.firstName || '',
      lastName: initialData?.lastName || '',
      dateOfBirth: initialData?.dateOfBirth || '',
      gender: initialData?.gender || '',
      phoneNumber: initialData?.phoneNumber || '',
      email: initialData?.email || '',
      address: initialData?.address || '',
      medicalHistory: initialData?.medicalHistory || '',
    },
  });

  const gender = watch('gender');

  // Update form when initialData changes
  useEffect(() => {
    if (initialData) {
      reset(initialData);
    }
  }, [initialData, reset]);

  const handleFormSubmit: SubmitHandler<PatientFormData> = async (data) => {
    try {
      await onSubmit(data);
      // Reset form on successful submission (for create scenario)
      if (!initialData) {
        reset();
      }
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className="w-full max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">
        {initialData ? 'Update Patient Profile' : 'Create Patient Profile'}
      </h1>
      <p className="text-gray-600 mb-6">
        {initialData
          ? 'Update the patient information below'
          : 'Enter patient information to create a new profile'}
      </p>

      {hasErrors && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Please fix the errors below before submitting.
          </AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        {/* First Name and Last Name Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col">
            <label
              htmlFor="firstName"
              className="text-sm font-medium text-gray-700 mb-2"
            >
              First Name <span className="text-red-500">*</span>
            </label>
            <Input
              id="firstName"
              type="text"
              placeholder="John"
              {...register('firstName', {
                required: 'First name is required',
                minLength: {
                  value: 2,
                  message: 'First name must be at least 2 characters',
                },
                pattern: {
                  value: /^[a-zA-Z\s]*$/,
                  message: 'First name can only contain letters',
                },
              })}
              className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.firstName
                  ? 'border-red-500 bg-red-50'
                  : 'border-gray-300'
              }`}
              disabled={isLoading || isSubmitting}
            />
            {errors.firstName && (
              <p className="text-red-500 text-sm mt-1">{errors.firstName.message}</p>
            )}
          </div>

          <div className="flex flex-col">
            <label
              htmlFor="lastName"
              className="text-sm font-medium text-gray-700 mb-2"
            >
              Last Name <span className="text-red-500">*</span>
            </label>
            <Input
              id="lastName"
              type="text"
              placeholder="Doe"
              {...register('lastName', {
                required: 'Last name is required',
                minLength: {
                  value: 2,
                  message: 'Last name must be at least 2 characters',
                },
                pattern: {
                  value: /^[a-zA-Z\s]*$/,
                  message: 'Last name can only contain letters',
                },
              })}
              className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.lastName
                  ? 'border-red-500 bg-red-50'
                  : 'border-gray-300'
              }`}
              disabled={isLoading || isSubmitting}
            />
            {errors.lastName && (
              <p className="text-red-500 text-sm mt-1">{errors.lastName.message}</p>
            )}
          </div>
        </div>

        {/* Date of Birth and Gender Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col">
            <label
              htmlFor="dateOfBirth"
              className="text-sm font-medium text-gray-700 mb-2"
            >
              Date of Birth <span className="text-red-500">*</span>
            </label>
            <Input
              id="dateOfBirth"
              type="date"
              {...register('dateOfBirth', {
                required: 'Date of birth is required',
                validate: (value) => {
                  const selectedDate = new Date(value);
                  const today = new Date();
                  const age = today.getFullYear() - selectedDate.getFullYear();
                  if (age < 0 || age > 120) {
                    return 'Please enter a valid date of birth';
                  }
                  return true;
                },
              })}
              className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.dateOfBirth
                  ? 'border-red-500 bg-red-50'
                  : 'border-gray-300'
              }`}
              disabled={isLoading || isSubmitting}
            />
            {errors.dateOfBirth && (
              <p className="text-red-500 text-sm mt-1">
                {errors.dateOfBirth.message}
              </p>
            )}
          </div>

          <div className="flex flex-col">
            <label
              htmlFor="gender"
              className="text-sm font-medium text-gray-700 mb-2"
            >
              Gender
            </label>
            <select
              id="gender"
              {...register('gender')}
              className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white ${
                errors.gender
                  ? 'border-red-500 bg-red-50'
                  : 'border-gray-300'
              }`}
              disabled={isLoading || isSubmitting}
            >
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
              <option value="prefer-not-to-say">Prefer not to say</option>
            </select>
            {errors.gender && (
              <p className="text-red-500 text-sm mt-1">{errors.gender.message}</p>
            )}
          </div>
        </div>

        {/* Phone Number and Email Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col">
            <label
              htmlFor="phoneNumber"
              className="text-sm font-medium text-gray-700 mb-2"
            >
              Phone Number
            </label>
            <Input
              id="phoneNumber"
              type="tel"
              placeholder="+1 (555) 123-4567"
              {...register('phoneNumber', {
                pattern: {
                  value: /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/,
                  message: 'Please enter a valid phone number',
                },
              })}
              className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.phoneNumber
                  ? 'border-red-500 bg-red-50'
                  : 'border-gray-300'
              }`}
              disabled={isLoading || isSubmitting}
            />
            {errors.phoneNumber && (
              <p className="text-red-500 text-sm mt-1">
                {errors.phoneNumber.message}
              </p>
            )}
          </div>

          <div className="flex flex-col">
            <label
              htmlFor="email"
              className="text-sm font-medium text-gray-700 mb-2"
            >
              Email
            </label>
            <Input
              id="email"
              type="email"
              placeholder="john.doe@example.com"
              {...register('email', {
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Please enter a valid email address',
                },
              })}
              className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.email
                  ? 'border-red-500 bg-red-50'
                  : 'border-gray-300'
              }`}
              disabled={isLoading || isSubmitting}
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
            )}
          </div>
        </div>

        {/* Address */}
        <div className="flex flex-col">
          <label
            htmlFor="address"
            className="text-sm font-medium text-gray-700 mb-2"
          >
            Address
          </label>
          <Textarea
            id="address"
            placeholder="123 Main Street, City, State, ZIP"
            {...register('address')}
            className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.address
                ? 'border-red-500 bg-red-50'
                : 'border-gray-300'
            }`}
            rows={3}
            disabled={isLoading || isSubmitting}
          />
          {errors.address && (
            <p className="text-red-500 text-sm mt-1">{errors.address.message}</p>
          )}
        </div>

        {/* Medical History */}
        <div className="flex flex-col">
          <label
            htmlFor="medicalHistory"
            className="text-sm font-medium text-gray-700 mb-2"
          >
            Medical History
          </label>
          <Textarea
            id="medicalHistory"
            placeholder="Enter relevant medical history, past surgeries, allergies, chronic conditions, etc."
            {...register('medicalHistory')}
            className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.medicalHistory
                ? 'border-red-500 bg-red-50'
                : 'border-gray-300'
            }`}
            rows={4}
            disabled={isLoading || isSubmitting}
          />
          {errors.medicalHistory && (
            <p className="text-red-500 text-sm mt-1">
              {errors.medicalHistory.message}
            </p>
          )}
        </div>

        {/* Submit and Reset Buttons */}
        <div className="flex gap-4 pt-4">
          <Button
            type="submit"
            disabled={isLoading || isSubmitting}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition duration-200"
          >
            {isSubmitting ? 'Saving...' : submitButtonLabel}
          </Button>
          <Button
            type="button"
            onClick={() => reset()}
            disabled={isLoading || isSubmitting}
            variant="outline"
            className="flex-1 border border-gray-300 text-gray-700 font-semibold py-2 px-4 rounded-lg hover:bg-gray-50 transition duration-200"
          >
            Reset
          </Button>
        </div>
      </form>
    </div>
  );
};

export default PatientProfileForm;
