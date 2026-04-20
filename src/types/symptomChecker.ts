/**
 * Symptom Checker Multi-Step Form Types
 * Comprehensive type definitions for the symptom checking feature
 */

/**
 * Severity level of a symptom
 */
export type SeverityLevel = 'mild' | 'moderate' | 'severe';

/**
 * Duration of symptom onset
 */
export type SymptomDuration = '< 24 hours' | '1-3 days' | '4-7 days' | '1-2 weeks' | '> 2 weeks';

/**
 * How the symptom started
 */
export type OnsetType = 'sudden' | 'gradual';

/**
 * Symptom categories for organization
 */
export type SymptomCategory = 'respiratory' | 'digestive' | 'neurological' | 'pain' | 'fever' | 'skin' | 'eye' | 'ear' | 'mental' | 'other';

/**
 * Individual symptom definition
 */
export interface SymptomDefinition {
  id: string;
  name: string;
  category: SymptomCategory;
  description?: string;
  relatedSymptoms?: string[]; // IDs of related symptoms
}

/**
 * Symptom details for a single selected symptom
 */
export interface SymptomDetail {
  symptomId: string;
  symptomName: string;
  severity: SeverityLevel;
  duration: SymptomDuration;
  onsetType: OnsetType;
}

/**
 * Additional information collected in Step 3
 */
export interface AdditionalInfo {
  notes: string; // max 500 characters
  recentTravel: boolean;
  chronicConditions: string[]; // IDs of selected conditions
  currentMedications: string;
  pregnancyStatus?: 'yes' | 'no' | 'unknown'; // Only for female patients
  appointmentId?: string; // For pre-visit forms linked to appointments
}

/**
 * Complete form submission payload
 */
export interface SymptomCheckerSubmission {
  patientId: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  pregnancyStatus?: 'yes' | 'no' | 'unknown';
  symptoms: SymptomDetail[];
  additionalInfo: AdditionalInfo;
  submittedAt: string; // ISO timestamp
  hasSevereSymptoms: boolean; // Flag for emergency disclaimer
  formVersion: string; // For tracking form version
}

/**
 * Form state during multi-step process
 */
export interface SymptomCheckerFormState {
  currentStep: 1 | 2 | 3;
  selectedSymptomIds: string[];
  symptomDetails: SymptomDetail[];
  additionalInfo: Partial<AdditionalInfo>;
  errors: Record<string, string>;
  isValid: boolean;
}

/**
 * Patient context pre-filled from profile
 */
export interface PatientContext {
  patientId: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  pregnancyStatus?: 'yes' | 'no' | 'unknown';
  knownChronicConditions?: string[];
  currentMedications?: Array<{ name: string; dosage?: string }>;
}

/**
 * Chronic condition definition
 */
export interface ChronicCondition {
  id: string;
  name: string;
  category?: string;
}

/**
 * Validation error response
 */
export interface ValidationError {
  field: string;
  message: string;
  severity: 'warning' | 'error';
}

/**
 * Step navigation props
 */
export interface StepNavigationProps {
  currentStep: number;
  totalSteps: number;
  onNext: () => void;
  onPrevious: () => void;
  isNextDisabled?: boolean;
  isPreviousDisabled?: boolean;
  isSubmitting?: boolean;
}

/**
 * Emergency alert configuration
 */
export interface EmergencyAlert {
  trigger: SeverityLevel | 'any_multiple_severe';
  message: string;
  actionUrl?: string;
  shouldBlockSubmission?: boolean;
}

/**
 * AI Health Recommendation Types
 */
export interface HealthRecommendation {
  title: string;
  description: string;
  icon: string;
}

export interface AIHealthRecommendations {
  summary: string;
  recommendations: HealthRecommendation[];
  preventive_tips: string[];
  warning: string;
}

export interface AIHealthRecommendationsStructured {
  summary: string;
  recommendations: string[];
  lifestyle_changes: string[];
  when_to_consult_doctor: string;
}
