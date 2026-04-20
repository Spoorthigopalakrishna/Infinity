import React from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, AlertTriangle, Heart, Stethoscope, ShieldCheck } from 'lucide-react';
import type { AIHealthRecommendationsStructured } from '@/types/symptomChecker';

interface AIHealthRecommendationsStructuredDisplayProps {
  data?: AIHealthRecommendationsStructured | null;
  isLoading: boolean;
  errorMessage?: string | null;
  onProceed: () => void;
  onBack: () => void;
}

const AIHealthRecommendationsStructuredDisplay: React.FC<AIHealthRecommendationsStructuredDisplayProps> = ({
  data,
  isLoading,
  errorMessage,
  onProceed,
  onBack,
}) => {
  if (isLoading) {
    return (
      <div className="min-h-[320px] flex flex-col items-center justify-center rounded-xl bg-white p-8 shadow-lg">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary/20 border-t-primary" />
        <p className="mt-4 text-base text-muted-foreground">Analyzing your symptoms and generating personalized recommendations...</p>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <Alert variant="destructive" className="mb-4">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>{errorMessage}</AlertDescription>
      </Alert>
    );
  }

  if (!data) {
    return (
      <div className="rounded-xl bg-white p-8 shadow-lg">
        <p className="text-lg font-semibold text-gray-900">No Health Recommendation Data Available</p>
        <p className="text-sm text-muted-foreground mt-2">
          We couldn’t retrieve recommendations from the backend. You can try submitting the symptom checker again.
        </p>
        <div className="mt-6 flex gap-3">
          <Button variant="outline" onClick={onBack}>Back to Symptom Checker</Button>
          <Button onClick={onProceed}>Proceed to Book Appointment</Button>
        </div>
      </div>
    );
  }

  const {
    summary,
    recommendations,
    lifestyle_changes,
    when_to_consult_doctor,
  } = data;

  return (
    <div className="space-y-6">
      <Card className="border-l-4 border-primary">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl font-bold">
            <ShieldCheck className="h-5 w-5 text-primary" />
            Your Health Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-slate-50 p-4 border border-slate-200">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-800">
              <Heart className="h-4 w-4 text-emerald-500" />
              Summary
            </h3>
            <p className="text-sm text-slate-700 mt-2 leading-relaxed">{summary || 'No summary is available at this time.'}</p>
          </div>

          <div className="space-y-3">
            <h4 className="text-lg font-semibold text-slate-900">Recommended Actions</h4>
            {recommendations && recommendations.length > 0 ? (
              <ul className="space-y-2">
                {recommendations.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3 bg-white rounded-lg p-3 border border-slate-200">
                    <span className="mt-1 h-2.5 w-2.5 rounded-full bg-primary" />
                    <span className="text-sm text-slate-700">{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No specific recommendations are available.</p>
            )}
          </div>

          <div className="space-y-3">
            <h4 className="text-lg font-semibold text-slate-900">Lifestyle Changes</h4>
            {lifestyle_changes && lifestyle_changes.length > 0 ? (
              <ul className="space-y-2">
                {lifestyle_changes.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 bg-white rounded-lg p-3 border border-slate-200"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-1" />
                    <span className="text-sm text-slate-700">{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No lifestyle changes were suggested.</p>
            )}
          </div>

          <div className="rounded-lg border border-warning/30 bg-warning/5 p-4">
            <h4 className="flex items-center gap-2 text-lg font-semibold text-warning-800">
              <AlertTriangle className="h-4 w-4" />
              When to consult a doctor
            </h4>
            <p className="text-sm text-warning-900 mt-2">
              {when_to_consult_doctor || 'If you are unsure or symptoms worsen, please consult your healthcare provider.'}
            </p>
          </div>

          <p className="text-xs text-muted-foreground">
            This information is not a medical diagnosis. Always consult a qualified healthcare professional for any medical concerns.
          </p>
        </CardContent>
      </Card>

      <div className="flex flex-col sm:flex-row gap-3 sm:justify-end">
        <Button variant="outline" onClick={onBack} className="w-full sm:w-auto">
          Back to Symptom Checker
        </Button>
        <Button onClick={onProceed} className="w-full sm:w-auto">
          Proceed to Book Appointment
        </Button>
      </div>
    </div>
  );
};

export default AIHealthRecommendationsStructuredDisplay;
