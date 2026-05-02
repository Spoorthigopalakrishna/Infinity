export interface PatientData {
  age: number;
  gender: string;
  conditions: string[];
  symptoms: string[];
  medications: string[];
  notes: string;
}

export interface Recommendation {
  title: string;
  items: string[];
}

export interface HealthRecommendations {
  summary: string;
  recommendations: Recommendation[];
  alerts: string[];
  next_steps: string[];
}

export function generateHealthRecommendations(data: PatientData): HealthRecommendations {
  const { age, gender, conditions, symptoms, medications, notes } = data;

  const summary = "Based on your recent appointment, here are some personalized recommendations to support your health.";
  const recommendations: Recommendation[] = [];
  const alerts: string[] = [];
  const next_steps: string[] = [];

  // Lifestyle improvements
  const dietItems: string[] = [];
  const exerciseItems: string[] = [];
  const sleepItems: string[] = [];

  // Preventive measures
  const preventiveItems: string[] = [];

  // Risk warnings
  if (age > 65) {
    alerts.push("As you are over 65, consider discussing fall prevention with your doctor.");
  }
  if (conditions.includes("hypertension")) {
    alerts.push("Monitor your blood pressure regularly and follow your medication schedule.");
  }
  if (conditions.includes("diabetes")) {
    alerts.push("Check your blood sugar levels as advised by your healthcare provider.");
  }

  // Diet recommendations
  if (conditions.includes("diabetes")) {
    dietItems.push("Focus on low-sugar foods like vegetables and whole grains.");
    dietItems.push("Limit processed foods and sugary drinks.");
  } else {
    dietItems.push("Eat a balanced diet with plenty of fruits and vegetables.");
  }
  if (age > 50) {
    dietItems.push("Include calcium-rich foods for bone health.");
  }
  if (symptoms.includes("fatigue")) {
    dietItems.push("Stay hydrated and eat iron-rich foods if needed.");
  }

  // Exercise
  if (age < 30) {
    exerciseItems.push("Aim for 150 minutes of moderate exercise per week.");
  } else if (age < 65) {
    exerciseItems.push("Include strength training twice a week.");
  } else {
    exerciseItems.push("Try low-impact activities like walking or swimming.");
  }
  if (conditions.includes("arthritis")) {
    exerciseItems.push("Consult a physical therapist for joint-friendly exercises.");
  }

  // Sleep
  sleepItems.push("Aim for 7-9 hours of sleep per night.");
  if (symptoms.includes("insomnia")) {
    sleepItems.push("Establish a regular bedtime routine.");
  }

  // Preventive
  preventiveItems.push("Schedule regular health check-ups.");
  if (age > 40) {
    preventiveItems.push("Get screened for common conditions based on your age.");
  }
  if (gender === "female" && age > 40) {
    preventiveItems.push("Consider mammograms as recommended.");
  }
  if (gender === "male" && age > 50) {
    preventiveItems.push("Discuss prostate health with your doctor.");
  }

  // Next steps
  next_steps.push("Follow up with your doctor in the recommended timeframe.");
  next_steps.push("Track your symptoms and any side effects from medications.");
  if (medications.length > 0) {
    next_steps.push("Take medications as prescribed and report any issues.");
  }

  // Build recommendations array
  if (dietItems.length > 0) {
    recommendations.push({ title: "Diet", items: dietItems });
  }
  if (exerciseItems.length > 0) {
    recommendations.push({ title: "Exercise", items: exerciseItems });
  }
  if (sleepItems.length > 0) {
    recommendations.push({ title: "Sleep", items: sleepItems });
  }
  if (preventiveItems.length > 0) {
    recommendations.push({ title: "Preventive Health", items: preventiveItems });
  }

  return {
    summary,
    recommendations,
    alerts,
    next_steps,
  };
}