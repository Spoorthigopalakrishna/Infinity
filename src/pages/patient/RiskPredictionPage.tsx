import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  Activity,
  Heart,
  Brain,
  ShieldCheck,
  AlertTriangle,
  Loader2,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  Flame,
} from 'lucide-react';
import riskService, { RiskPredictionResponse, RiskInputPayload } from '@/services/riskService';

export default function RiskPredictionPage() {
  const [formData, setFormData] = useState<RiskInputPayload>({
    age: 45,
    gender: 'male',
    bmi: 26.5,
    systolicBP: 132,
    diastolicBP: 84,
    cholesterol: 215,
    glucose: 105,
    smoking: 'never',
    physicalActivity: 'moderate',
    familyHistory: ['diabetes'],
    existingConditions: [],
  });

  const [isCalculating, setIsCalculating] = useState(false);
  const [result, setResult] = useState<RiskPredictionResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleInputChange = (field: keyof RiskInputPayload, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleToggleFamilyHistory = (item: string) => {
    setFormData((prev) => {
      const current = prev.familyHistory || [];
      const updated = current.includes(item)
        ? current.filter((i) => i !== item)
        : [...current, item];
      return { ...prev, familyHistory: updated };
    });
  };

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCalculating(true);
    setErrorMessage(null);

    try {
      const response = await riskService.predictRisk(formData);
      setResult(response);
    } catch (error: any) {
      console.error('Risk prediction error:', error);
      setErrorMessage(
        error.response?.data?.message ||
        'Failed to calculate risk score. Ensure backend server is running.'
      );
    } finally {
      setIsCalculating(false);
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'High': return 'text-red-500 border-red-500/30 bg-red-500/10';
      case 'Moderate': return 'text-amber-500 border-amber-500/30 bg-amber-500/10';
      default: return 'text-emerald-500 border-emerald-500/30 bg-emerald-500/10';
    }
  };

  const getProgressColor = (score: number) => {
    if (score >= 65) return 'bg-red-500';
    if (score >= 35) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-10">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-gradient-to-r from-emerald-900/40 via-teal-900/30 to-blue-900/40 p-6 rounded-2xl border border-emerald-500/20 shadow-lg">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="h-5 w-5 text-emerald-400" />
            <h1 className="text-2xl font-bold tracking-tight text-foreground">AI Disease Risk Prediction Engine</h1>
          </div>
          <p className="text-muted-foreground text-sm">
            Predict future health risks for Diabetes, Heart Disease, Hypertension & Stroke using biometric data and AI
          </p>
        </div>
        <Badge variant="outline" className="w-fit bg-emerald-500/10 text-emerald-400 border-emerald-500/30 px-3 py-1 text-xs">
          Predictive ML & Gemini Engine
        </Badge>
      </div>

      {errorMessage && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Calculation Error</AlertTitle>
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Biometrics Input Form */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="border-border shadow-md">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Biometric & Health Input
              </CardTitle>
              <CardDescription>Enter your health metrics for predictive analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCalculate} className="space-y-4">
                {/* Age & Gender */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs font-semibold">Age (years)</Label>
                    <Input
                      type="number"
                      value={formData.age}
                      onChange={(e) => handleInputChange('age', Number(e.target.value))}
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold">Gender</Label>
                    <select
                      value={formData.gender}
                      onChange={(e) => handleInputChange('gender', e.target.value)}
                      className="w-full mt-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                {/* BMI & Glucose */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs font-semibold">BMI (kg/m²)</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={formData.bmi}
                      onChange={(e) => handleInputChange('bmi', Number(e.target.value))}
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold">Fasting Glucose (mg/dL)</Label>
                    <Input
                      type="number"
                      value={formData.glucose}
                      onChange={(e) => handleInputChange('glucose', Number(e.target.value))}
                      className="mt-1"
                      required
                    />
                  </div>
                </div>

                {/* Blood Pressure */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs font-semibold">Systolic BP (mmHg)</Label>
                    <Input
                      type="number"
                      value={formData.systolicBP}
                      onChange={(e) => handleInputChange('systolicBP', Number(e.target.value))}
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold">Diastolic BP (mmHg)</Label>
                    <Input
                      type="number"
                      value={formData.diastolicBP}
                      onChange={(e) => handleInputChange('diastolicBP', Number(e.target.value))}
                      className="mt-1"
                      required
                    />
                  </div>
                </div>

                {/* Cholesterol */}
                <div>
                  <Label className="text-xs font-semibold">Total Cholesterol (mg/dL)</Label>
                  <Input
                    type="number"
                    value={formData.cholesterol}
                    onChange={(e) => handleInputChange('cholesterol', Number(e.target.value))}
                    className="mt-1"
                    required
                  />
                </div>

                {/* Smoking & Physical Activity */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs font-semibold">Smoking Status</Label>
                    <select
                      value={formData.smoking}
                      onChange={(e) => handleInputChange('smoking', e.target.value)}
                      className="w-full mt-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="never">Never</option>
                      <option value="former">Former</option>
                      <option value="current">Current</option>
                    </select>
                  </div>
                  <div>
                    <Label className="text-xs font-semibold">Physical Activity</Label>
                    <select
                      value={formData.physicalActivity}
                      onChange={(e) => handleInputChange('physicalActivity', e.target.value)}
                      className="w-full mt-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="sedentary">Sedentary</option>
                      <option value="light">Light</option>
                      <option value="moderate">Moderate</option>
                      <option value="vigorous">Vigorous</option>
                    </select>
                  </div>
                </div>

                {/* Family History */}
                <div>
                  <Label className="text-xs font-semibold mb-1.5 block">Family Medical History</Label>
                  <div className="flex flex-wrap gap-2">
                    {['diabetes', 'heart_disease', 'hypertension', 'stroke'].map((item) => {
                      const isSelected = formData.familyHistory?.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => handleToggleFamilyHistory(item)}
                          className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                            isSelected
                              ? 'bg-primary text-primary-foreground border-primary font-medium'
                              : 'bg-card border-border hover:bg-accent'
                          }`}
                        >
                          {item.replace('_', ' ')}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isCalculating}
                  className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-medium py-2.5 shadow-md mt-4"
                >
                  {isCalculating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Computing Risk Models...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Calculate Risk Scores
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Risk Gauges & AI Recommendations */}
        <div className="lg:col-span-7 space-y-6">
          {result ? (
            <div className="space-y-6 animate-in fade-in-50 duration-300">
              {/* Overall Health Score Card */}
              <Card className="border-border shadow-md overflow-hidden bg-gradient-to-r from-emerald-900/20 via-background to-teal-900/20">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Overall Health Rating</span>
                      <h2 className="text-2xl font-bold text-foreground mt-0.5">{result.aiInsights.healthCategory}</h2>
                      <p className="text-xs text-muted-foreground mt-1 max-w-md">{result.aiInsights.personalizedInsights}</p>
                    </div>
                    <div className="text-center p-4 rounded-2xl bg-card border border-border shadow-inner">
                      <div className="text-3xl font-extrabold text-emerald-500">{result.aiInsights.overallHealthScore}</div>
                      <div className="text-[10px] text-muted-foreground font-medium uppercase mt-0.5">/ 100 Health Score</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 4 Risk Gauges */}
              <div className="grid grid-cols-2 gap-4">
                {[
                  { title: 'Diabetes Risk', data: result.riskData.diabetes, icon: Flame },
                  { title: 'Heart Disease Risk', data: result.riskData.heart, icon: Heart },
                  { title: 'Hypertension Risk', data: result.riskData.hypertension, icon: Activity },
                  { title: 'Stroke Risk', data: result.riskData.stroke, icon: Brain },
                ].map((item, i) => (
                  <Card key={i} className="border-border shadow-sm">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-foreground">{item.title}</span>
                        <Badge variant="outline" className={`text-xs px-2 py-0.5 ${getRiskColor(item.data.level)}`}>
                          {item.data.level}
                        </Badge>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-2xl font-black text-foreground">{item.data.score}%</span>
                        <span className="text-[11px] text-muted-foreground">Estimated Probability</span>
                      </div>
                      <div className="w-full bg-accent/60 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 ${getProgressColor(item.data.score)}`}
                          style={{ width: `${item.data.score}%` }}
                        />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* AI Actionable Recommendations */}
              <Card className="border-border shadow-md">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    Personalized AI Prevention Plan
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  {/* Priorities */}
                  <div>
                    <h4 className="font-semibold text-xs text-primary uppercase tracking-wider mb-2">Top Action Priorities</h4>
                    <div className="space-y-1.5 pl-4 list-disc text-muted-foreground">
                      {result.aiInsights.topPriorities.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-foreground">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Lifestyle & Diet */}
                  <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border">
                    <div>
                      <h4 className="font-semibold text-xs text-primary uppercase tracking-wider mb-2">Diet Guidance</h4>
                      <ul className="space-y-1 text-xs text-muted-foreground pl-4 list-disc">
                        {result.aiInsights.dietRecommendations.map((d, i) => (
                          <li key={i}>{d}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-xs text-primary uppercase tracking-wider mb-2">Recommended Tests</h4>
                      <ul className="space-y-1 text-xs text-muted-foreground pl-4 list-disc">
                        {result.aiInsights.screeningTests.map((t, i) => (
                          <li key={i}>{t}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* 30 Day Plan */}
                  <div className="p-3.5 rounded-xl bg-accent/40 border border-border mt-3">
                    <span className="text-xs font-bold text-foreground block mb-1">30-Day Action Plan</span>
                    <p className="text-xs text-muted-foreground leading-relaxed">{result.aiInsights.nextSteps}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card className="border-border shadow-md border-dashed h-full min-h-[400px] flex items-center justify-center p-8 text-center bg-accent/10">
              <div className="max-w-md space-y-3">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto text-emerald-500">
                  <TrendingUp className="h-8 w-8" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">No Risk Assessment Run Yet</h3>
                <p className="text-sm text-muted-foreground">
                  Fill in your biometrics and health data on the left panel, then click "Calculate Risk Scores" to see your disease risk probabilities and AI prevention plan.
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
