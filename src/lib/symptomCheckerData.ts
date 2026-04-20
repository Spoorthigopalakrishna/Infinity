/**
 * Symptom definitions and predefined lists
 * Medical data for symptom checker form
 */

import { SymptomDefinition, ChronicCondition, AIHealthRecommendations, HealthRecommendation } from '@/types/symptomChecker';

/**
 * Comprehensive list of symptoms organized by category
 */
export const SYMPTOM_LIST: SymptomDefinition[] = [
  // Respiratory
  {
    id: 'sym_001',
    name: 'Cough',
    category: 'respiratory',
    description: 'Persistent coughing',
    relatedSymptoms: ['sym_002', 'sym_003'],
  },
  {
    id: 'sym_002',
    name: 'Shortness of Breath',
    category: 'respiratory',
    description: 'Difficulty breathing or feeling short of breath',
    relatedSymptoms: ['sym_001'],
  },
  {
    id: 'sym_003',
    name: 'Sore Throat',
    category: 'respiratory',
    description: 'Pain or scratchy feeling in the throat',
    relatedSymptoms: ['sym_001'],
  },
  {
    id: 'sym_004',
    name: 'Sneezing',
    category: 'respiratory',
    description: 'Repeated sneezing or nasal symptoms',
  },
  {
    id: 'sym_005',
    name: 'Runny/Congested Nose',
    category: 'respiratory',
    description: 'Nasal discharge or congestion',
    relatedSymptoms: ['sym_003', 'sym_004'],
  },

  // Digestive
  {
    id: 'sym_006',
    name: 'Nausea',
    category: 'digestive',
    description: 'Feeling sick to the stomach',
    relatedSymptoms: ['sym_007'],
  },
  {
    id: 'sym_007',
    name: 'Vomiting',
    category: 'digestive',
    description: 'Throwing up or retching',
    relatedSymptoms: ['sym_006'],
  },
  {
    id: 'sym_008',
    name: 'Diarrhea',
    category: 'digestive',
    description: 'Loose or frequent bowel movements',
    relatedSymptoms: ['sym_009'],
  },
  {
    id: 'sym_009',
    name: 'Constipation',
    category: 'digestive',
    description: 'Difficulty with bowel movements',
    relatedSymptoms: ['sym_008'],
  },
  {
    id: 'sym_010',
    name: 'Abdominal Pain',
    category: 'digestive',
    description: 'Stomach or belly pain',
    relatedSymptoms: ['sym_006', 'sym_007'],
  },
  {
    id: 'sym_011',
    name: 'Appetite Loss',
    category: 'digestive',
    description: 'Loss of appetite or not wanting to eat',
  },
  {
    id: 'sym_012',
    name: 'Indigestion',
    category: 'digestive',
    description: 'Heartburn or digestive discomfort',
  },

  // Neurological
  {
    id: 'sym_013',
    name: 'Headache',
    category: 'neurological',
    description: 'Pain or pressure in the head',
    relatedSymptoms: ['sym_014', 'sym_015'],
  },
  {
    id: 'sym_014',
    name: 'Dizziness',
    category: 'neurological',
    description: 'Feeling lightheaded or dizzy',
    relatedSymptoms: ['sym_013'],
  },
  {
    id: 'sym_015',
    name: 'Fatigue',
    category: 'neurological',
    description: 'Extreme tiredness or exhaustion',
  },
  {
    id: 'sym_016',
    name: 'Brain Fog',
    category: 'neurological',
    description: 'Difficulty concentrating or mental confusion',
  },
  {
    id: 'sym_017',
    name: 'Memory Issues',
    category: 'neurological',
    description: 'Difficulty remembering things',
    relatedSymptoms: ['sym_016'],
  },

  // Pain-related
  {
    id: 'sym_018',
    name: 'Back Pain',
    category: 'pain',
    description: 'Pain in the back area',
  },
  {
    id: 'sym_019',
    name: 'Joint Pain',
    category: 'pain',
    description: 'Pain in joints (knees, shoulders, etc.)',
  },
  {
    id: 'sym_020',
    name: 'Muscle Ache',
    category: 'pain',
    description: 'Soreness or pain in muscles',
    relatedSymptoms: ['sym_015'],
  },
  {
    id: 'sym_021',
    name: 'Chest Pain',
    category: 'pain',
    description: 'Discomfort or pain in the chest area',
  },

  // Fever/General
  {
    id: 'sym_022',
    name: 'Fever',
    category: 'fever',
    description: 'High body temperature',
    relatedSymptoms: ['sym_013', 'sym_015'],
  },
  {
    id: 'sym_023',
    name: 'Chills',
    category: 'fever',
    description: 'Feeling cold or shivering',
    relatedSymptoms: ['sym_022'],
  },
  {
    id: 'sym_024',
    name: 'Night Sweats',
    category: 'fever',
    description: 'Excessive sweating during sleep',
  },

  // Skin
  {
    id: 'sym_025',
    name: 'Rash',
    category: 'skin',
    description: 'Red or irritated skin',
  },
  {
    id: 'sym_026',
    name: 'Itching',
    category: 'skin',
    description: 'Persistent itching sensation',
    relatedSymptoms: ['sym_025'],
  },
  {
    id: 'sym_027',
    name: 'Acne',
    category: 'skin',
    description: 'Pimples or acne breakout',
  },

  // Eye
  {
    id: 'sym_028',
    name: 'Eye Pain',
    category: 'eye',
    description: 'Pain or discomfort in the eyes',
  },
  {
    id: 'sym_029',
    name: 'Blurred Vision',
    category: 'eye',
    description: 'Vision that is not clear',
    relatedSymptoms: ['sym_028'],
  },
  {
    id: 'sym_030',
    name: 'Eye Redness',
    category: 'eye',
    description: 'Red or irritated eyes',
  },

  // Ear
  {
    id: 'sym_031',
    name: 'Ear Pain',
    category: 'ear',
    description: 'Pain or discomfort in the ear',
  },
  {
    id: 'sym_032',
    name: 'Hearing Loss',
    category: 'ear',
    description: 'Decreased ability to hear',
  },

  // Mental
  {
    id: 'sym_033',
    name: 'Anxiety',
    category: 'mental',
    description: 'Feeling worried or anxious',
    relatedSymptoms: ['sym_034'],
  },
  {
    id: 'sym_034',
    name: 'Depression',
    category: 'mental',
    description: 'Feeling sad or depressed',
    relatedSymptoms: ['sym_033'],
  },
  {
    id: 'sym_035',
    name: 'Sleep Issues',
    category: 'mental',
    description: 'Trouble sleeping or insomnia',
  },

  // Other
  {
    id: 'sym_036',
    name: 'Other',
    category: 'other',
    description: 'Other symptoms not listed',
  },
];

/**
 * Symptom categories with display information
 */
export const SYMPTOM_CATEGORIES = {
  respiratory: { label: 'Respiratory', icon: '🫁', color: 'blue' },
  digestive: { label: 'Digestive', icon: '🤢', color: 'orange' },
  neurological: { label: 'Neurological', icon: '🧠', color: 'purple' },
  pain: { label: 'Pain', icon: '⚡', color: 'red' },
  fever: { label: 'Fever & Body', icon: '🌡️', color: 'red' },
  skin: { label: 'Skin', icon: '🩹', color: 'pink' },
  eye: { label: 'Eye', icon: '👁️', color: 'cyan' },
  ear: { label: 'Ear', icon: '👂', color: 'indigo' },
  mental: { label: 'Mental & Mood', icon: '😊', color: 'indigo' },
  other: { label: 'Other', icon: '❓', color: 'gray' },
};

/**
 * Chronic conditions list
 */
export const CHRONIC_CONDITIONS: ChronicCondition[] = [
  {
    id: 'cond_001',
    name: 'Diabetes',
    category: 'Metabolic',
  },
  {
    id: 'cond_002',
    name: 'Hypertension (High Blood Pressure)',
    category: 'Cardiovascular',
  },
  {
    id: 'cond_003',
    name: 'Asthma',
    category: 'Respiratory',
  },
  {
    id: 'cond_004',
    name: 'Heart Disease',
    category: 'Cardiovascular',
  },
  {
    id: 'cond_005',
    name: 'Arthritis',
    category: 'Musculoskeletal',
  },
  {
    id: 'cond_006',
    name: 'Kidney Disease',
    category: 'Renal',
  },
  {
    id: 'cond_007',
    name: 'Liver Disease',
    category: 'Hepatic',
  },
  {
    id: 'cond_008',
    name: 'COPD',
    category: 'Respiratory',
  },
  {
    id: 'cond_009',
    name: 'Thyroid Disorder',
    category: 'Endocrine',
  },
  {
    id: 'cond_010',
    name: 'Cancer History',
    category: 'Oncology',
  },
];

/**
 * Get symptoms by category
 */
export function getSymptomsByCategory(category: string): SymptomDefinition[] {
  return SYMPTOM_LIST.filter((symptom) => symptom.category === category);
}

/**
 * Get symptom by ID
 */
export function getSymptomById(id: string): SymptomDefinition | undefined {
  return SYMPTOM_LIST.find((symptom) => symptom.id === id);
}

/**
 * Search symptoms by name or description
 */
export function searchSymptoms(query: string): SymptomDefinition[] {
  const lowerQuery = query.toLowerCase();
  return SYMPTOM_LIST.filter(
    (symptom) =>
      symptom.name.toLowerCase().includes(lowerQuery) ||
      symptom.description?.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Get all unique symptom categories
 */
export function getAllCategories(): string[] {
  return Array.from(new Set(SYMPTOM_LIST.map((s) => s.category)));
}

/**
 * Generate AI Health Recommendations based on symptoms
 */
export function generateAIHealthRecommendations(
  symptoms: Array<{ symptomId: string; symptomName: string; severity: string; duration: string; onsetType: string }>,
  patientAge: number,
  patientGender: string,
  chronicConditions: string[] = [],
  notes: string = ''
): AIHealthRecommendations {
  const symptomNames = symptoms.map(s => s.symptomName.toLowerCase());
  const hasSevereSymptoms = symptoms.some(s => s.severity === 'severe');
  const hasRespiratorySymptoms = symptoms.some(s =>
    ['cough', 'shortness of breath', 'sore throat', 'sneezing', 'runny/congested nose'].some(symptom =>
      s.symptomName.toLowerCase().includes(symptom)
    )
  );
  const hasDigestiveSymptoms = symptoms.some(s =>
    ['nausea', 'vomiting', 'diarrhea', 'abdominal pain', 'constipation'].some(symptom =>
      s.symptomName.toLowerCase().includes(symptom)
    )
  );
  const hasPainSymptoms = symptoms.some(s =>
    s.symptomName.toLowerCase().includes('pain') ||
    ['headache', 'chest pain', 'joint pain', 'back pain'].some(symptom =>
      s.symptomName.toLowerCase().includes(symptom)
    )
  );

  let summary = '';
  const recommendations: HealthRecommendation[] = [];
  const preventive_tips: string[] = [];
  let warning = '';

  // Generate summary based on symptoms
  if (hasSevereSymptoms) {
    summary = 'Your symptoms appear to be severe. Please seek immediate medical attention and follow the recommendations below while awaiting your appointment.';
    warning = '⚠️ These symptoms may indicate a serious condition. Contact emergency services if symptoms worsen.';
  } else if (symptoms.length > 3) {
    summary = 'You\'re experiencing multiple symptoms. The recommendations below can help manage your condition while you prepare for your appointment.';
    warning = 'Monitor your symptoms closely and contact your doctor if they worsen.';
  } else {
    summary = 'Based on your reported symptoms, here are some wellness recommendations to support your health until your appointment.';
    warning = 'Continue monitoring your symptoms and follow up with your healthcare provider as scheduled.';
  }

  // Respiratory recommendations
  if (hasRespiratorySymptoms) {
    recommendations.push({
      title: 'Respiratory Care',
      description: 'Stay hydrated and consider using a humidifier to ease breathing discomfort.',
      icon: 'droplets'
    });
    preventive_tips.push('Avoid irritants like smoke and strong odors');
    preventive_tips.push('Use saline nasal sprays for congestion relief');
  }

  // Digestive recommendations
  if (hasDigestiveSymptoms) {
    recommendations.push({
      title: 'Digestive Health',
      description: 'Eat bland, easy-to-digest foods and stay hydrated to support your digestive system.',
      icon: 'utensils'
    });
    preventive_tips.push('Avoid spicy, fatty, or acidic foods temporarily');
    preventive_tips.push('Eat smaller, more frequent meals');
  }

  // Pain management
  if (hasPainSymptoms) {
    recommendations.push({
      title: 'Pain Management',
      description: 'Rest and use over-the-counter pain relief if appropriate, but consult your doctor first.',
      icon: 'activity'
    });
    preventive_tips.push('Apply warm or cold compresses as appropriate');
    preventive_tips.push('Maintain good posture to reduce strain');
  }

  // General wellness recommendations
  recommendations.push({
    title: 'Rest & Recovery',
    description: 'Get adequate rest and allow your body time to heal naturally.',
    icon: 'moon'
  });

  recommendations.push({
    title: 'Hydration',
    description: 'Drink plenty of water throughout the day to stay hydrated and support recovery.',
    icon: 'droplets'
  });

  // Age-specific recommendations
  if (patientAge > 65) {
    recommendations.push({
      title: 'Senior Care',
      description: 'Take extra precautions with mobility and have someone check on you regularly.',
      icon: 'shield'
    });
    preventive_tips.push('Ensure you have easy access to medications and emergency contacts');
  }

  // Chronic condition considerations
  if (chronicConditions.length > 0) {
    recommendations.push({
      title: 'Chronic Condition Management',
      description: 'Continue managing your chronic conditions as prescribed while addressing new symptoms.',
      icon: 'brain'
    });
  }

  // Additional preventive tips
  preventive_tips.push('Track your symptoms and note any changes');
  preventive_tips.push('Avoid self-medicating with unapproved treatments');
  preventive_tips.push('Prepare questions for your doctor about your symptoms');

  return {
    summary,
    recommendations,
    preventive_tips,
    warning
  };
}
