/**
 * AI Health Recommendation Service
 * Connects to the Node.js/Gemini backend API for symptom analysis
 */

import api from '@/lib/api';
import type {
  SymptomCheckerSubmission,
  AIHealthRecommendations,
  AIHealthRecommendationsStructured,
  SymptomDetail
} from '@/types/symptomChecker';

export interface AISymptomCheckResponse {
  reportId: string;
  analysis: {
    summary: string;
    potentialConditions?: Array<{ name: string; probability: string; description: string }>;
    urgencyLevel?: string;
    urgencyExplanation?: string;
    specialistRecommendation?: string;
    recommendations?: string[];
    lifestyle_changes?: string[];
    when_to_consult_doctor?: string;
    redFlags?: string[];
    disclaimer?: string;
  };
}

/**
 * Send symptom check request to backend AI service
 */
export async function generateAIHealthRecommendations(
  submission: SymptomCheckerSubmission
): Promise<AISymptomCheckResponse> {
  try {
    const response = await api.post<AISymptomCheckResponse>('/ai/symptom-check', submission);
    return response.data;
  } catch (error) {
    console.warn('Backend AI symptom check failed, falling back to local processing:', error);
    // Fallback if backend API is not responding
    const fallbackRecs = generateHealthRecommendations(submission);
    const structured = mapAIRecommendationsToStructured(fallbackRecs);

    return {
      reportId: `fallback_${Date.now()}`,
      analysis: {
        summary: structured.summary,
        recommendations: structured.recommendations,
        lifestyle_changes: structured.lifestyle_changes,
        when_to_consult_doctor: structured.when_to_consult_doctor,
        urgencyLevel: submission.hasSevereSymptoms ? 'Urgent' : 'Routine',
        specialistRecommendation: 'General Physician',
        disclaimer: 'Fallback local analysis. Connect Gemini API for full clinical AI assessment.'
      }
    };
  }
}

/**
 * Fallback local generator
 */
export function generateHealthRecommendations(
  submission: SymptomCheckerSubmission
): AIHealthRecommendations {
  const { symptoms, age, gender } = submission;
  const analysis = analyzeSymptoms(symptoms, age, gender);

  return {
    summary: generateSummary(analysis, symptoms),
    recommendations: generateRecommendations(analysis),
    preventive_tips: generatePreventiveTips(analysis),
    warning: generateWarning(analysis)
  };
}

function analyzeSymptoms(symptoms: SymptomDetail[], age: number, gender: string) {
  let hasFever = false, hasPain = false, hasRespiratory = false, hasDigestive = false, hasFatigue = false, hasSevere = false;

  symptoms.forEach(s => {
    const id = s.symptomId.toLowerCase();
    if (id.includes('fever')) hasFever = true;
    if (id.includes('pain') || id.includes('headache')) hasPain = true;
    if (id.includes('cough') || id.includes('throat') || id.includes('breath')) hasRespiratory = true;
    if (id.includes('nausea') || id.includes('stomach') || id.includes('vomit')) hasDigestive = true;
    if (id.includes('fatigue') || id.includes('tired')) hasFatigue = true;
    if (s.severity === 'severe') hasSevere = true;
  });

  return { hasFever, hasPain, hasRespiratory, hasDigestive, hasFatigue, hasSevere, symptomCount: symptoms.length };
}

function generateSummary(analysis: ReturnType<typeof analyzeSymptoms>, symptoms: SymptomDetail[]): string {
  if (analysis.hasSevere) return "You are reporting severe symptoms that warrant prompt medical review.";
  if (analysis.symptomCount > 3) return "You are reporting multiple symptoms suggesting a systemic issue.";
  return "Your symptom report has been processed for general guidance.";
}

function generateRecommendations(analysis: ReturnType<typeof analyzeSymptoms>) {
  return [
    { title: "Hydration", description: "Drink 8-10 glasses of water daily to support body recovery.", icon: "water" },
    { title: "Rest", description: "Get 7-9 hours of restful sleep to aid healing.", icon: "sleep" },
    { title: "Nutrition", description: "Eat light, balanced meals rich in vitamins and protein.", icon: "utensils" }
  ];
}

function generatePreventiveTips(analysis: ReturnType<typeof analyzeSymptoms>): string[] {
  return [
    "Practice frequent hand hygiene with soap and water",
    "Monitor your symptoms twice daily",
    "Keep a log of any changes in severity"
  ];
}

function generateWarning(analysis: ReturnType<typeof analyzeSymptoms>): string {
  return analysis.hasSevere
    ? "Please seek immediate care if you experience shortness of breath, chest pain, or high fever."
    : "Consult a doctor if symptoms persist beyond 48 hours.";
}

export function mapAIRecommendationsToStructured(
  ai: AIHealthRecommendations
): AIHealthRecommendationsStructured {
  return {
    summary: ai.summary || 'No summary available.',
    recommendations: ai.recommendations?.map(r => `${r.title}: ${r.description}`) || [],
    lifestyle_changes: ai.preventive_tips || [],
    when_to_consult_doctor: ai.warning || 'Seek care if symptoms worsen.'
  };
}
