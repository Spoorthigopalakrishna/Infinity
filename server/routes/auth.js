const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const SAFE_USER_FIELDS = 'id, email, firstName, lastName, role, phone, avatar, dateOfBirth, gender, address, city, state, postalCode, emergencyContactName, emergencyContactPhone, emergencyContactRelation, profileCompleted, specialization, bio, experience, rating, createdAt';

function generateToken(user) {
  return jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function formatUser(user) {
  return { ...user, profileCompleted: user.profileCompleted === 1 };
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName, role = 'patient', phone } = req.body;

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ message: 'Email, password, first name, and last name are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const db = getDb();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists. Please sign in.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = uuidv4();

    db.prepare(`
      INSERT INTO users (id, email, password, firstName, lastName, role, phone)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(userId, email.toLowerCase(), hashedPassword, firstName, lastName, role, phone || null);

    const user = db.prepare(`SELECT ${SAFE_USER_FIELDS} FROM users WHERE id = ?`).get(userId);
    const token = generateToken(user);

    res.status(201).json({ token, user: formatUser(user) });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Registration failed. Please try again.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const db = getDb();
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const safeUser = db.prepare(`SELECT ${SAFE_USER_FIELDS} FROM users WHERE id = ?`).get(user.id);
    const token = generateToken(safeUser);

    res.json({ token, user: formatUser(safeUser) });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed. Please try again.' });
  }
});

// GET /api/me
router.get('/me', authenticateToken, (req, res) => {
  try {
    const db = getDb();
    const user = db.prepare(`SELECT ${SAFE_USER_FIELDS} FROM users WHERE id = ?`).get(req.user.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.json(formatUser(user));
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ message: 'Failed to fetch user data.' });
  }
});

// PUT /api/auth/profile — Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const {
      firstName, lastName, phone, dateOfBirth, gender,
      address, city, state, postalCode,
      emergencyContactName, emergencyContactPhone, emergencyContactRelation,
      profileCompleted
    } = req.body;

    const db = getDb();
    db.prepare(`
      UPDATE users SET
        firstName = ?, lastName = ?, phone = ?, dateOfBirth = ?, gender = ?,
        address = ?, city = ?, state = ?, postalCode = ?,
        emergencyContactName = ?, emergencyContactPhone = ?, emergencyContactRelation = ?,
        profileCompleted = ?, updatedAt = datetime('now')
      WHERE id = ?
    `).run(
      firstName, lastName, phone, dateOfBirth, gender,
      address, city, state, postalCode,
      emergencyContactName, emergencyContactPhone, emergencyContactRelation,
      profileCompleted ? 1 : 0,
      req.user.userId
    );

    const updated = db.prepare(`SELECT ${SAFE_USER_FIELDS} FROM users WHERE id = ?`).get(req.user.userId);
    res.json(formatUser(updated));
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ message: 'Failed to update profile.' });
  }
});

module.exports = router;
