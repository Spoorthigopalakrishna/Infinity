const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { getDb } = require('./db/database');
const authRoutes = require('./routes/auth');
const aiRoutes = require('./routes/ai');
const patientRoutes = require('./routes/patients');
const appointmentRoutes = require('./routes/appointments');
const userRoutes = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Static uploads route
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Initialize database
getDb();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/users', userRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    aiConfigured: !!process.env.GEMINI_API_KEY,
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Infinity Medical Server running on http://localhost:${PORT}`);
  console.log(`🤖 AI Status: ${process.env.GEMINI_API_KEY ? 'Gemini API Connected ✅' : '⚠️ GEMINI_API_KEY missing in server/.env'}`);
});
