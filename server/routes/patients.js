const express = require('express');
const router = express.Router();
const { getDb } = require('../db/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

const SAFE_PATIENT_FIELDS = 'id, email, firstName, lastName, role, phone, dateOfBirth, gender, address, city, state, postalCode, emergencyContactName, emergencyContactPhone, emergencyContactRelation, createdAt';

// GET /api/patients - Get list of patients (Doctor/Admin/Staff only)
router.get('/', authenticateToken, requireRole('doctor', 'admin', 'staff'), (req, res) => {
  try {
    const db = getDb();
    const patients = db.prepare(`SELECT ${SAFE_PATIENT_FIELDS} FROM users WHERE role = 'patient' ORDER BY lastName ASC`).all();
    res.json(patients);
  } catch (error) {
    console.error('Fetch patients error:', error);
    res.status(500).json({ message: 'Failed to fetch patients.' });
  }
});

// GET /api/patients/:id - Get patient by ID
router.get('/:id', authenticateToken, (req, res) => {
  try {
    const db = getDb();
    // Allow if requesting own data or if staff/doctor/admin
    if (req.user.role === 'patient' && req.user.userId !== req.params.id) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    const patient = db.prepare(`SELECT ${SAFE_PATIENT_FIELDS} FROM users WHERE id = ? AND role = 'patient'`).get(req.params.id);

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found.' });
    }

    // Fetch patient's appointments and reports
    const appointments = db.prepare('SELECT * FROM appointments WHERE patientId = ? ORDER BY date DESC').all(patient.id);
    const symptomReports = db.prepare('SELECT id, symptoms, aiAnalysis, createdAt FROM symptom_reports WHERE patientId = ? ORDER BY createdAt DESC').all(patient.id);
    const imagingResults = db.prepare('SELECT id, imageType, fileName, aiAnalysis, createdAt FROM imaging_results WHERE patientId = ? ORDER BY createdAt DESC').all(patient.id);
    const riskAssessments = db.prepare('SELECT id, inputData, results, createdAt FROM risk_assessments WHERE patientId = ? ORDER BY createdAt DESC').all(patient.id);

    res.json({
      ...patient,
      appointments,
      symptomReports: symptomReports.map(r => ({ ...r, symptoms: JSON.parse(r.symptoms || '[]'), aiAnalysis: JSON.parse(r.aiAnalysis || '{}') })),
      imagingResults: imagingResults.map(r => ({ ...r, aiAnalysis: JSON.parse(r.aiAnalysis || '{}') })),
      riskAssessments: riskAssessments.map(r => ({ ...r, inputData: JSON.parse(r.inputData || '{}'), results: JSON.parse(r.results || '{}') })),
    });
  } catch (error) {
    console.error('Fetch patient details error:', error);
    res.status(500).json({ message: 'Failed to fetch patient details.' });
  }
});

module.exports = router;
