/**
 * AI Health Recommendation Service
 * Generates wellness guidance based on user symptoms and context
 */

import type {
  SymptomCheckerSubmission,
  AIHealthRecommendations,
  AIHealthRecommendationsStructured,
  HealthRecommendation,
  SymptomDetail
} from '@/types/symptomChecker';

/**
 * Generate AI-based health recommendations from symptom data
 */
export function generateHealthRecommendations(
  submission: SymptomCheckerSubmission
): AIHealthRecommendations {
  const { symptoms, age, gender, additionalInfo } = submission;

  // Analyze symptoms to determine focus areas
  const analysis = analyzeSymptoms(symptoms, age, gender);

  // Generate summary
  const summary = generateSummary(analysis, symptoms);

  // Generate recommendations
  const recommendations = generateRecommendations(analysis, age, gender);

  // Generate preventive tips
  const preventive_tips = generatePreventiveTips(analysis);

  // Generate warning
  const warning = generateWarning(analysis, symptoms);

  return {
    summary,
    recommendations,
    preventive_tips,
    warning
  };
}

/**
 * Analyze symptoms to identify key health areas
 */
function analyzeSymptoms(
  symptoms: SymptomDetail[],
  age: number,
  gender: string
): {
  hasFever: boolean;
  hasPain: boolean;
  hasRespiratory: boolean;
  hasDigestive: boolean;
  hasFatigue: boolean;
  hasSevere: boolean;
  symptomCount: number;
  categories: Set<string>;
} {
  const categories = new Set<string>();
  let hasFever = false;
  let hasPain = false;
  let hasRespiratory = false;
  let hasDigestive = false;
  let hasFatigue = false;
  let hasSevere = false;

  symptoms.forEach(symptom => {
    // Get symptom category from symptomId (simplified logic)
    const category = getSymptomCategory(symptom.symptomId);
    categories.add(category);

    if (category === 'fever') hasFever = true;
    if (category === 'pain') hasPain = true;
    if (category === 'respiratory') hasRespiratory = true;
    if (category === 'digestive') hasDigestive = true;
    if (symptom.symptomId.includes('fatigue') || symptom.symptomId.includes('tired')) hasFatigue = true;

    if (symptom.severity === 'severe') hasSevere = true;
  });

  return {
    hasFever,
    hasPain,
    hasRespiratory,
    hasDigestive,
    hasFatigue,
    hasSevere,
    symptomCount: symptoms.length,
    categories
  };
}

/**
 * Get symptom category from symptom ID (simplified mapping)
 */
function getSymptomCategory(symptomId: string): string {
  const categoryMap: Record<string, string> = {
    'fever': 'fever',
    'headache': 'pain',
    'stomach': 'digestive',
    'nausea': 'digestive',
    'cough': 'respiratory',
    'sore_throat': 'respiratory',
    'fatigue': 'fatigue',
    'body_ache': 'pain',
    'dizziness': 'neurological'
  };

  // Check if any key is in the symptomId
  for (const [key, category] of Object.entries(categoryMap)) {
    if (symptomId.includes(key)) return category;
  }

  return 'other';
}

/**
 * Generate a short summary of the user's condition
 */
function generateSummary(
  analysis: ReturnType<typeof analyzeSymptoms>,
  symptoms: SymptomDetail[]
): string {
  const { hasSevere, symptomCount, hasFever, hasRespiratory } = analysis;

  if (hasSevere) {
    return "You're experiencing some significant symptoms that may need attention.";
  }

  if (symptomCount > 3) {
    return "You're reporting multiple symptoms suggesting you may not be feeling your best.";
  }

  if (hasFever && hasRespiratory) {
    return "Your symptoms suggest you may be dealing with a common illness.";
  }

  if (symptomCount === 1) {
    return "You're experiencing a single symptom that could benefit from some wellness care.";
  }

  return "Your symptoms indicate you could benefit from some general wellness support.";
}

/**
 * Generate actionable recommendations based on analysis
 */
function generateRecommendations(
  analysis: ReturnType<typeof analyzeSymptoms>,
  age: number,
  gender: string
): HealthRecommendation[] {
  const recommendations: HealthRecommendation[] = [];

  // Always include hydration
  recommendations.push({
    title: "Hydration",
    description: "Drink at least 8 glasses of water daily to stay hydrated and support your body's recovery.",
    icon: "water"
  });

  // Rest recommendation
  if (analysis.hasFatigue || analysis.hasSevere) {
    recommendations.push({
      title: "Rest",
      description: "Ensure 7–9 hours of quality sleep nightly to help your body recover and rebuild.",
      icon: "sleep"
    });
  } else {
    recommendations.push({
      title: "Rest",
      description: "Prioritize adequate rest to support your overall wellness and recovery.",
      icon: "sleep"
    });
  }

  // Nutrition based on symptoms
  if (analysis.hasDigestive) {
    recommendations.push({
      title: "Nutrition",
      description: "Focus on bland, easy-to-digest foods like toast, rice, and bananas. Avoid spicy or fatty foods.",
      icon: "utensils"
    });
  } else {
    recommendations.push({
      title: "Nutrition",
      description: "Maintain a balanced diet with plenty of fruits, vegetables, and lean proteins.",
      icon: "utensils"
    });
  }

  // Exercise based on condition
  if (analysis.hasSevere || analysis.hasPain) {
    recommendations.push({
      title: "Light Activity",
      description: "Take short, gentle walks if you feel up to it, but listen to your body and rest when needed.",
      icon: "activity"
    });
  } else {
    recommendations.push({
      title: "Exercise",
      description: "Engage in moderate physical activity like walking or yoga for 20-30 minutes daily.",
      icon: "activity"
    });
  }

  // Stress management
  recommendations.push({
    title: "Stress Management",
    description: "Practice deep breathing or meditation for 5-10 minutes daily to reduce stress and support healing.",
    icon: "brain"
  });

  return recommendations;
}

/**
 * Generate preventive health tips
 */
function generatePreventiveTips(analysis: ReturnType<typeof analyzeSymptoms>): string[] {
  const tips: string[] = [];

  tips.push("Wash your hands frequently and maintain good hygiene practices");

  if (analysis.hasRespiratory) {
    tips.push("Use a humidifier to keep air moist and avoid irritants like smoke");
  }

  if (analysis.hasFever) {
    tips.push("Monitor your temperature and avoid contact with others if you have a contagious illness");
  }

  tips.push("Stay warm and dress appropriately for the weather");

  if (analysis.hasDigestive) {
    tips.push("Eat smaller, more frequent meals to ease digestion");
  }

  tips.push("Maintain a consistent daily routine to support your body's natural rhythms");

  return tips;
}

/**
 * Generate appropriate warning message
 */
function generateWarning(
  analysis: ReturnType<typeof analyzeSymptoms>,
  symptoms: SymptomDetail[]
): string {
  if (analysis.hasSevere) {
    return "Your symptoms appear significant. If they worsen or persist, please consult a healthcare professional promptly.";
  }

  if (analysis.symptomCount > 3) {
    return "With multiple symptoms present, consider consulting a healthcare professional if they don't improve within 24-48 hours.";
  }

  return "If your symptoms persist beyond 2-3 days or worsen, please consult a healthcare professional.";
}

/**
 * Convert existing AIHealthRecommendations model to UI-friendly structured format
 */
export function mapAIRecommendationsToStructured(
  ai: AIHealthRecommendations
): AIHealthRecommendationsStructured {
  return {
    summary: ai.summary || 'No summary available at this time.',
    recommendations:
      ai.recommendations?.map((rec) => `${rec.title}: ${rec.description}`) || [],
    lifestyle_changes: ai.preventive_tips || [],
    when_to_consult_doctor:
      ai.warning ||
      'If symptoms worsen, seek medical advice from a qualified provider.',
  };
}
