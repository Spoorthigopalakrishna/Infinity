# 🏥 Infinity Medical AI Platform

> **Comprehensive AI-Powered Healthcare Suite**  
> An end-to-end intelligent medical platform integrating clinical AI models, patient management, diagnostic decision support, computer vision imaging analysis, and predictive disease risk scoring.

---

## 🌟 Key Features & AI Models

### 1. 👤 Patient Management Portal
- **Registration & Profiles**: Complete patient onboarding with personal details, emergency contacts, medical history, lifestyle factors, and consent tracking.
- **Medical Records Vault**: 10-tab categorized record management (Patient ID, History, Clinical Info, Lab & Diagnostics, Prescriptions, Hospitalization, Immunization, Lifestyle, Legal Docs, Security Audit).
- **Appointment Tracking**: View scheduled, completed, and past appointments with doctor details.
- **Secure Document Uploads**: Drag-and-drop file upload interface for lab reports and medical records.

### 2. 🩺 AI Symptom Checker (Powered by Google Gemini Clinical Engine)
- **Interactive Multi-Step Form**: Collects symptoms, severity levels (Mild/Moderate/Severe), onset duration, and patient context.
- **AI Differential Assessment**: Evaluates reported symptoms using clinical knowledge graphs.
- **Urgency & Severity Ranking**: Categorizes urgency (Routine, Moderate, Urgent, Emergency) with clear explanation and red-flag alerts.
- **Specialist Recommendations**: Automatically suggests appropriate medical specialists (e.g., Cardiologist, Pulmonologist, Neurologist).

### 3. 💬 24/7 AI Medical Chat Assistant
- **Clinical AI Companion**: Powered by Gemini LLM, providing 24/7 patient Q&A, medication guidance, health tips, and symptom explanations.
- **Session Context & Memory**: Persists conversation history with message status tracking.
- **Emergency Safeguards**: Automatically detects high-risk scenarios and advises immediate emergency room visits.

### 4. 👁️ AI Medical Imaging Analysis (Computer Vision)
- **Multi-Modality Scan Processing**: Supports X-Rays, CT Scans, MRIs, Ultrasounds, Mammograms, and Dental Panoramas.
- **Anatomical Region Focus**: Filter by body region (Chest, Brain, Abdomen, Spine, Joints, Dental).
- **Computer Vision Findings**: Generates detailed finding descriptions, affected region callouts, severity badges, confidence scores (0–100%), and radiologist recommendations.

### 5. 📈 AI Disease Risk Prediction Engine
- **Biometric Analysis**: Evaluates Age, BMI, Systolic/Diastolic Blood Pressure, Fasting Glucose, Cholesterol, Smoking status, Physical activity, and Family History.
- **Calculated Probability Gauges**: Computes estimated 10-year risk percentages for:
  - 🩺 **Diabetes**
  - 🫀 **Heart Disease**
  - 🩸 **Hypertension**
  - 🧠 **Stroke**
- **Personalized 30-Day Prevention Plan**: Generates an overall health rating, top action priorities, diet guidance, screening test schedules, and next steps.

### 6. 👨‍⚕️ Doctor Dashboard & Decision Support
- **Patient Queue & Management**: Complete access to patient histories, vitals, symptoms, and previous diagnostic reports.
- **Appointment Schedule**: Manage appointment slots, accept/reschedule requests, and set reminders.
- **Clinical Insights Support**: View AI-generated summaries without compromising final doctor diagnostic autonomy.

### 7. 🛡️ Hospital Administration & Operations
- **User & Doctor Directory**: Manage registered patients, doctors, and staff members.
- **System Metrics & Reports**: Real-time analytics on user counts, appointments, and hospital operations.
- **Role-Based Access Control (RBAC)**: Enforced security boundaries across 4 roles (`admin`, `doctor`, `staff`, `patient`).

---

## 🏗️ Complete Platform Architecture

```text
┌──────────────────────────────────────────────────────────────────┐
│                      FRONTEND LAYER (Vite + React + TS)          │
│   Patient Portal   │   Doctor Dashboard   │   Admin Dashboard    │
└─────────────────────────────────┬────────────────────────────────┘
                                  │  REST API Calls (/api)
                                  ▼
┌──────────────────────────────────────────────────────────────────┐
│                   BACKEND LAYER (Node.js + Express)              │
│   Auth (JWT)  │  Patients API  │  Appointments API │ AI Controller │
└─────────────────┬────────────────────────────────┬───────────────┘
                  │                                │
                  ▼                                ▼
    ┌───────────────────────────┐    ┌───────────────────────────┐
    │     DATABASE LAYER        │    │        AI LAYER           │
    │  File-Backed JSON DB      │    │  Google Gemini 1.5 Flash  │
    │  (data/db.json)           │    │  (NLP, CV, Risk Engine)   │
    └───────────────────────────┘    └───────────────────────────┘
```

---

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Vite, TailwindCSS, Lucide Icons, Shadcn UI Components, React Router v6, Recharts, Sonner Toasts
- **Backend**: Node.js, Express, JWT Authentication, Multer (File Uploads), Cors, Dotenv
- **AI Engine**: Google Gemini API (`@google/generative-ai` SDK) for Clinical NLP & Computer Vision Scan Processing
- **Database**: Pure JavaScript File Database Engine (`server/db/database.js`) with zero native C++ compilation overhead

---

## 🚀 Quick Start & Setup Guide

### 1. Clone the Repository
```bash
git clone https://github.com/Spoorthigopalakrishna/Infinity.git
cd Infinity
```

### 2. Configure Backend Environment
Create a `.env` file inside the `server/` directory:
```bash
# server/.env
PORT=5000
JWT_SECRET=infinity-medical-super-secret-jwt-key-2024
GEMINI_API_KEY=your_gemini_api_key_here
```
> 💡 *Get a FREE Gemini API key at [Google AI Studio](https://aistudio.google.com/app/apikey)*

### 3. Install Dependencies
```bash
# Install root/frontend dependencies
npm install

# Install server dependencies
cd server
npm install
cd ..
```

### 4. Launch the Platform

**Terminal 1 — Start Node.js Backend Server:**
```bash
cd server
npm start
```
*Server runs on `http://localhost:5000`*

**Terminal 2 — Start Frontend Dev Server:**
```bash
npm run dev
```
*Frontend runs on `http://localhost:8080` (or `http://localhost:5173`)*

---

## 🔑 Demo Account Credentials

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@infinitymedical.com` | `Admin@123` |
| **Doctor** | `dr.sarah.chen@infinitymedical.com` | `Doctor@123` |
| **Patient** | Register a new account on the Signup page | *Self-created* |

---

## 📜 License
This project is for demonstration and educational purposes as part of the Infinity Medical AI Platform.
