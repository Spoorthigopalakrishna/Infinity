import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Calendar, Clock, User, Stethoscope, Shield } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useAppointment } from '@/contexts/AppointmentContext';
import AppointmentCalendar from '@/components/appointments/AppointmentCalendar';
import TimeSlotPicker from '@/components/appointments/TimeSlotPicker';
import DoctorCard from '@/components/appointments/DoctorCard';
import SymptomCheckerForm from '@/components/forms/SymptomChecker/SymptomCheckerForm';
import AIHealthRecommendationsDisplay from '@/components/AIHealthRecommendationsDisplay';
import type { DayAvailability, TimeSlot } from '@/types';
import type { PatientContext } from '@/types/symptomChecker';
import type { AIHealthRecommendations } from '@/types/symptomChecker';
import { generateAIHealthRecommendations } from '@/lib/symptomCheckerData';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const steps = [
  { id: 1, title: 'Select Doctor', icon: User },
  { id: 2, title: 'Choose Date', icon: Calendar },
  { id: 3, title: 'Pick Time', icon: Clock },
  { id: 4, title: 'Confirm', icon: Check },
  { id: 5, title: 'Symptoms', icon: Stethoscope },
  { id: 6, title: 'Recommendations', icon: Shield },
];

const BookAppointmentPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { doctors, addAppointment, getAvailability } = useAppointment();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  // Calculate age from dateOfBirth
  const calculateAge = (dateOfBirthString?: string): number => {
    if (!dateOfBirthString) return 0;
    const birthDate = new Date(dateOfBirthString);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age;
  };

  // Build patient context from authenticated user + saved profile data
  const patientContext: PatientContext | undefined = useMemo(() => {
    if (!user) return undefined;

    // Try to get saved profile from localStorage
    const savedProfileKey = `profile_${user.email}`;
    let profileData = null;
    try {
      const savedProfile = localStorage.getItem(savedProfileKey);
      if (savedProfile) {
        profileData = JSON.parse(savedProfile);
      }
    } catch (e) {
      console.error('Failed to parse saved profile:', e);
    }

    // Use saved profile data if available, otherwise use user object
    const dateOfBirth = profileData?.dateOfBirth || user.dateOfBirth;
    const gender = profileData?.gender || (user.gender as 'male' | 'female' | 'other') || 'other';

    return {
      patientId: user.id,
      age: calculateAge(dateOfBirth),
      gender: gender,
      pregnancyStatus:
        gender?.toLowerCase() === 'female' ? 'unknown' : undefined,
      knownChronicConditions: [],
      currentMedications: [],
    };
  }, [user]);

  // Helper for default selection logic
  const findFirstAvailableDay = (data: DayAvailability[]) =>
    data.find(day => day.slots.some(slot => slot.isAvailable));

  const findFirstAvailableSlot = (slots: DayAvailability['slots']) =>
    slots.find(slot => slot.isAvailable);

  // Form state
  const [selectedDoctor, setSelectedDoctor] = useState<string | null>(doctors[0]?.id || null);
  const [availability, setAvailability] = useState<DayAvailability[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [appointmentType, setAppointmentType] = useState<'consultation' | 'follow-up' | 'routine'>('consultation');
  const [notes, setNotes] = useState('');
  const [appointmentId, setAppointmentId] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<AIHealthRecommendations | null>(null);

  // Ensure a valid doctor is selected when doctors are available
  useEffect(() => {
    if (!selectedDoctor && doctors.length > 0) {
      setSelectedDoctor(doctors[0].id);
    }
  }, [doctors, selectedDoctor]);

  // Fetch availability when doctor is selected and reset dependent values.
  useEffect(() => {
    if (!selectedDoctor) return;

    setAvailability([]);
    setSelectedDate(null);
    setSelectedSlot(null);

    let isCancelled = false;

    const fetchAvailability = async () => {
      const now = new Date();
      const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      const data = await getAvailability(selectedDoctor, month);
      if (isCancelled) return;
      setAvailability(data);
    };

    fetchAvailability();

    return () => {
      isCancelled = true;
    };
  }, [selectedDoctor, getAvailability]);

  // Automatically select the first available date once availability loads.
  useEffect(() => {
    if (availability.length === 0 || selectedDate) return;

    const firstAvailable = findFirstAvailableDay(availability);
    if (firstAvailable) {
      setSelectedDate(firstAvailable.date);
    }
  }, [availability, selectedDate]);

  // Automatically select the first available slot when the selected date or availability changes.
  useEffect(() => {
    const currentSlots = getCurrentSlots();
    if (currentSlots.length === 0) {
      setSelectedSlot(null);
      return;
    }

    const currentSelection = selectedSlot
      ? currentSlots.find(slot => slot.id === selectedSlot && slot.isAvailable)
      : undefined;

    if (!currentSelection) {
      const defaultSlot = findFirstAvailableSlot(currentSlots);
      if (defaultSlot) {
        setSelectedSlot(defaultSlot.id);
      }
    }
  }, [selectedDate, availability, selectedSlot]);

  const handleMonthChange = async (month: string) => {
    if (selectedDoctor) {
      const data = await getAvailability(selectedDoctor, month);
      setAvailability(data);
    }
  };

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    } else if (currentStep === 4) {
      handleSubmit();
    } else if (currentStep === 6) {
      // Complete the booking process
      toast.success('Appointment booking completed successfully!');
      navigate('/patient/appointments');
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      if (!selectedDoctor || !selectedDate) {
        toast.error('Please select a doctor and a date before booking.');
        setIsLoading(false);
        return;
      }

      const selectedTimeSlot = getCurrentSlots().find(s => s.id === selectedSlot)
        || getCurrentSlots().find(s => s.isAvailable);

      if (!selectedTimeSlot) {
        toast.error('Please select an available time slot.');
        setIsLoading(false);
        return;
      }

      const appointment = await addAppointment({
        patientId: user?.id || 'guest',
        doctorId: selectedDoctor,
        date: selectedDate,
        startTime: selectedTimeSlot.startTime,
        endTime: selectedTimeSlot.endTime,
        type: appointmentType,
        notes,
      });

      setAppointmentId(appointment?.id || selectedDoctor);
      toast.success('Appointment booked! Now please fill in your symptoms.');
      setCurrentStep(5);
    } catch (error) {
      console.error('Booking error:', error);
      toast.error('Failed to book appointment');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSymptomSubmit = async (symptomData: any) => {
    try {
      // Generate AI recommendations based on symptoms
      const aiRecommendations = generateAIHealthRecommendations(
        symptomData.symptoms || [],
        patientContext?.age || 0,
        patientContext?.gender || 'other',
        patientContext?.knownChronicConditions || [],
        symptomData.additionalInfo?.notes || ''
      );

      setRecommendations(aiRecommendations);
      toast.success('AI recommendations generated! Review them before completing your booking.');
      setCurrentStep(6);
    } catch (error) {
      console.error('Error generating recommendations:', error);
      toast.error('Failed to generate recommendations');
    }
  };

  const getSelectedDoctor = () => doctors.find(d => d.id === selectedDoctor);

  const getCurrentSlots = (): TimeSlot[] => {
    if (!selectedDate) return [];
    const day = availability.find(d => d.date === selectedDate);
    return day?.slots || [];
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1: return !!selectedDoctor;
      case 2: return !!selectedDate;
      case 3: return !!selectedSlot;
      case 4: return !!selectedDoctor && !!selectedDate && !!selectedSlot;
      case 5: return true;
      case 6: return !!recommendations;
      default: return false;
    }
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <Button variant="link" onClick={() => navigate(-1)} className="mb-6 flex items-center gap-2" aria-label="Back">
        <ArrowLeft className="h-4 w-4" />
        Back
      </Button>

      <h1 className="text-2xl font-display font-bold text-foreground mb-2">Book an Appointment</h1>
      <p className="text-muted-foreground mb-8">Follow the steps to schedule your appointment</p>

      {/* Progress Steps */}
      <div className="flex items-center justify-between mb-8">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors',
                  currentStep >= step.id
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background text-muted-foreground'
                )}
              >
                {currentStep > step.id ? (
                  <Check className="h-5 w-5" />
                ) : (
                  <step.icon className="h-5 w-5" />
                )}
              </div>
              <span
                className={cn(
                  'hidden sm:block text-sm font-medium',
                  currentStep >= step.id ? 'text-foreground' : 'text-muted-foreground'
                )}
              >
                {step.title}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div
                className={cn(
                  'flex-1 h-0.5 mx-4',
                  currentStep > step.id ? 'bg-primary' : 'bg-border'
                )}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Step Content */}
      <div className="mb-8">
        {currentStep === 1 && (
          <div className="space-y-4 animate-slide-up">
            <h2 className="font-display font-semibold text-lg text-foreground">Select a Doctor</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {doctors.map(doctor => (
                <DoctorCard
                  key={doctor.id}
                  doctor={doctor}
                  isSelected={selectedDoctor === doctor.id}
                  onSelect={setSelectedDoctor}
                />
              ))}
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="animate-slide-up">
            <h2 className="font-display font-semibold text-lg text-foreground mb-4">Choose a Date</h2>
            <AppointmentCalendar
              availability={availability}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              onMonthChange={handleMonthChange}
            />
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-6 animate-slide-up">
            <h2 className="font-display font-semibold text-lg text-foreground">Pick a Time Slot</h2>
            <TimeSlotPicker
              slots={getCurrentSlots()}
              selectedSlot={selectedSlot}
              onSelectSlot={setSelectedSlot}
            />
            <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
              <h3 className="font-medium text-foreground mb-4">Appointment Type</h3>
              <div className="grid grid-cols-3 gap-3">
                {(['consultation', 'follow-up', 'routine'] as const).map(type => (
                  <button
                    key={type}
                    onClick={() => setAppointmentType(type)}
                    className={cn(
                      'p-3 rounded-lg border text-sm font-medium capitalize transition-colors',
                      appointmentType === type
                        ? 'border-primary bg-primary/5 text-primary'
                        : 'border-border hover:border-primary/50'
                    )}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div className="space-y-6 animate-slide-up">
            <h2 className="font-display font-semibold text-lg text-foreground">Confirm Booking</h2>
            <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-lg font-bold text-primary">
                      {getSelectedDoctor()?.firstName[0]}{getSelectedDoctor()?.lastName[0]}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-lg text-foreground">
                      Dr. {getSelectedDoctor()?.firstName} {getSelectedDoctor()?.lastName}
                    </p>
                    <p className="text-muted-foreground">{getSelectedDoctor()?.specialization}</p>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 pt-4 border-t border-border">
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Date</p>
                      <p className="font-medium text-foreground">
                        {selectedDate && new Date(selectedDate).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Time</p>
                      <p className="font-medium text-foreground">
                        {getCurrentSlots().find(s => s.id === selectedSlot)?.startTime}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Additional Notes (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="input-medical min-h-[100px] resize-none"
                placeholder="Any specific concerns or information you'd like to share..."
              />
            </div>
          </div>
        )}

        {currentStep === 5 && (
          <div className="animate-slide-up">
            <h2 className="font-display font-semibold text-lg text-foreground mb-4">
              Tell us about your symptoms (Optional)
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              This information helps your doctor prepare for your appointment and provide better care.
            </p>
            <SymptomCheckerForm
              patientContext={patientContext}
              appointmentId={appointmentId || undefined}
              onSubmit={handleSymptomSubmit}
              isEmbedded={true}
            />
          </div>
        )}

        {currentStep === 6 && recommendations && (
          <div className="animate-slide-up">
            <h2 className="font-display font-semibold text-lg text-foreground mb-4">
              AI Health Recommendations
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              Based on your symptoms, here are personalized recommendations to help you prepare for your appointment.
            </p>
            <AIHealthRecommendationsDisplay
              recommendations={recommendations}
              className="mb-6"
            />
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="text-sm text-blue-800">
                <strong>Next Steps:</strong> Your appointment is now complete! A healthcare provider will review your symptoms and recommendations before your scheduled visit.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-6 border-t border-border">
        <Button
          onClick={handleBack}
          disabled={currentStep === 1}
          variant="secondary"
          className={cn(currentStep === 1 && 'opacity-50 cursor-not-allowed')}
        >
          <ArrowLeft className="h-5 w-5" />
          Back
        </Button>

        {currentStep < 4 ? (
          <Button
            onClick={handleNext}
            disabled={!canProceed()}
            variant="primary"
            className={cn(!canProceed() && 'opacity-50 cursor-not-allowed')}
          >
            Continue
            <ArrowRight className="h-5 w-5" />
          </Button>
        ) : currentStep === 4 ? (
          <Button onClick={handleNext} disabled={!canProceed() || isLoading} variant="primary">
            {isLoading ? (
              <div className="h-5 w-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
            ) : (
              <>
                <Check className="h-5 w-5" />
                Book Appointment
              </>
            )}
          </Button>
        ) : currentStep === 6 ? (
          <Button
            onClick={handleNext}
            disabled={!canProceed()}
            variant="primary"
            className={cn(!canProceed() && 'opacity-50 cursor-not-allowed')}
          >
            <Check className="h-5 w-5" />
            Complete Booking
          </Button>
        ) : (
          <Button disabled={isLoading} variant="primary">
            {isLoading ? (
              <div className="h-5 w-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
            ) : (
              <>
                <Check className="h-5 w-5" />
                Complete
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
};

export default BookAppointmentPage;
