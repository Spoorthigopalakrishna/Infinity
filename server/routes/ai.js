const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { authenticateToken } = require('../middleware/auth');
const { getDb } = require('../db/database');

// ─── Gemini AI Setup ────────────────────────────────────────────────────────

function getModel(modelName = 'gemini-1.5-flash') {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY not set. Get a free key at https://aistudio.google.com/app/apikey');
  }
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  return genAI.getGenerativeModel({ model: modelName });
}

function cleanJSON(text) {
  return text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
}

// ─── File Upload Setup ───────────────────────────────────────────────────────

const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (req, file, cb) => cb(null, `${Date.now()}-${uuidv4()}${path.extname(file.originalname)}`),
});
const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp'];
    allowed.includes(file.mimetype) ? cb(null, true) : cb(new Error('Only image files are allowed'));
  },
});

// ─── Routes ─────────────────────────────────────────────────────────────────

/**
 * POST /api/ai/symptom-check
 * Analyze patient symptoms using Gemini and return structured medical assessment
 */
router.post('/symptom-check', authenticateToken, async (req, res) => {
  try {
    const { symptoms = [], age, gender, additionalInfo = {}, patientId } = req.body;

    const symptomsText = symptoms.length > 0
      ? symptoms.map(s => `  • ${s.symptomName} — Severity: ${s.severity}, Duration: ${s.duration}, Onset: ${s.onsetType}`).join('\n')
      : '  • No specific symptoms listed';

    const prompt = `You are a medical AI assistant at Infinity Medical. Analyze the following patient symptoms and provide a thorough medical assessment.

PATIENT PROFILE:
- Age: ${age} years
- Gender: ${gender}
- Chronic Conditions: ${additionalInfo.chronicConditions?.join(', ') || 'None reported'}
- Current Medications: ${additionalInfo.currentMedications || 'None'}
- Recent Travel: ${additionalInfo.recentTravel ? 'Yes' : 'No'}
- Additional Notes: ${additionalInfo.notes || 'None'}

REPORTED SYMPTOMS:
${symptomsText}

Respond ONLY with valid JSON matching this exact structure:
{
  "summary": "A clear, empathetic 2–3 sentence overview of the symptom presentation",
  "potentialConditions": [
    {"name": "Condition name", "probability": "High", "description": "Why this matches the symptoms"}
  ],
  "urgencyLevel": "Routine",
  "urgencyExplanation": "Explanation of urgency level",
  "specialistRecommendation": "Type of specialist (e.g., General Physician, Cardiologist)",
  "recommendations": ["Action 1", "Action 2", "Action 3"],
  "lifestyle_changes": ["Change 1", "Change 2"],
  "when_to_consult_doctor": "Specific guidance on when to seek care",
  "redFlags": ["Warning symptom 1 that needs immediate attention"],
  "disclaimer": "This AI analysis is for informational purposes only. Always consult a qualified healthcare professional."
}

urgencyLevel must be one of: Emergency, Urgent, Moderate, Routine
probability must be one of: High, Medium, Low`;

    const model = getModel();
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    let analysis;
    try {
      analysis = JSON.parse(cleanJSON(text));
    } catch {
      analysis = {
        summary: "Your symptoms have been noted. Please consult a healthcare professional for a proper evaluation.",
        potentialConditions: [],
        urgencyLevel: 'Moderate',
        urgencyExplanation: 'Multiple symptoms reported — professional assessment recommended.',
        specialistRecommendation: 'General Physician',
        recommendations: ['Consult a doctor as soon as convenient', 'Monitor your symptoms', 'Stay hydrated and rest'],
        lifestyle_changes: ['Maintain a balanced diet', 'Get adequate sleep'],
        when_to_consult_doctor: 'If symptoms persist or worsen within 24–48 hours.',
        redFlags: [],
        disclaimer: 'This AI analysis is for informational purposes only.',
      };
    }

    // Persist report
    const db = getDb();
    const reportId = uuidv4();
    db.prepare('INSERT INTO symptom_reports (id, patientId, symptoms, aiAnalysis) VALUES (?, ?, ?, ?)').run(
      reportId, patientId || req.user.userId, JSON.stringify(symptoms), JSON.stringify(analysis)
    );

    res.json({ reportId, analysis });
  } catch (error) {
    console.error('Symptom check error:', error.message);
    if (error.message.includes('GEMINI_API_KEY')) {
      return res.status(503).json({ message: '⚠️ AI service not configured. Please add GEMINI_API_KEY to server/.env' });
    }
    res.status(500).json({ message: 'AI analysis failed. Please try again.' });
  }
});

/**
 * GET /api/ai/chat-history
 * Fetch the last 50 chat messages for the authenticated user
 */
router.get('/chat-history', authenticateToken, (req, res) => {
  try {
    const db = getDb();
    const messages = db.prepare(
      'SELECT id, role, content, createdAt FROM chat_messages WHERE userId = ? ORDER BY createdAt ASC LIMIT 50'
    ).all(req.user.userId);
    res.json(messages);
  } catch (error) {
    console.error('Chat history error:', error);
    res.status(500).json({ message: 'Failed to fetch chat history.' });
  }
});

/**
 * POST /api/ai/chat
 * Send a message to the Gemini medical AI and get a response
 */
router.post('/chat', authenticateToken, async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message?.trim()) {
      return res.status(400).json({ message: 'Message cannot be empty.' });
    }

    const model = getModel();
    const modelWithSystem = new GoogleGenerativeAI(process.env.GEMINI_API_KEY).getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: `You are a compassionate, knowledgeable medical AI assistant for Infinity Medical AI Platform. Your mission:

• Help patients understand symptoms, conditions, medications, and treatments
• Provide general health and wellness advice
• Guide patients on when to seek urgent vs routine care  
• Explain medical terminology and reports in plain language
• Assist with appointment and healthcare navigation queries

Critical Rules:
1. NEVER diagnose — always recommend professional consultation
2. For emergencies (chest pain, difficulty breathing, severe bleeding, suicidal thoughts) — immediately say: "Please call 108/911 or go to the nearest emergency room NOW."
3. Be empathetic, warm, and clear
4. Use simple language; avoid jargon unless explaining a term
5. Keep responses concise but thorough — aim for 150–250 words unless more detail is needed
6. Always end responses about symptoms with a recommendation to consult a doctor`,
    });

    // Map history for Gemini's format (last 10 messages)
    const chatHistory = history
      .slice(-10)
      .filter(m => m.role && m.content)
      .map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      }));

    const chat = modelWithSystem.startChat({ history: chatHistory });
    const result = await chat.sendMessage(message.trim());
    const responseText = result.response.text();

    // Persist messages
    const db = getDb();
    db.prepare('INSERT INTO chat_messages (id, userId, role, content) VALUES (?, ?, ?, ?)').run(
      uuidv4(), req.user.userId, 'user', message.trim()
    );
    const aiMsgId = uuidv4();
    db.prepare('INSERT INTO chat_messages (id, userId, role, content) VALUES (?, ?, ?, ?)').run(
      aiMsgId, req.user.userId, 'assistant', responseText
    );

    res.json({ message: responseText, messageId: aiMsgId });
  } catch (error) {
    console.error('Chat error:', error.message);
    if (error.message.includes('GEMINI_API_KEY')) {
      return res.status(503).json({ message: '⚠️ AI service not configured. Please add GEMINI_API_KEY to server/.env' });
    }
    res.status(500).json({ message: 'Chat service is temporarily unavailable. Please try again.' });
  }
});

/**
 * DELETE /api/ai/chat-history
 * Clear chat history for the authenticated user
 */
router.delete('/chat-history', authenticateToken, (req, res) => {
  try {
    const db = getDb();
    db.prepare('DELETE FROM chat_messages WHERE userId = ?').run(req.user.userId);
    res.json({ message: 'Chat history cleared.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to clear chat history.' });
  }
});

/**
 * POST /api/ai/imaging
 * Analyze a medical image using Gemini Vision
 */
router.post('/imaging', authenticateToken, upload.single('image'), async (req, res) => {
  let filePath = null;
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file uploaded.' });
    }

    filePath = req.file.path;
    const imageType = req.body.imageType || 'medical image';
    const bodyRegion = req.body.bodyRegion || 'unspecified';

    const imageData = fs.readFileSync(filePath);
    const base64Image = imageData.toString('base64');
    const mimeType = req.file.mimetype;

    const prompt = `You are an expert AI medical imaging analyst at Infinity Medical. Carefully analyze this ${imageType} image${bodyRegion !== 'unspecified' ? ` of the ${bodyRegion}` : ''}.

Provide a detailed, professional analysis in ONLY valid JSON with this exact structure:
{
  "imageType": "Specific image type detected (X-ray/CT/MRI/Ultrasound/Dental/Other)",
  "bodyRegion": "Anatomical region shown",
  "quality": "Image quality assessment (Excellent/Good/Fair/Poor)",
  "findings": [
    {
      "description": "Detailed finding description",
      "severity": "Normal",
      "region": "Specific anatomical location",
      "significance": "Clinical significance"
    }
  ],
  "overallAssessment": "2–3 sentence comprehensive clinical assessment",
  "normalFindings": ["Normal structure or feature observed"],
  "abnormalFindings": ["Potentially abnormal finding — empty array if none"],
  "confidenceScore": 78,
  "urgency": "Routine",
  "recommendations": ["Follow-up recommendation 1", "Recommendation 2"],
  "disclaimer": "This AI analysis is educational only. All imaging must be reviewed by a licensed radiologist or specialist. Do not make clinical decisions based solely on this AI output."
}

severity must be: Normal, Mild, Moderate, or Severe
urgency must be: Routine, Prompt, or Urgent
confidenceScore must be an integer 0–100`;

    const model = getModel();
    const result = await model.generateContent([
      prompt,
      { inlineData: { data: base64Image, mimeType } },
    ]);

    const text = result.response.text();
    let analysis;
    try {
      analysis = JSON.parse(cleanJSON(text));
    } catch {
      analysis = {
        imageType: imageType,
        bodyRegion: bodyRegion,
        quality: 'Good',
        findings: [{ description: 'Image received and processed', severity: 'Normal', region: 'General', significance: 'Requires radiologist review for definitive assessment' }],
        overallAssessment: 'Image has been processed by AI. Please consult a radiologist for professional interpretation.',
        normalFindings: [],
        abnormalFindings: [],
        confidenceScore: 55,
        urgency: 'Routine',
        recommendations: ['Consult a radiologist for professional interpretation', 'Bring this image to your next appointment'],
        disclaimer: 'This AI analysis is for informational purposes only.',
      };
    }

    // Persist result
    const db = getDb();
    const resultId = uuidv4();
    db.prepare('INSERT INTO imaging_results (id, patientId, imageType, fileName, filePath, aiAnalysis) VALUES (?, ?, ?, ?, ?, ?)').run(
      resultId, req.user.userId, imageType, req.file.originalname, filePath, JSON.stringify(analysis)
    );

    res.json({ resultId, analysis, fileName: req.file.originalname });
  } catch (error) {
    console.error('Imaging error:', error.message);
    if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
    if (error.message.includes('GEMINI_API_KEY')) {
      return res.status(503).json({ message: '⚠️ AI service not configured. Please add GEMINI_API_KEY to server/.env' });
    }
    res.status(500).json({ message: 'Imaging analysis failed. Please try again.' });
  }
});

/**
 * GET /api/ai/imaging-history
 * Get past imaging results for the authenticated patient
 */
router.get('/imaging-history', authenticateToken, (req, res) => {
  try {
    const db = getDb();
    const results = db.prepare(
      'SELECT id, imageType, fileName, aiAnalysis, createdAt FROM imaging_results WHERE patientId = ? ORDER BY createdAt DESC LIMIT 20'
    ).all(req.user.userId);
    res.json(results.map(r => ({ ...r, aiAnalysis: JSON.parse(r.aiAnalysis || '{}') })));
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch imaging history.' });
  }
});

/**
 * POST /api/ai/risk
 * Calculate disease risk scores and get AI-powered personalized health insights
 */
router.post('/risk', authenticateToken, async (req, res) => {
  try {
    const {
      age, gender, bmi, systolicBP, diastolicBP, cholesterol,
      glucose, smoking, physicalActivity, familyHistory = [], existingConditions = []
    } = req.body;

    // Algorithmic risk calculations
    const diabetesRisk = calcDiabetes({ age, bmi, glucose, familyHistory, physicalActivity, existingConditions });
    const heartRisk = calcHeart({ age, gender, systolicBP, cholesterol, smoking, familyHistory, existingConditions });
    const hypertensionRisk = calcHypertension({ age, systolicBP, diastolicBP, bmi, smoking, existingConditions });
    const strokeRisk = calcStroke({ age, systolicBP, smoking, familyHistory, existingConditions });

    const prompt = `You are a preventive health AI at Infinity Medical. Based on the following health data, provide personalized prevention recommendations.

PATIENT HEALTH DATA:
- Age: ${age}, Gender: ${gender}
- BMI: ${bmi} kg/m²
- Blood Pressure: ${systolicBP}/${diastolicBP} mmHg
- Total Cholesterol: ${cholesterol} mg/dL
- Fasting Blood Glucose: ${glucose} mg/dL
- Smoking Status: ${smoking}
- Physical Activity: ${physicalActivity}
- Family History: ${familyHistory.join(', ') || 'None reported'}
- Existing Conditions: ${existingConditions.join(', ') || 'None'}

CALCULATED RISK SCORES:
- Diabetes: ${diabetesRisk.level} (${diabetesRisk.score}%)
- Heart Disease: ${heartRisk.level} (${heartRisk.score}%)
- Hypertension: ${hypertensionRisk.level} (${hypertensionRisk.score}%)
- Stroke: ${strokeRisk.level} (${strokeRisk.score}%)

Respond ONLY with valid JSON:
{
  "overallHealthScore": 70,
  "healthCategory": "Good",
  "personalizedInsights": "2–3 sentence personalized health summary",
  "topPriorities": ["Most critical health improvement 1", "Priority 2", "Priority 3"],
  "dietRecommendations": ["Specific dietary recommendation 1", "Recommendation 2", "Recommendation 3"],
  "exerciseRecommendations": ["Exercise type and frequency 1", "Recommendation 2"],
  "screeningTests": ["Recommended test 1 — frequency", "Test 2 — frequency"],
  "lifestyleChanges": ["Lifestyle change 1", "Change 2", "Change 3"],
  "nextSteps": "Specific action plan for the next 30 days"
}

overallHealthScore: integer 0–100
healthCategory: one of: Excellent, Good, Fair, At Risk, Critical`;

    const model = getModel();
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    let aiInsights;
    try {
      aiInsights = JSON.parse(cleanJSON(text));
    } catch {
      aiInsights = {
        overallHealthScore: 65,
        healthCategory: 'Fair',
        personalizedInsights: 'Your health profile has been analyzed. Please work with your doctor to address identified risk factors.',
        topPriorities: ['Regular health check-ups', 'Maintain a balanced diet', 'Increase physical activity'],
        dietRecommendations: ['Reduce salt intake', 'Eat more fruits and vegetables', 'Limit processed foods'],
        exerciseRecommendations: ['30 minutes of moderate exercise daily', 'Include strength training twice a week'],
        screeningTests: ['Annual blood pressure check', 'Fasting blood glucose test annually'],
        lifestyleChanges: ['Quit smoking if applicable', 'Reduce alcohol intake', 'Manage stress through relaxation techniques'],
        nextSteps: 'Schedule a comprehensive health check-up with your doctor within the next 2 weeks.',
      };
    }

    const riskData = {
      diabetes: diabetesRisk,
      heart: heartRisk,
      hypertension: hypertensionRisk,
      stroke: strokeRisk,
    };

    // Persist assessment
    const db = getDb();
    const assessmentId = uuidv4();
    db.prepare('INSERT INTO risk_assessments (id, patientId, inputData, results) VALUES (?, ?, ?, ?)').run(
      assessmentId, req.user.userId, JSON.stringify(req.body), JSON.stringify({ riskData, aiInsights })
    );

    res.json({ assessmentId, riskData, aiInsights });
  } catch (error) {
    console.error('Risk prediction error:', error.message);
    if (error.message.includes('GEMINI_API_KEY')) {
      return res.status(503).json({ message: '⚠️ AI service not configured. Please add GEMINI_API_KEY to server/.env' });
    }
    res.status(500).json({ message: 'Risk prediction failed. Please try again.' });
  }
});

// ─── Risk Calculation Helpers ────────────────────────────────────────────────

function riskLevel(score) {
  return score >= 65 ? 'High' : score >= 35 ? 'Moderate' : 'Low';
}

function calcDiabetes({ age, bmi, glucose, familyHistory, physicalActivity, existingConditions }) {
  let score = 0;
  if (age >= 45) score += 15; else if (age >= 35) score += 8;
  if (bmi >= 30) score += 20; else if (bmi >= 25) score += 10;
  if (glucose >= 126) score += 35; else if (glucose >= 100) score += 18;
  if (familyHistory.includes('diabetes')) score += 15;
  if (physicalActivity === 'sedentary') score += 12; else if (physicalActivity === 'light') score += 5;
  if (existingConditions.includes('prediabetes')) score += 20;
  score = Math.min(Math.max(score, 0), 100);
  return { score, level: riskLevel(score) };
}

function calcHeart({ age, gender, systolicBP, cholesterol, smoking, familyHistory, existingConditions }) {
  let score = 0;
  if (age >= 55) score += 18; else if (age >= 45) score += 10; else if (age >= 35) score += 4;
  if (gender === 'male') score += 5;
  if (systolicBP >= 140) score += 20; else if (systolicBP >= 130) score += 10;
  if (cholesterol >= 240) score += 20; else if (cholesterol >= 200) score += 10;
  if (smoking === 'current') score += 20; else if (smoking === 'former') score += 8;
  if (familyHistory.includes('heart_disease')) score += 15;
  if (existingConditions.includes('diabetes')) score += 10;
  score = Math.min(Math.max(score, 0), 100);
  return { score, level: riskLevel(score) };
}

function calcHypertension({ age, systolicBP, diastolicBP, bmi, smoking, existingConditions }) {
  let score = 0;
  if (systolicBP >= 140 || diastolicBP >= 90) score += 45;
  else if (systolicBP >= 130 || diastolicBP >= 80) score += 22;
  else if (systolicBP >= 120) score += 10;
  if (age >= 60) score += 15; else if (age >= 40) score += 8;
  if (bmi >= 30) score += 12; else if (bmi >= 25) score += 6;
  if (smoking === 'current') score += 12;
  if (existingConditions.includes('hypertension')) score += 30;
  score = Math.min(Math.max(score, 0), 100);
  return { score, level: riskLevel(score) };
}

function calcStroke({ age, systolicBP, smoking, familyHistory, existingConditions }) {
  let score = 0;
  if (age >= 65) score += 25; else if (age >= 55) score += 15; else if (age >= 45) score += 6;
  if (systolicBP >= 140) score += 25; else if (systolicBP >= 130) score += 12;
  if (smoking === 'current') score += 20; else if (smoking === 'former') score += 8;
  if (familyHistory.includes('stroke')) score += 18;
  if (existingConditions.includes('hypertension')) score += 15;
  if (existingConditions.includes('diabetes')) score += 10;
  score = Math.min(Math.max(score, 0), 100);
  return { score, level: riskLevel(score) };
}

module.exports = router;
