/**
 * Patient Symptom Checker Page
 * Connects to Gemini AI backend for clinical symptom evaluation
 */

import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { SymptomCheckerForm } from '@/components/forms/SymptomChecker';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertCircle, CheckCircle2, ArrowLeft, Loader2, Sparkles, Stethoscope } from 'lucide-react';
import AIHealthRecommendationsStructuredDisplay from '@/components/AIHealthRecommendationsStructuredDisplay';
import { generateAIHealthRecommendations } from '@/services/aiHealthService';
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
  const [aiAnalysisRaw, setAiAnalysisRaw] = useState<any>(null);

  const calculateAge = (dateOfBirthString?: string): number => {
    if (!dateOfBirthString) return 35;
    const birthDate = new Date(dateOfBirthString);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age || 35;
  };

  const patientContext: PatientContext | undefined = useMemo(() => {
    if (!user) return undefined;
    return {
      patientId: user.id,
      age: calculateAge(user.dateOfBirth),
      gender: (user.gender as 'male' | 'female' | 'other') || 'other',
      pregnancyStatus: user.gender === 'female' ? 'unknown' : undefined,
      knownChronicConditions: [],
      currentMedications: [],
    };
  }, [user]);

  const handleSubmit = async (data: SymptomCheckerSubmission) => {
    try {
      setSubmissionStatus('loading');
      setErrorMessage(null);

      // Send to Node.js backend + Gemini AI service
      const res = await generateAIHealthRecommendations(data);

      setReportId(res.reportId);
      setAiAnalysisRaw(res.analysis);

      setStructuredRecommendations({
        summary: res.analysis.summary,
        recommendations: res.analysis.recommendations || [],
        lifestyle_changes: res.analysis.lifestyle_changes || [],
        when_to_consult_doctor: res.analysis.when_to_consult_doctor || 'Consult a physician if symptoms persist.',
      });

      setSubmissionStatus('recommendations');
    } catch (error: any) {
      console.error('Symptom check error:', error);
      setErrorMessage(error.message || 'An error occurred during AI analysis');
      setSubmissionStatus('error');
    }
  };

  const handleCancel = () => {
    navigate('/patient');
  };

  if (submissionStatus === 'loading') {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary animate-pulse">
          <Sparkles className="h-8 w-8 animate-spin" />
        </div>
        <h2 className="text-xl font-bold text-foreground">Gemini Medical AI is Analyzing Your Symptoms...</h2>
        <p className="text-sm text-muted-foreground max-w-md">
          Synthesizing clinical knowledge graphs, risk scoring, and specialist recommendations for your symptom profile.
        </p>
      </div>
    );
  }

  if (submissionStatus === 'recommendations' && structuredRecommendations) {
    return (
      <div className="w-full max-w-4xl mx-auto space-y-8 py-4">
        <div className="bg-card rounded-2xl border border-border shadow-lg p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">AI Symptom Assessment Complete</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Report ID: <span className="font-mono text-primary">{reportId}</span> • Generated with Gemini Clinical Engine
            </p>
          </div>

          {aiAnalysisRaw?.urgencyLevel && (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent border border-border text-xs font-semibold">
              <span>Urgency Status:</span>
              <span className={aiAnalysisRaw.urgencyLevel === 'Emergency' || aiAnalysisRaw.urgencyLevel === 'Urgent' ? 'text-red-500 font-bold' : 'text-emerald-500'}>
                {aiAnalysisRaw.urgencyLevel}
              </span>
              {aiAnalysisRaw.specialistRecommendation && (
                <span className="text-muted-foreground">• Recommended Specialist: <strong className="text-foreground">{aiAnalysisRaw.specialistRecommendation}</strong></span>
              )}
            </div>
          )}
        </div>

        <AIHealthRecommendationsStructuredDisplay recommendations={structuredRecommendations} />

        <div className="flex flex-wrap gap-4 justify-between items-center bg-card p-6 rounded-xl border border-border">
          <Button variant="outline" onClick={() => setSubmissionStatus('idle')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Check Other Symptoms
          </Button>
          <Button
            onClick={() => navigate('/patient/appointments/book')}
            className="bg-primary hover:bg-primary/90"
          >
            <Stethoscope className="mr-2 h-4 w-4" />
            Book Appointment with Specialist
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            AI Symptom Checker
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Describe your symptoms to receive instant clinical AI guidance and urgency assessment
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={handleCancel}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
        </Button>
      </div>

      {errorMessage && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      <div className="bg-card border border-border shadow-md rounded-2xl p-6">
        <SymptomCheckerForm
          patientContext={patientContext}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={submissionStatus === 'loading'}
        />
      </div>
    </div>
  );
};

export default PatientSymptomCheckerPage;
