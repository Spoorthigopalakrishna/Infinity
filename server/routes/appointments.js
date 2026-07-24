const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

// GET /api/appointments - Fetch appointments for current user or all (if admin/doctor/staff)
router.get('/', authenticateToken, (req, res) => {
  try {
    const db = getDb();
    let query = `
      SELECT a.*, 
             p.firstName as patientFirstName, p.lastName as patientLastName, p.email as patientEmail,
             d.firstName as doctorFirstName, d.lastName as doctorLastName, d.specialization as doctorSpecialization
      FROM appointments a
      LEFT JOIN users p ON a.patientId = p.id
      LEFT JOIN users d ON a.doctorId = d.id
    `;
    const params = [];

    if (req.user.role === 'patient') {
      query += ' WHERE a.patientId = ?';
      params.push(req.user.userId);
    } else if (req.user.role === 'doctor') {
      query += ' WHERE a.doctorId = ?';
      params.push(req.user.userId);
    }

    query += ' ORDER BY a.date DESC, a.startTime ASC';

    const appointments = db.prepare(query).all(...params);

    const formatted = appointments.map(app => ({
      id: app.id,
      patientId: app.patientId,
      doctorId: app.doctorId,
      date: app.date,
      startTime: app.startTime,
      endTime: app.endTime,
      status: app.status,
      type: app.type,
      notes: app.notes,
      patient: {
        id: app.patientId,
        firstName: app.patientFirstName,
        lastName: app.patientLastName,
        email: app.patientEmail,
      },
      doctor: {
        id: app.doctorId,
        firstName: app.doctorFirstName,
        lastName: app.doctorLastName,
        specialization: app.doctorSpecialization,
      },
    }));

    res.json(formatted);
  } catch (error) {
    console.error('Fetch appointments error:', error);
    res.status(500).json({ message: 'Failed to fetch appointments.' });
  }
});

// POST /api/appointments - Book a new appointment
router.post('/', authenticateToken, (req, res) => {
  try {
    const { doctorId, date, startTime, endTime, type = 'consultation', notes } = req.body;
    const patientId = req.user.role === 'patient' ? req.user.userId : req.body.patientId;

    if (!doctorId || !date || !startTime || !endTime) {
      return res.status(400).json({ message: 'Doctor, date, start time, and end time are required.' });
    }

    const db = getDb();
    const id = uuidv4();

    db.prepare(`
      INSERT INTO appointments (id, patientId, doctorId, date, startTime, endTime, status, type, notes)
      VALUES (?, ?, ?, ?, ?, ?, 'scheduled', ?, ?)
    `).run(id, patientId, doctorId, date, startTime, endTime, type, notes || null);

    const newAppointment = db.prepare('SELECT * FROM appointments WHERE id = ?').get(id);
    res.status(201).json(newAppointment);
  } catch (error) {
    console.error('Book appointment error:', error);
    res.status(500).json({ message: 'Failed to book appointment.' });
  }
});

// PATCH /api/appointments/:id/status - Update appointment status
router.patch('/:id/status', authenticateToken, (req, res) => {
  try {
    const { status } = req.body;
    if (!['scheduled', 'completed', 'cancelled', 'no-show'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    const db = getDb();
    const result = db.prepare('UPDATE appointments SET status = ? WHERE id = ?').run(status, req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }

    res.json({ message: 'Appointment status updated successfully.', id: req.params.id, status });
  } catch (error) {
    console.error('Update appointment error:', error);
    res.status(500).json({ message: 'Failed to update appointment.' });
  }
});

module.exports = router;
