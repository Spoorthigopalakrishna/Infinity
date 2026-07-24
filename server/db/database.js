/**
 * Pure JavaScript File Database Engine
 * Zero native compilation requirements, automatic persistence to JSON file
 */

const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

let dbState = {
  users: [],
  appointments: [],
  chat_messages: [],
  symptom_reports: [],
  imaging_results: [],
  risk_assessments: [],
};

function saveDb() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(dbState, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to save database file:', err);
  }
}

function loadDb() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      dbState = { ...dbState, ...JSON.parse(data) };
    } else {
      seedDefaultData();
    }
  } catch (err) {
    console.error('Failed to load database file, initializing fresh:', err);
    seedDefaultData();
  }
}

function seedDefaultData() {
  dbState.users = [];

  const hashedAdminPw = bcrypt.hashSync('Admin@123', 10);
  dbState.users.push({
    id: uuidv4(),
    email: 'admin@infinitymedical.com',
    password: hashedAdminPw,
    firstName: 'Admin',
    lastName: 'User',
    role: 'admin',
    profileCompleted: 1,
    createdAt: new Date().toISOString(),
  });

  const doctors = [
    { firstName: 'Sarah', lastName: 'Chen', specialization: 'Cardiology', experience: 12, bio: 'Board-certified cardiologist specializing in heart failure and preventive cardiology.', rating: 4.9 },
    { firstName: 'James', lastName: 'Patel', specialization: 'Neurology', experience: 8, bio: 'Expert in neurological disorders, epilepsy, and brain health management.', rating: 4.7 },
    { firstName: 'Priya', lastName: 'Sharma', specialization: 'General Medicine', experience: 15, bio: 'Experienced general physician with focus on preventive medicine and chronic disease management.', rating: 4.8 },
    { firstName: 'Michael', lastName: 'Kim', specialization: 'Orthopedics', experience: 10, bio: 'Specialist in bone, joint, and musculoskeletal conditions including sports injuries.', rating: 4.6 },
    { firstName: 'Aisha', lastName: 'Rahman', specialization: 'Dermatology', experience: 6, bio: 'Expert in skin conditions, allergies, cosmetic dermatology, and skin cancer screening.', rating: 4.8 },
    { firstName: 'Rohan', lastName: 'Mehta', specialization: 'Pulmonology', experience: 9, bio: 'Specialist in respiratory diseases, asthma, COPD, and sleep disorders.', rating: 4.7 },
  ];

  doctors.forEach((doc) => {
    const hashedPw = bcrypt.hashSync('Doctor@123', 10);
    const email = `dr.${doc.firstName.toLowerCase()}.${doc.lastName.toLowerCase()}@infinitymedical.com`;
    dbState.users.push({
      id: uuidv4(),
      email,
      password: hashedPw,
      firstName: `Dr. ${doc.firstName}`,
      lastName: doc.lastName,
      role: 'doctor',
      specialization: doc.specialization,
      experience: doc.experience,
      bio: doc.bio,
      rating: doc.rating,
      profileCompleted: 1,
      createdAt: new Date().toISOString(),
    });
  });

  saveDb();
  console.log('🌱 Database seeded: 1 admin + 6 demo doctors created in data/db.json');
}

function getDb() {
  if (dbState.users.length === 0 && !fs.existsSync(DB_FILE)) {
    loadDb();
  } else if (dbState.users.length === 0 && fs.existsSync(DB_FILE)) {
    loadDb();
  }

  return {
    prepare(sql) {
      const lowerSql = sql.toLowerCase().trim();

      return {
        get(...params) {
          if (lowerSql.includes('from users where email = ?')) {
            const email = params[0]?.toLowerCase();
            return dbState.users.find(u => u.email?.toLowerCase() === email) || null;
          }
          if (lowerSql.includes('from users where id = ?')) {
            const id = params[0];
            return dbState.users.find(u => u.id === id) || null;
          }
          if (lowerSql.includes('from appointments where id = ?')) {
            const id = params[0];
            return dbState.appointments.find(a => a.id === id) || null;
          }
          return null;
        },

        all(...params) {
          if (lowerSql.includes('from users')) {
            let res = [...dbState.users];
            if (lowerSql.includes("role = 'patient'")) res = res.filter(u => u.role === 'patient');
            if (lowerSql.includes("role = 'doctor'")) res = res.filter(u => u.role === 'doctor');
            if (lowerSql.includes('where role = ?')) res = res.filter(u => u.role === params[0]);
            return res;
          }

          if (lowerSql.includes('from appointments')) {
            let res = [...dbState.appointments];
            if (lowerSql.includes('patientid = ?')) res = res.filter(a => a.patientId === params[0]);
            if (lowerSql.includes('doctorid = ?')) res = res.filter(a => a.doctorId === params[0]);
            
            return res.map(app => {
              const p = dbState.users.find(u => u.id === app.patientId) || {};
              const d = dbState.users.find(u => u.id === app.doctorId) || {};
              return {
                ...app,
                patientFirstName: p.firstName,
                patientLastName: p.lastName,
                patientEmail: p.email,
                doctorFirstName: d.firstName,
                doctorLastName: d.lastName,
                doctorSpecialization: d.specialization,
              };
            });
          }

          if (lowerSql.includes('from chat_messages')) {
            const userId = params[0];
            return dbState.chat_messages
              .filter(m => m.userId === userId)
              .slice(-(params[1] || 50));
          }

          if (lowerSql.includes('from symptom_reports')) {
            const userId = params[0];
            return dbState.symptom_reports.filter(r => r.patientId === userId);
          }

          if (lowerSql.includes('from imaging_results')) {
            const userId = params[0];
            return dbState.imaging_results.filter(r => r.patientId === userId);
          }

          if (lowerSql.includes('from risk_assessments')) {
            const userId = params[0];
            return dbState.risk_assessments.filter(r => r.patientId === userId);
          }

          return [];
        },

        run(...params) {
          if (lowerSql.startsWith('insert into users')) {
            const [id, email, password, firstName, lastName, role, phone] = params;
            const newUser = { id, email, password, firstName, lastName, role: role || 'patient', phone, createdAt: new Date().toISOString() };
            dbState.users.push(newUser);
            saveDb();
            return { changes: 1 };
          }

          if (lowerSql.startsWith('update users set')) {
            const id = params[params.length - 1];
            const user = dbState.users.find(u => u.id === id);
            if (user) {
              const [firstName, lastName, phone, dateOfBirth, gender, address, city, state, postalCode, emergencyContactName, emergencyContactPhone, emergencyContactRelation, profileCompleted] = params;
              Object.assign(user, { firstName, lastName, phone, dateOfBirth, gender, address, city, state, postalCode, emergencyContactName, emergencyContactPhone, emergencyContactRelation, profileCompleted });
              saveDb();
              return { changes: 1 };
            }
            return { changes: 0 };
          }

          if (lowerSql.startsWith('insert into appointments')) {
            const [id, patientId, doctorId, date, startTime, endTime, type, notes] = params;
            dbState.appointments.push({ id, patientId, doctorId, date, startTime, endTime, status: 'scheduled', type: type || 'consultation', notes });
            saveDb();
            return { changes: 1 };
          }

          if (lowerSql.startsWith('update appointments set status')) {
            const [status, id] = params;
            const app = dbState.appointments.find(a => a.id === id);
            if (app) {
              app.status = status;
              saveDb();
              return { changes: 1 };
            }
            return { changes: 0 };
          }

          if (lowerSql.startsWith('insert into chat_messages')) {
            const [id, userId, role, content] = params;
            dbState.chat_messages.push({ id, userId, role, content, createdAt: new Date().toISOString() });
            saveDb();
            return { changes: 1 };
          }

          if (lowerSql.startsWith('delete from chat_messages')) {
            const userId = params[0];
            dbState.chat_messages = dbState.chat_messages.filter(m => m.userId !== userId);
            saveDb();
            return { changes: 1 };
          }

          if (lowerSql.startsWith('insert into symptom_reports')) {
            const [id, patientId, symptoms, aiAnalysis] = params;
            dbState.symptom_reports.push({ id, patientId, symptoms, aiAnalysis, createdAt: new Date().toISOString() });
            saveDb();
            return { changes: 1 };
          }

          if (lowerSql.startsWith('insert into imaging_results')) {
            const [id, patientId, imageType, fileName, filePath, aiAnalysis] = params;
            dbState.imaging_results.push({ id, patientId, imageType, fileName, filePath, aiAnalysis, createdAt: new Date().toISOString() });
            saveDb();
            return { changes: 1 };
          }

          if (lowerSql.startsWith('insert into risk_assessments')) {
            const [id, patientId, inputData, results] = params;
            dbState.risk_assessments.push({ id, patientId, inputData, results, createdAt: new Date().toISOString() });
            saveDb();
            return { changes: 1 };
          }

          return { changes: 0 };
        },
      };
    },
  };
}

module.exports = { getDb };
