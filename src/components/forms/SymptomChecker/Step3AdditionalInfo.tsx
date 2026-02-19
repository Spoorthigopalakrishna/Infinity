/**
 * Step 3: Additional Information Component
 * Collects travel history, chronic conditions, medications, and free-text notes
 */

import React, { useCallback } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, CheckCircle2, User, Cake } from 'lucide-react';
import { CHRONIC_CONDITIONS } from '@/lib/symptomCheckerData';
import type { AdditionalInfo } from '@/types/symptomChecker';

interface Step3Props {
  additionalInfo: Partial<AdditionalInfo>;
  onInfoChange: (info: Partial<AdditionalInfo>) => void;
  gender?: 'male' | 'female' | 'other';
  age?: number;
  pregnancyStatus?: 'yes' | 'no' | 'unknown';
  error?: string;
}

const Step3AdditionalInfo: React.FC<Step3Props> = ({
  additionalInfo,
  onInfoChange,
  gender,
  age,
  pregnancyStatus,
  error,
}) => {
  const handleNotesChange = useCallback(
    (value: string) => {
      onInfoChange({
        ...additionalInfo,
        notes: value.substring(0, 500),
      });
    },
    [additionalInfo, onInfoChange]
  );

  const handleTravelChange = useCallback(
    (value: boolean) => {
      onInfoChange({
        ...additionalInfo,
        recentTravel: value,
      });
    },
    [additionalInfo, onInfoChange]
  );

  const handleConditionToggle = useCallback(
    (conditionId: string) => {
      const currentConditions = additionalInfo.chronicConditions || [];
      const newConditions = currentConditions.includes(conditionId)
        ? currentConditions.filter((id) => id !== conditionId)
        : [...currentConditions, conditionId];
      onInfoChange({
        ...additionalInfo,
        chronicConditions: newConditions,
      });
    },
    [additionalInfo, onInfoChange]
  );

  const handleMedicationsChange = useCallback(
    (value: string) => {
      onInfoChange({
        ...additionalInfo,
        currentMedications: value,
      });
    },
    [additionalInfo, onInfoChange]
  );

  const handlePregnancyChange = useCallback(
    (value: string) => {
      onInfoChange({
        ...additionalInfo,
        pregnancyStatus: value as 'yes' | 'no' | 'unknown',
      });
    },
    [additionalInfo, onInfoChange]
  );

  const notesLength = (additionalInfo.notes || '').length;
  const chronicConditions = CHRONIC_CONDITIONS;

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="space-y-3">
        <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground">
          Additional Information
        </h2>
        <p className="text-muted-foreground">
          Help us better understand your health context. All fields are optional.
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

      {/* Pregnancy Status - Only for female patients */}
      {gender === 'female' && (
        <div className="space-y-4 p-6 bg-purple-500/10 border-2 border-purple-500/30 rounded-xl">
          <label className="block font-semibold text-foreground">
            Pregnancy Status
          </label>
          <p className="text-sm text-muted-foreground">
            This helps us provide appropriate recommendations.
          </p>
          <RadioGroup
            value={pregnancyStatus || 'unknown'}
            onValueChange={handlePregnancyChange}
          >
            <div className="space-y-2">
              {[
                { value: 'yes', label: 'Yes, I am pregnant' },
                { value: 'no', label: 'No, I am not pregnant' },
                { value: 'unknown', label: 'I prefer not to say' }
              ].map(opt => (
                <div key={opt.value} className="flex items-center gap-3 p-3 rounded-lg bg-card/50 border border-border/30 hover:border-primary/50 transition cursor-pointer">
                  <RadioGroupItem value={opt.value} id={`pregnancy-${opt.value}`} />
                  <Label htmlFor={`pregnancy-${opt.value}`} className="cursor-pointer flex-1 font-medium text-foreground">
                    {opt.label}
                  </Label>
                </div>
              ))}
            </div>
          </RadioGroup>
        </div>
      )}

      {/* Recent Travel */}
      <div className="space-y-4 p-6 bg-card border border-border/50 rounded-xl">
        <label className="block font-semibold text-foreground">
          Recent Travel
        </label>
        <p className="text-sm text-muted-foreground">
          Have you traveled outside your usual area in the past 2 weeks?
        </p>
        <RadioGroup
          value={additionalInfo.recentTravel ? 'yes' : 'no'}
          onValueChange={(value) => handleTravelChange(value === 'yes')}
        >
          <div className="space-y-2">
            {[
              { value: 'yes', label: 'Yes, I have traveled recently' },
              { value: 'no', label: 'No, I have not traveled recently' }
            ].map(opt => (
              <div key={opt.value} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30 border border-border/30 hover:border-primary/50 transition cursor-pointer">
                <RadioGroupItem value={opt.value} id={`travel-${opt.value}`} />
                <Label htmlFor={`travel-${opt.value}`} className="cursor-pointer flex-1 font-medium text-foreground">
                  {opt.label}
                </Label>
              </div>
            ))}
          </div>
        </RadioGroup>
      </div>

      {/* Chronic Conditions */}
      <div className="space-y-4 p-6 bg-card border border-border/50 rounded-xl">
        <label className="block font-semibold text-foreground">
          Existing Chronic Conditions
        </label>
        <p className="text-sm text-muted-foreground mb-2">
          Select any chronic conditions you have been diagnosed with.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-2">
          {chronicConditions.map((condition) => (
            <label
              key={condition.id}
              className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30 border border-border/30 hover:border-primary/50 transition cursor-pointer"
            >
              <Checkbox
                checked={
                  additionalInfo.chronicConditions?.includes(condition.id) || false
                }
                onCheckedChange={() => handleConditionToggle(condition.id)}
                className="flex-shrink-0"
              />
              <span className="text-sm font-medium text-foreground">
                {condition.name}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Current Medications */}
      <div className="space-y-4 p-6 bg-card border border-border/50 rounded-xl">
        <label htmlFor="medications" className="block font-semibold text-foreground">
          Current Medications
        </label>
        <p className="text-sm text-muted-foreground">
          List any medications you are currently taking. Include dosages if possible.
        </p>
        <Textarea
          id="medications"
          placeholder="E.g., Aspirin 100mg daily, Lisinopril 10mg once daily..."
          value={additionalInfo.currentMedications || ''}
          onChange={(e) => handleMedicationsChange(e.target.value)}
          className="input-medical min-h-20 resize-none"
        />
        <p className="text-xs text-muted-foreground">
          💡 Tip: Separate multiple medications with commas or line breaks.
        </p>
      </div>

      {/* Additional Notes */}
      <div className="space-y-4 p-6 bg-card border border-border/50 rounded-xl">
        <label htmlFor="notes" className="block font-semibold text-foreground">
          Additional Notes
        </label>
        <p className="text-sm text-muted-foreground">
          Any other information that might be relevant to your symptoms?
        </p>
        <Textarea
          id="notes"
          placeholder="Share any other symptoms or context that might help with diagnosis..."
          value={additionalInfo.notes || ''}
          onChange={(e) => handleNotesChange(e.target.value)}
          maxLength={500}
          className="input-medical min-h-24 resize-none"
        />
        <div className="flex justify-between items-center text-xs text-muted-foreground">
          <span>Be specific and concise to help your healthcare provider.</span>
          <span className="font-semibold">
            {notesLength}/500
          </span>
        </div>
      </div>

      {/* Privacy Notice */}
      <Alert className="border-2 border-info/30 bg-info/5">
        <AlertCircle className="h-5 w-5 text-info flex-shrink-0" />
        <AlertDescription className="text-info ml-3">
          <strong className="block mb-1">🔒 Privacy:</strong> Your health information is encrypted and stored
          securely. It will only be accessed by authorized healthcare providers.
        </AlertDescription>
      </Alert>

      {/* Summary of Information */}
      <div className="bg-success/10 border-2 border-success/30 rounded-xl p-4">
        <p className="text-sm font-semibold text-success flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
          We've gathered comprehensive health information. Continue to review and submit your symptom report.
        </p>
      </div>
    </div>
  );
};

export default Step3AdditionalInfo;
