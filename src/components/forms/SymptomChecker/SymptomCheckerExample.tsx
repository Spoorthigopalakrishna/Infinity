/**
 * Example: How to integrate the Symptom Checker Form
 * This file demonstrates best practices for implementation
 */

import React, { useState } from 'react';
import { SymptomCheckerForm } from '@/components/forms/SymptomChecker';
import type { PatientContext, SymptomCheckerSubmission } from '@/types/symptomChecker';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, AlertCircle } from 'lucide-react';

/**
 * Example page component showing how to use SymptomCheckerForm
 */
export function SymptomCheckerPage() {
  const [submissionStatus, setSubmissionStatus] = useState<
    'idle' | 'loading' | 'success' | 'error'
  >('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reportId, setReportId] = useState<string | null>(null);

  // Mock patient data - in real app, fetch from user context or API
  const patientContext: PatientContext = {
    patientId: 'pat_123456',
    age: 35,
    gender: 'female',
    pregnancyStatus: 'no',
    knownChronicConditions: ['cond_002'], // Hypertension
    currentMedications: [
      { name: 'Lisinopril', dosage: '10mg daily' },
    ],
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (data: SymptomCheckerSubmission) => {
    try {
      setSubmissionStatus('loading');
      setErrorMessage(null);

      // Call your backend API
      const response = await fetch('/api/v1/symptom-reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to submit symptom report');
      }

      const result = await response.json();
      setReportId(result.reportId);
      setSubmissionStatus('success');

      // Optional: Navigate or show success message
      setTimeout(() => {
        // navigate('/dashboard/symptom-reports/' + result.reportId);
      }, 2000);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'An error occurred';
      setErrorMessage(message);
      setSubmissionStatus('error');
    }
  };

  /**
   * Handle form cancellation
   */
  const handleCancel = () => {
    setSubmissionStatus('idle');
    setErrorMessage(null);
    // Navigate back or close modal
    // navigate(-1);
  };

  // Success state
  if (submissionStatus === 'success') {
    return (
      <div className="w-full max-w-2xl mx-auto p-6">
        <Alert className="bg-green-50 border-green-200">
          <CheckCircle2 className="h-5 w-5 text-green-600" />
          <AlertDescription className="text-green-900">
            <h3 className="font-bold mb-2">Symptom Report Submitted</h3>
            <p>Your symptom report has been successfully submitted and queued for review.</p>
            <p className="mt-2 text-sm">Report ID: {reportId}</p>
            <p className="mt-1 text-sm">
              A healthcare provider will review your information and may contact you shortly.
            </p>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-8 px-4">
      <div className="w-full max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            Symptom Checker
          </h1>
          <p className="text-lg text-gray-600">
            Tell us about your symptoms so we can help you better
          </p>
        </div>

        {/* Error Alert */}
        {submissionStatus === 'error' && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}

        {/* Form */}
        <SymptomCheckerForm
          patientContext={patientContext}
          onSubmit={handleSubmit}
          isLoading={submissionStatus === 'loading'}
          showConfirmation={true}
          onCancel={handleCancel}
        />

        {/* Info Footer */}
        <div className="mt-8 text-center text-sm text-gray-600">
          <p>
            ⚠️ If you're experiencing a medical emergency, call 911 immediately.
          </p>
          <p className="mt-2">
            This tool is not a substitute for professional medical advice, diagnosis, or treatment.
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Example hook for managing symptom checker form state
 */
export function useSymptomChecker() {
  const [formState, setFormState] = useState({
    isOpen: false,
    isLoading: false,
    lastSubmittedAt: null as string | null,
  });

  const openForm = () => {
    setFormState((prev) => ({ ...prev, isOpen: true }));
  };

  const closeForm = () => {
    setFormState((prev) => ({ ...prev, isOpen: false }));
  };

  const markAsLoading = (loading: boolean) => {
    setFormState((prev) => ({ ...prev, isLoading: loading }));
  };

  const markAsSubmitted = () => {
    setFormState((prev) => ({
      ...prev,
      lastSubmittedAt: new Date().toISOString(),
    }));
  };

  return {
    ...formState,
    openForm,
    closeForm,
    markAsLoading,
    markAsSubmitted,
  };
}

/**
 * Example API service for symptom reports
 */
export const symptomReportService = {
  /**
   * Submit a new symptom report
   */
  async submitReport(
    data: SymptomCheckerSubmission
  ): Promise<{ reportId: string; status: string }> {
    const response = await fetch('/api/v1/symptom-reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to submit report');
    }

    return response.json();
  },

  /**
   * Get symptom report by ID
   */
  async getReport(reportId: string) {
    const response = await fetch(`/api/v1/symptom-reports/${reportId}`);

    if (!response.ok) {
      throw new Error('Report not found');
    }

    return response.json();
  },

  /**
   * Get all symptom reports for a patient
   */
  async getPatientReports(patientId: string) {
    const response = await fetch(
      `/api/v1/patients/${patientId}/symptom-reports`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch reports');
    }

    return response.json();
  },

  /**
   * Cancel a symptom report (if status is pending)
   */
  async cancelReport(reportId: string) {
    const response = await fetch(`/api/v1/symptom-reports/${reportId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'cancelled' }),
    });

    if (!response.ok) {
      throw new Error('Failed to cancel report');
    }

    return response.json();
  },
};

/**
 * Example usage in a modal component
 */
export function SymptomCheckerModal() {
  const { isOpen, isLoading, closeForm } = useSymptomChecker();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-96 overflow-y-auto">
        <SymptomCheckerPage />
      </div>
    </div>
  );
}

export default SymptomCheckerPage;
