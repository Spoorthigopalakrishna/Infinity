/**
 * Zod validation schema for Symptom Checker form
 * Ensures data integrity and type safety
 */

import { z } from 'zod';
import {
  SymptomCheckerSubmission,
  SymptomDetail,
  AdditionalInfo,
} from '@/types/symptomChecker';

/**
 * Schema for a single symptom detail (Step 2)
 */
export const symptomDetailSchema = z.object({
  symptomId: z.string().min(1, 'Symptom ID is required'),
  symptomName: z.string().min(1, 'Symptom name is required'),
  severity: z.enum(['mild', 'moderate', 'severe'], {
    errorMap: () => ({ message: 'Severity must be mild, moderate, or severe' }),
  }),
  duration: z.enum(
    ['< 24 hours', '1-3 days', '4-7 days', '1-2 weeks', '> 2 weeks'],
    {
      errorMap: () => ({ message: 'Please select a valid duration' }),
    }
  ),
  onsetType: z.enum(['sudden', 'gradual'], {
    errorMap: () => ({ message: 'Onset type must be sudden or gradual' }),
  }),
});

/**
 * Schema for additional information (Step 3)
 */
export const additionalInfoSchema = z.object({
  notes: z
    .string()
    .max(500, 'Notes cannot exceed 500 characters')
    .optional()
    .default(''),
  recentTravel: z.boolean().default(false),
  chronicConditions: z.array(z.string()).default([]),
  currentMedications: z.string().optional().default(''),
  pregnancyStatus: z
    .enum(['yes', 'no', 'unknown'])
    .optional()
    .nullable(),
});

/**
 * Schema for complete form submission
 */
export const symptomCheckerSubmissionSchema = z.object({
  patientId: z.string().min(1, 'Patient ID is required'),
  age: z
    .number()
    .int('Age must be a whole number')
    .min(0, 'Age cannot be negative')
    .max(150, 'Please enter a valid age'),
  gender: z.enum(['male', 'female', 'other'], {
    errorMap: () => ({ message: 'Please select a valid gender' }),
  }),
  pregnancyStatus: z
    .enum(['yes', 'no', 'unknown'])
    .optional()
    .nullable(),
  symptoms: z
    .array(symptomDetailSchema)
    .min(1, 'Please select at least one symptom'),
  additionalInfo: additionalInfoSchema,
  submittedAt: z.string().datetime('Invalid timestamp format'),
  hasSevereSymptoms: z.boolean().default(false),
  formVersion: z.string().default('1.0'),
});

/**
 * Step 1 validation schema (Symptom Selection)
 * Validates that at least one symptom is selected
 */
export const step1ValidationSchema = z.object({
  selectedSymptomIds: z
    .array(z.string())
    .min(1, 'Please select at least one symptom')
    .max(20, 'Maximum 20 symptoms can be selected'),
});

/**
 * Step 2 validation schema (Symptom Details)
 * Validates all symptom details are complete
 */
export const step2ValidationSchema = z.object({
  symptomDetails: z
    .array(symptomDetailSchema)
    .min(1, 'At least one symptom detail is required'),
});

/**
 * Step 3 validation schema (Additional Information)
 * Validates additional information fields
 */
export const step3ValidationSchema = z.object({
  additionalInfo: additionalInfoSchema,
  notes: z
    .string()
    .max(500, 'Notes cannot exceed 500 characters')
    .optional(),
});

/**
 * Type exports for validation
 */
export type SymptomDetailFormData = z.infer<typeof symptomDetailSchema>;
export type AdditionalInfoFormData = z.infer<typeof additionalInfoSchema>;
export type SymptomCheckerSubmissionData = z.infer<
  typeof symptomCheckerSubmissionSchema
>;
export type Step1Data = z.infer<typeof step1ValidationSchema>;
export type Step2Data = z.infer<typeof step2ValidationSchema>;
export type Step3Data = z.infer<typeof step3ValidationSchema>;

/**
 * Safe validation wrapper
 * Returns validation result with errors if validation fails
 */
export function validateSymptomSubmission(
  data: unknown
): { valid: true; data: SymptomCheckerSubmissionData } | { valid: false; errors: Record<string, string> } {
  try {
    const parsed = symptomCheckerSubmissionSchema.parse(data);
    // Ensure all required fields are present
    const validData: SymptomCheckerSubmissionData = {
      patientId: parsed.patientId,
      age: parsed.age,
      gender: parsed.gender,
      pregnancyStatus: parsed.pregnancyStatus,
      symptoms: parsed.symptoms,
      additionalInfo: parsed.additionalInfo,
      submittedAt: parsed.submittedAt,
      hasSevereSymptoms: parsed.hasSevereSymptoms,
      formVersion: parsed.formVersion,
    };
    return { valid: true, data: validData };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string> = {};
      error.errors.forEach((err) => {
        const path = err.path.join('.');
        errors[path] = err.message;
      });
      return { valid: false, errors };
    }
    return {
      valid: false,
      errors: { form: 'An unexpected validation error occurred' },
    };
  }
}

/**
 * Validate individual steps
 */
export function validateStep1(data: unknown): { valid: boolean; errors: Record<string, string> } {
  try {
    step1ValidationSchema.parse(data);
    return { valid: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string> = {};
      error.errors.forEach((err) => {
        errors['symptoms'] = err.message;
      });
      return { valid: false, errors };
    }
    return { valid: false, errors: { form: 'Validation failed' } };
  }
}

export function validateStep2(data: unknown): { valid: boolean; errors: Record<string, string> } {
  try {
    step2ValidationSchema.parse(data);
    return { valid: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string> = {};
      error.errors.forEach((err) => {
        const path = err.path.join('.');
        errors[path] = err.message;
      });
      return { valid: false, errors };
    }
    return { valid: false, errors: { form: 'Validation failed' } };
  }
}

export function validateStep3(data: unknown): { valid: boolean; errors: Record<string, string> } {
  try {
    step3ValidationSchema.parse(data);
    return { valid: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string> = {};
      error.errors.forEach((err) => {
        const path = err.path.join('.');
        errors[path] = err.message;
      });
      return { valid: false, errors };
    }
    return { valid: false, errors: { form: 'Validation failed' } };
  }
}
