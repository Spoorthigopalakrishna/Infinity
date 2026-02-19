/**
 * Step 2: Symptom Details Component
 * Collects severity, duration, and onset information for each selected symptom
 */

import React, { useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, ChevronDown, ChevronUp, User, Cake } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { getSymptomById } from '@/lib/symptomCheckerData';
import type { SymptomDetail, SeverityLevel, SymptomDuration, OnsetType } from '@/types/symptomChecker';

interface Step2Props {
  selectedSymptomIds: string[];
  symptomDetails: SymptomDetail[];
  onDetailsChange: (details: SymptomDetail[]) => void;
  age?: number;
  gender?: 'male' | 'female' | 'other';
  error?: string;
}

const Step2SymptomDetails: React.FC<Step2Props> = ({
  selectedSymptomIds,
  symptomDetails,
  onDetailsChange,
  age,
  gender,
  error,
}) => {
  const [expandedId, setExpandedId] = React.useState<string | null>(
    selectedSymptomIds[0] || null
  );

  const getDetailForSymptom = (symptomId: string): SymptomDetail | undefined => {
    return symptomDetails.find((d) => d.symptomId === symptomId);
  };

  const updateDetail = useCallback(
    (
      symptomId: string,
      updates: Partial<SymptomDetail>
    ) => {
      const existing = getDetailForSymptom(symptomId);
      const symptom = getSymptomById(symptomId);

      if (existing) {
        const updated = symptomDetails.map((d) =>
          d.symptomId === symptomId ? { ...d, ...updates } : d
        );
        onDetailsChange(updated);
      } else if (symptom) {
        const newDetail: SymptomDetail = {
          symptomId,
          symptomName: symptom.name,
          severity: 'mild',
          duration: '1-3 days',
          onsetType: 'sudden',
          ...updates,
        };
        onDetailsChange([...symptomDetails, newDetail]);
      }
    },
    [symptomDetails, onDetailsChange]
  );

  const getHasSevereSymptoms = (): boolean => {
    return symptomDetails.some((d) => d.severity === 'severe');
  };

  const hasSevere = getHasSevereSymptoms();

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="space-y-3">
        <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground">
          Tell us more about each symptom
        </h2>
        <p className="text-muted-foreground">
          For each symptom, provide details about severity, duration, and onset.
        </p>
      </div>

      {/* Patient Context - Age & Gender */}
      {(age !== undefined || gender) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-6 bg-gradient-to-r from-primary/10 to-secondary/10 border-2 border-primary/20 rounded-xl">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/20 rounded-lg">
              <Cake className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Age</p>
              <p className="text-lg font-semibold text-foreground">
                {age !== undefined ? `${age} years` : 'Not provided'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/20 rounded-lg">
              <User className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Gender</p>
              <p className="text-lg font-semibold text-foreground capitalize">
                {gender ? gender : 'Not provided'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <Alert className="border-2 border-destructive bg-destructive/5">
          <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0" />
          <AlertDescription className="text-destructive ml-3">
            {error}
          </AlertDescription>
        </Alert>
      )}

      {/* Severe Symptom Warning */}
      {hasSevere && (
        <Alert className="border-2 border-warning bg-warning/5">
          <AlertCircle className="h-5 w-5 text-warning flex-shrink-0" />
          <AlertDescription className="text-warning ml-3">
            <strong className="block mb-1">⚠️ Important:</strong> You've indicated severe symptoms.
            If you're experiencing a medical emergency, please call emergency services
            immediately rather than waiting for this form to be reviewed.
          </AlertDescription>
        </Alert>
      )}

      {/* Symptoms Accordion */}
      <div className="space-y-3">
        {selectedSymptomIds.map((symptomId) => {
          const symptom = getSymptomById(symptomId);
          const detail = getDetailForSymptom(symptomId);
          const isExpanded = expandedId === symptomId;

          if (symptomId === 'sym_custom') {
            return (
              <div key={symptomId} className="bg-primary/10 border-2 border-primary/30 rounded-lg p-4">
                <p className="text-sm font-semibold text-foreground">
                  Custom Symptom Details
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Please provide details in the additional notes section
                </p>
              </div>
            );
          }

          if (!symptom) return null;

          return (
            <div
              key={symptomId}
              className="border border-border/50 rounded-xl overflow-hidden bg-card hover:border-primary/50 transition-all"
            >
              {/* Header */}
              <button
                onClick={() =>
                  setExpandedId(isExpanded ? null : symptomId)
                }
                className="w-full flex items-center justify-between p-5 hover:bg-secondary/30 transition"
              >
                <div className="flex items-center gap-4 text-left flex-1">
                  <div className={`w-3 h-3 rounded-full flex-shrink-0 transition-colors ${
                    detail?.severity === 'severe' ? 'bg-warning' :
                    detail?.severity === 'moderate' ? 'bg-accent' :
                    'bg-primary'
                  }`} />
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground truncate">{symptom.name}</p>
                    {detail && (
                      <p className="text-sm text-muted-foreground mt-1">
                        <span className={detail.severity === 'severe' ? 'text-warning' :
                          detail.severity === 'moderate' ? 'text-accent' : 'text-primary'}>
                          {detail.severity.charAt(0).toUpperCase() + detail.severity.slice(1)}
                        </span>
                        {' '} • {detail.duration}
                      </p>
                    )}
                  </div>
                </div>
                {isExpanded ? (
                  <ChevronUp className="h-5 w-5 text-muted-foreground flex-shrink-0 ml-2" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-muted-foreground flex-shrink-0 ml-2" />
                )}
              </button>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="border-t border-border/50 p-6 bg-secondary/20 space-y-6">
                  {/* Severity */}
                  <div className="space-y-4">
                    <label className="block font-semibold text-foreground">
                      How severe is this symptom?
                    </label>
                    <RadioGroup
                      value={detail?.severity || 'mild'}
                      onValueChange={(value) =>
                        updateDetail(symptomId, { severity: value as SeverityLevel })
                      }
                    >
                      <div className="space-y-2">
                        {[
                          { value: 'mild', title: 'Mild', desc: 'Noticeable but not interfering with daily activities' },
                          { value: 'moderate', title: 'Moderate', desc: 'Uncomfortable and affecting some daily activities' },
                          { value: 'severe', title: 'Severe', desc: 'Significantly interfering with daily activities' }
                        ].map(opt => (
                          <div key={opt.value} className="flex items-start gap-3 p-3 rounded-lg bg-card border border-border/50 hover:border-primary/50 transition cursor-pointer">
                            <RadioGroupItem value={opt.value} id={`${symptomId}-${opt.value}`} className="mt-1" />
                            <Label
                              htmlFor={`${symptomId}-${opt.value}`}
                              className="cursor-pointer flex-1 min-w-0"
                            >
                              <span className="font-semibold text-foreground">{opt.title}</span>
                              <p className="text-sm text-muted-foreground mt-0.5">
                                {opt.desc}
                              </p>
                            </Label>
                          </div>
                        ))}
                      </div>
                    </RadioGroup>
                  </div>

                  {/* Duration */}
                  <div className="space-y-4">
                    <label className="block font-semibold text-foreground">
                      How long have you had this symptom?
                    </label>
                    <RadioGroup
                      value={detail?.duration || '1-3 days'}
                      onValueChange={(value) =>
                        updateDetail(symptomId, { duration: value as SymptomDuration })
                      }
                    >
                      <div className="space-y-2">
                        {(['< 24 hours', '1-3 days', '4-7 days', '1-2 weeks', '> 2 weeks'] as SymptomDuration[]).map(
                          (dur) => (
                            <div
                              key={dur}
                              className="flex items-center gap-3 p-3 rounded-lg bg-card border border-border/50 hover:border-primary/50 transition cursor-pointer"
                            >
                              <RadioGroupItem value={dur} id={`${symptomId}-${dur}`} />
                              <Label
                                htmlFor={`${symptomId}-${dur}`}
                                className="cursor-pointer flex-1 font-medium text-foreground"
                              >
                                {dur}
                              </Label>
                            </div>
                          )
                        )}
                      </div>
                    </RadioGroup>
                  </div>

                  {/* Onset Type */}
                  <div className="space-y-4">
                    <label className="block font-semibold text-foreground">
                      How did this symptom start?
                    </label>
                    <RadioGroup
                      value={detail?.onsetType || 'sudden'}
                      onValueChange={(value) =>
                        updateDetail(symptomId, { onsetType: value as OnsetType })
                      }
                    >
                      <div className="space-y-2">
                        {[
                          { value: 'sudden', title: 'Sudden', desc: 'Appeared quickly over hours or less' },
                          { value: 'gradual', title: 'Gradual', desc: 'Developed slowly over days or longer' }
                        ].map(opt => (
                          <div key={opt.value} className="flex items-start gap-3 p-3 rounded-lg bg-card border border-border/50 hover:border-primary/50 transition cursor-pointer">
                            <RadioGroupItem value={opt.value} id={`${symptomId}-${opt.value}`} className="mt-1" />
                            <Label
                              htmlFor={`${symptomId}-${opt.value}`}
                              className="cursor-pointer flex-1 min-w-0"
                            >
                              <span className="font-semibold text-foreground">{opt.title}</span>
                              <p className="text-sm text-muted-foreground mt-0.5">
                                {opt.desc}
                              </p>
                            </Label>
                          </div>
                        ))}
                      </div>
                    </RadioGroup>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Info Text */}
      <div className="bg-info/10 border-2 border-info/30 rounded-lg p-4">
        <p className="text-sm text-info font-medium">
          💡 <strong>Tip:</strong> Click on any symptom to expand it and provide details.
          All symptoms must have complete information before proceeding.
        </p>
      </div>
    </div>
  );
};

export default Step2SymptomDetails;
