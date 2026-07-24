const express = require('express');
const router = express.Router();
const { getDb } = require('../db/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

const SAFE_USER_FIELDS = 'id, email, firstName, lastName, role, phone, dateOfBirth, gender, specialization, experience, rating, createdAt';

// GET /api/users - Fetch users (Admin only, or public list of doctors)
router.get('/', authenticateToken, (req, res) => {
  try {
    const { role } = req.query;
    const db = getDb();

    let query = `SELECT ${SAFE_USER_FIELDS} FROM users`;
    const params = [];

    if (role) {
      query += ' WHERE role = ?';
      params.push(role);
    } else if (req.user.role !== 'admin') {
      // Non-admins can only list doctors
      query += " WHERE role = 'doctor'";
    }

    query += ' ORDER BY lastName ASC';

    const users = db.prepare(query).all(...params);
    res.json(users);
  } catch (error) {
    console.error('Fetch users error:', error);
    res.status(500).json({ message: 'Failed to fetch users.' });
  }
});

// GET /api/users/doctors - Public list of doctors for booking
router.get('/doctors', (req, res) => {
  try {
    const db = getDb();
    const doctors = db.prepare(`
      SELECT id, email, firstName, lastName, role, specialization, experience, rating, bio, avatar 
      FROM users WHERE role = 'doctor' ORDER BY lastName ASC
    `).all();
    res.json(doctors);
  } catch (error) {
    console.error('Fetch doctors error:', error);
    res.status(500).json({ message: 'Failed to fetch doctors.' });
  }
});

module.exports = router;
