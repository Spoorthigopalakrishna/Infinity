/**
 * Main Symptom Checker Multi-Step Form Component
 * Orchestrates the entire symptom checking workflow with progress tracking
 * Redesigned to match Infinity Health Portal branding
 */

import React, { useState, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  Stethoscope,
} from 'lucide-react';
import Step1SymptomSelection from './Step1SymptomSelection';
import Step2SymptomDetails from './Step2SymptomDetails';
import Step3AdditionalInfo from './Step3AdditionalInfo';
import {
  validateStep1,
  validateStep2,
  validateStep3,
  validateSymptomSubmission,
} from '@/lib/symptomCheckerValidation';
import {
  SymptomCheckerFormState,
  PatientContext,
  SymptomCheckerSubmission,
  SymptomDetail,
} from '@/types/symptomChecker';
import { getSymptomById } from '@/lib/symptomCheckerData';

interface SymptomCheckerFormProps {
  patientContext?: PatientContext;
  patientId?: string;
  appointmentId?: string;
  onSubmit: (data: SymptomCheckerSubmission) => Promise<void>;
  isLoading?: boolean;
  showConfirmation?: boolean;
  onCancel?: () => void;
  isEmbedded?: boolean;
}

interface ConfirmationData {
  symptomCount: number;
  hasSevereSymptoms: boolean;
  hasChronicConditions: boolean;
}

const SymptomCheckerForm: React.FC<SymptomCheckerFormProps> = ({
  patientContext,
  patientId,
  appointmentId,
  onSubmit,
  isLoading = false,
  showConfirmation = true,
  onCancel,
  isEmbedded = false,
}) => {
  // Use provided patientId or extract from patientContext
  const effectivePatientId = patientId || patientContext?.patientId || 'guest';

  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [formState, setFormState] = useState<SymptomCheckerFormState>({
    currentStep: 1,
    selectedSymptomIds: [],
    symptomDetails: [],
    additionalInfo: {},
    errors: {},
    isValid: false,
  });
  const [confirmationStep, setConfirmationStep] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  // Validation checks
  const isStep1Valid = useMemo(() => {
    return formState.selectedSymptomIds.length > 0;
  }, [formState.selectedSymptomIds]);

  const isStep2Valid = useMemo(() => {
    if (formState.selectedSymptomIds.length === 0) return false;

    const customSymptoms = formState.selectedSymptomIds.filter(
      (id) => id !== 'sym_custom'
    );

    return customSymptoms.every((id) =>
      formState.symptomDetails.find((d) => d.symptomId === id)
    );
  }, [formState.selectedSymptomIds, formState.symptomDetails]);

  const isStep3Valid = true; // All fields in Step 3 are optional

  const hasSevereSymptoms = useMemo(() => {
    return formState.symptomDetails.some((d) => d.severity === 'severe');
  }, [formState.symptomDetails]);

  const canProceedException = useCallback((): boolean => {
    switch (currentStep) {
      case 1:
        return isStep1Valid;
      case 2:
        return isStep2Valid;
      case 3:
        return isStep3Valid;
      default:
        return false;
    }
  }, [currentStep, isStep1Valid, isStep2Valid, isStep3Valid]);

  const handleSymptomChange = useCallback((symptomIds: string[]) => {
    setFormState((prev) => {
      const existingDetails = new Map(prev.symptomDetails.map(d => [d.symptomId, d]));
      const newDetails: SymptomDetail[] = [];

      symptomIds.forEach(id => {
        if (id === 'sym_custom') return;

        if (existingDetails.has(id)) {
          newDetails.push(existingDetails.get(id)!);
        } else {
          const symptom = getSymptomById(id);
          if (symptom) {
            newDetails.push({
              symptomId: id,
              symptomName: symptom.name,
              severity: 'mild',
              duration: '1-3 days',
              onsetType: 'sudden'
            });
          }
        }
      });

      return {
        ...prev,
        selectedSymptomIds: symptomIds,
        symptomDetails: newDetails,
        errors: {},
      };
    });
  }, []);


  const handleDetailsChange = useCallback((details: SymptomDetail[]) => {
    setFormState((prev) => ({
      ...prev,
      symptomDetails: details,
      errors: {},
    }));
  }, []);

  const handleAdditionalInfoChange = useCallback(
    (info: Partial<typeof formState.additionalInfo>) => {
      setFormState((prev) => ({
        ...prev,
        additionalInfo: { ...prev.additionalInfo, ...info },
        errors: {},
      }));
    },
    []
  );

  const handleNext = useCallback(() => {
    if (!canProceedException()) {
      return;
    }

    if (currentStep === 3 && showConfirmation) {
      setConfirmationStep(true);
    } else if (currentStep < 3) {
      setCurrentStep((prev) => (prev + 1) as 1 | 2 | 3);
      setSubmissionError(null);
    }
  }, [currentStep, canProceedException, showConfirmation]);

  const handlePrevious = useCallback(() => {
    if (confirmationStep) {
      setConfirmationStep(false);
    } else if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as 1 | 2 | 3);
      setSubmissionError(null);
    }
  }, [currentStep, confirmationStep]);

  const handleSubmit = useCallback(async () => {
    try {
      setSubmissionError(null);

      // Build submission payload - handle both embedded and standalone modes
      const submission: SymptomCheckerSubmission = {
        patientId: effectivePatientId,
        age: patientContext?.age || 0,
        gender: patientContext?.gender || 'other',
        pregnancyStatus: patientContext?.pregnancyStatus || 'unknown',
        symptoms: formState.symptomDetails,
        additionalInfo: {
          notes: formState.additionalInfo.notes || '',
          recentTravel: formState.additionalInfo.recentTravel || false,
          chronicConditions: formState.additionalInfo.chronicConditions || [],
          currentMedications: formState.additionalInfo.currentMedications || '',
          pregnancyStatus: formState.additionalInfo.pregnancyStatus,
          appointmentId: appointmentId,
        },
        submittedAt: new Date().toISOString(),
        hasSevereSymptoms,
        formVersion: '1.0',
      };

      // Validate submission
      const validation = validateSymptomSubmission(submission);
      if (!validation.valid) {
        setSubmissionError(
          'Validation failed. Please review your information.'
        );
        return;
      }

      // Submit
      await onSubmit(validation.data as SymptomCheckerSubmission);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to submit form. Please try again.';
      setSubmissionError(message);
    }
  }, [formState, patientContext, hasSevereSymptoms, onSubmit]);

  const getConfirmationData = (): ConfirmationData => {
    return {
      symptomCount: formState.selectedSymptomIds.length,
      hasSevereSymptoms,
      hasChronicConditions: (
        formState.additionalInfo.chronicConditions || []
      ).length > 0,
    };
  };

  // Render confirmation step
  if (confirmationStep) {
    const confirmData = getConfirmationData();
    return (
      <div className="w-full max-w-3xl mx-auto">
        <div className="glass-card rounded-xl p-6 md:p-8 space-y-6">
          {/* Header */}
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-primary/10 rounded-lg">
                <CheckCircle2 className="h-6 w-6 text-primary" />
              </div>
              <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground">
                Review Your Information
              </h2>
            </div>
            <p className="text-muted-foreground ml-12">
              Please review your symptom report before submitting.
            </p>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="stat-card-glow">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/20 rounded-lg">
                  <Stethoscope className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Symptoms Reported
                  </p>
                  <p className="text-2xl font-bold text-primary">
                    {confirmData.symptomCount}
                  </p>
                </div>
              </div>
            </div>

            {confirmData.hasSevereSymptoms && (
              <div className="stat-card border-2 border-warning bg-card">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-warning/20 rounded-lg">
                    <AlertCircle className="h-5 w-5 text-warning" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Severity Level
                    </p>
                    <p className="text-2xl font-bold text-warning">Severe</p>
                  </div>
                </div>
              </div>
            )}

            {confirmData.hasChronicConditions && (
              <div className="stat-card">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-info/20 rounded-lg">
                    <Clock className="h-5 w-5 text-info" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Chronic Conditions
                    </p>
                    <p className="text-xl font-bold text-info">Present</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Symptoms List */}
          <div className="bg-secondary/30 rounded-xl p-6 border border-border/50 space-y-4">
            <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-primary" />
              Reported Symptoms
            </h3>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
              {formState.symptomDetails.map((detail) => (
                <div
                  key={detail.symptomId}
                  className="flex items-start justify-between gap-4 p-4 bg-card/50 rounded-lg border border-border/30 hover:border-primary/30 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground truncate">
                      {detail.symptomName}
                    </p>
                    <div className="text-sm text-muted-foreground mt-2 space-y-1">
                      <p>
                        <strong>Severity:</strong>{' '}
                        <span className={`font-semibold ${detail.severity === 'severe' ? 'text-warning' :
                          detail.severity === 'moderate' ? 'text-accent' :
                            'text-primary'
                          }`}>
                          {detail.severity.charAt(0).toUpperCase() +
                            detail.severity.slice(1)}
                        </span>
                      </p>
                      <p>
                        <strong>Duration:</strong> {detail.duration}
                      </p>
                      <p>
                        <strong>Onset:</strong> {detail.onsetType}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Emergency Warning */}
          {confirmData.hasSevereSymptoms && (
            <Alert className="border-2 border-warning bg-warning/5">
              <AlertCircle className="h-5 w-5 text-warning flex-shrink-0" />
              <AlertDescription className="text-warning ml-3">
                <strong className="block mb-1">⚠️ Important Notice</strong>
                You have reported severe symptoms. If you're experiencing a medical emergency, please call emergency services (911) immediately. Do not wait for this report to be reviewed.
              </AlertDescription>
            </Alert>
          )}

          {/* Submission Error */}
          {submissionError && (
            <Alert className="border-2 border-destructive bg-destructive/5">
              <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0" />
              <AlertDescription className="text-destructive ml-3">
                {submissionError}
              </AlertDescription>
            </Alert>
          )}

          {/* Info Notice */}
          <Alert className="border-2 border-info/30 bg-info/5">
            <AlertCircle className="h-5 w-5 text-info flex-shrink-0" />
            <AlertDescription className="text-info ml-3">
              By submitting this form, you agree that this information will be reviewed by healthcare professionals who may contact you for follow-up.
            </AlertDescription>
          </Alert>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-border/30">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={isLoading}
              className="flex-1 sm:flex-none"
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isLoading}
              className="flex-1"
            >
              {isLoading ? (
                <>
                  <Clock className="h-4 w-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Submit Report
                </>
              )}
            </Button>
          </div>

          {onCancel && (
            <Button
              variant="ghost"
              onClick={onCancel}
              disabled={isLoading}
              className="w-full"
            >
              Cancel
            </Button>
          )}
        </div>
      </div>
    );
  }

  // Main form render
  return (
    <div className={isEmbedded ? 'w-full' : 'w-full max-w-3xl mx-auto'}>
      {!isEmbedded && (
        <div className="glass-card rounded-xl p-6 md:p-8">
          {/* Progress Indicator */}
          <div className="mb-8">
            <div className="flex justify-between mb-4">
              {[1, 2, 3].map((step) => (
                <div key={step} className="flex-1 flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold transition-all ${step === currentStep
                      ? 'bg-primary text-primary-foreground shadow-glow-sm'
                      : step < currentStep
                        ? 'bg-success text-success-foreground'
                        : 'bg-muted text-muted-foreground'
                      }`}
                  >
                    {step < currentStep ? <CheckCircle2 className="h-5 w-5" /> : step}
                  </div>
                  <p className="text-xs md:text-sm font-semibold text-foreground mt-2 text-center">
                    {step === 1 && 'Symptoms'}
                    {step === 2 && 'Details'}
                    {step === 3 && 'Additional Info'}
                  </p>
                </div>
              ))}
            </div>
            <div className="w-full bg-muted/30 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-gradient-primary h-full rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${((currentStep - 1) / 2) * 100}%`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Content Area */}
      <div className={`${isEmbedded ? '' : 'glass-card rounded-xl p-6 md:p-8 mt-6'} min-h-96 md:min-h-[500px]`}>
        {currentStep === 1 && (
          <div className="animate-fade-in">
            <Step1SymptomSelection
              selectedSymptomIds={formState.selectedSymptomIds}
              onSymptomChange={handleSymptomChange}
              age={patientContext?.age}
              gender={patientContext?.gender || 'other'}
              error={formState.errors['symptoms']}
            />
          </div>
        )}

        {currentStep === 2 && (
          <div className="animate-fade-in">
            <Step2SymptomDetails
              selectedSymptomIds={formState.selectedSymptomIds}
              symptomDetails={formState.symptomDetails}
              onDetailsChange={handleDetailsChange}
              age={patientContext?.age}
              gender={patientContext?.gender || 'other'}
              error={formState.errors['details']}
            />
          </div>
        )}

        {currentStep === 3 && (
          <div className="animate-fade-in">
            <Step3AdditionalInfo
              additionalInfo={formState.additionalInfo}
              onInfoChange={handleAdditionalInfoChange}
              gender={patientContext?.gender || 'other'}
              age={patientContext?.age}
              pregnancyStatus={patientContext?.pregnancyStatus || 'unknown'}
              error={formState.errors['additional']}
            />
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className={`flex flex-col sm:flex-row gap-3 pt-6 ${!isEmbedded ? 'glass-card rounded-xl p-6 mt-6' : 'border-t border-border/30 mt-6'}`}>
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentStep === 1 || isLoading}
          className="flex-1 sm:flex-none"
        >
          <ChevronLeft className="h-4 w-4 mr-2" />
          Back
        </Button>


        <Button
          onClick={isEmbedded && currentStep === 3 ? handleSubmit : handleNext}
          disabled={!canProceedException() || isLoading}
          className="flex-1"
        >
          {currentStep === 3 ? (
            isEmbedded ? (
              <>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Complete
              </>
            ) : (
              <>
                Review <ChevronRight className="h-4 w-4 ml-2" />
              </>
            )
          ) : (
            <>
              Continue <ChevronRight className="h-4 w-4 ml-2" />
            </>
          )}

        </Button>
      </div>

      {onCancel && (
        <Button
          variant="ghost"
          onClick={onCancel}
          disabled={isLoading}
          className="w-full mt-3"
        >
          Cancel
        </Button>
      )}
    </div>
  );
};

export default SymptomCheckerForm;
