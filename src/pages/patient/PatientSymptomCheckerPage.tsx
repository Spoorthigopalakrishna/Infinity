/**
 * Patient Symptom Checker Page
 * Allows patients to report symptoms and get them reviewed by healthcare providers
 */

import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { SymptomCheckerForm } from '@/components/forms/SymptomChecker';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import AIHealthRecommendationsStructuredDisplay from '@/components/AIHealthRecommendationsStructuredDisplay';
import { generateHealthRecommendations, mapAIRecommendationsToStructured } from '@/services/aiHealthService';
import type {
  SymptomCheckerSubmission,
  PatientContext,
  AIHealthRecommendationsStructured,
} from '@/types/symptomChecker';

const PatientSymptomCheckerPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [submissionStatus, setSubmissionStatus] = useState<
    'idle' | 'loading' | 'recommendations' | 'error'
  >('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reportId, setReportId] = useState<string | null>(null);
  const [structuredRecommendations, setStructuredRecommendations] = useState<AIHealthRecommendationsStructured | null>(null);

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
          // Add your auth token here
          // 'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to submit symptom report');
      }

      const result = await response.json();
      setReportId(result.reportId);

      // Generate AI health recommendations
      const recommendations = generateHealthRecommendations(data);
      setStructuredRecommendations(mapAIRecommendationsToStructured(recommendations));

      setSubmissionStatus('recommendations');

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
    navigate('/patient/dashboard');
  };

  // Recommendation step view (after submission and before booking)
  if (submissionStatus === 'recommendations') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-8 px-4">
        <div className="w-full max-w-4xl mx-auto space-y-8">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="flex justify-center">
              <CheckCircle2 className="h-16 w-16 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Symptom Report Submitted</h1>
            <p className="text-gray-600">
              Your symptom report has been successfully submitted and queued for review.
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
              <p className="text-sm text-blue-900">
                <strong>Report ID:</strong> {reportId}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-8">
            <AIHealthRecommendationsStructuredDisplay
              data={structuredRecommendations}
              isLoading={false}
              onProceed={() => navigate('/patient/appointments/book')}
              onBack={() => {
                setSubmissionStatus('idle');
                setStructuredRecommendations(null);
                setReportId(null);
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  // Main view
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-8 px-4">
      <div className="w-full max-w-3xl mx-auto">
        {/* Back Button */}
        <Button
          variant="link"
          onClick={() => navigate('/patient/dashboard')}
          className="mb-6 flex items-center gap-2"
          aria-label="Back to dashboard"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Symptom Checker
          </h1>
          <p className="text-lg text-gray-600">
            Tell us about your symptoms so we can help you better
          </p>
          {user && (
            <p className="text-sm text-gray-500 mt-4">
              Patient: {user.firstName} {user.lastName} | Age:{' '}
              {patientContext?.age || 'Not provided'} | Gender:{' '}
              {patientContext?.gender || 'Not provided'}
            </p>
          )}
        </div>

        {/* Error Alert */}
        {submissionStatus === 'error' && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}

        {/* Main Form */}
        <SymptomCheckerForm
          patientContext={patientContext}
          onSubmit={handleSubmit}
          isLoading={submissionStatus === 'loading'}
          showConfirmation={true}
          onCancel={handleCancel}
        />

        {/* Footer Info */}
        <div className="mt-8 text-center text-sm text-gray-600 space-y-2">
          <p>
            ⚠️ If you're experiencing a medical emergency, call 911
            immediately.
          </p>
          <p>
            This tool is not a substitute for professional medical advice,
            diagnosis, or treatment.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PatientSymptomCheckerPage;
