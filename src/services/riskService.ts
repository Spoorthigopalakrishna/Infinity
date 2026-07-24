import api from '@/lib/api';

export interface RiskInputPayload {
  age: number;
  gender: 'male' | 'female' | 'other';
  bmi: number;
  systolicBP: number;
  diastolicBP: number;
  cholesterol: number;
  glucose: number;
  smoking: 'never' | 'former' | 'current';
  physicalActivity: 'sedentary' | 'light' | 'moderate' | 'vigorous';
  familyHistory?: string[];
  existingConditions?: string[];
}

export interface RiskCategoryResult {
  score: number;
  level: 'Low' | 'Moderate' | 'High';
}

export interface AIHealthInsights {
  overallHealthScore: number;
  healthCategory: 'Excellent' | 'Good' | 'Fair' | 'At Risk' | 'Critical';
  personalizedInsights: string;
  topPriorities: string[];
  dietRecommendations: string[];
  exerciseRecommendations: string[];
  screeningTests: string[];
  lifestyleChanges: string[];
  nextSteps: string;
}

export interface RiskPredictionResponse {
  assessmentId: string;
  riskData: {
    diabetes: RiskCategoryResult;
    heart: RiskCategoryResult;
    hypertension: RiskCategoryResult;
    stroke: RiskCategoryResult;
  };
  aiInsights: AIHealthInsights;
}

export const riskService = {
  async predictRisk(payload: RiskInputPayload): Promise<RiskPredictionResponse> {
    const response = await api.post<RiskPredictionResponse>('/ai/risk', payload);
    return response.data;
  },
};

export default riskService;
