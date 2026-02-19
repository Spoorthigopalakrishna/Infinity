# Symptom Checker - API Specification & Integration Guide

## 📡 Backend API Endpoints

### 1. Submit Symptom Report

```http
POST /api/v1/symptom-reports
Content-Type: application/json
Authorization: Bearer {token}
```

#### Request Body

```json
{
  "patientId": "string",
  "age": "number",
  "gender": "male|female|other",
  "pregnancyStatus": "yes|no|unknown (optional)",
  "symptoms": [
    {
      "symptomId": "string",
      "symptomName": "string",
      "severity": "mild|moderate|severe",
      "duration": "< 24 hours|1-3 days|4-7 days|1-2 weeks|> 2 weeks",
      "onsetType": "sudden|gradual"
    }
  ],
  "additionalInfo": {
    "notes": "string (max 500 chars)",
    "recentTravel": "boolean",
    "chronicConditions": ["string"],
    "currentMedications": "string",
    "pregnancyStatus": "yes|no|unknown (optional)"
  },
  "submittedAt": "ISO 8601 timestamp",
  "hasSevereSymptoms": "boolean",
  "formVersion": "string"
}
```

#### Success Response (200)

```json
{
  "success": true,
  "reportId": "rpt_abc123def456",
  "status": "pending_review",
  "createdAt": "2026-02-16T15:30:45.123Z",
  "estimatedReviewTime": "2-24 hours",
  "nextSteps": "A healthcare provider will review your report and may contact you."
}
```

#### Error Responses

**400 - Validation Error**
```json
{
  "error": "Validation failed",
  "code": "VALIDATION_ERROR",
  "details": {
    "symptoms": "At least one symptom must be selected",
    "age": "Age must be between 0 and 150",
    "gender": "Invalid gender selection"
  }
}
```

**401 - Unauthorized**
```json
{
  "error": "Authentication required",
  "code": "UNAUTHORIZED"
}
```

**429 - Rate Limited**
```json
{
  "error": "Too many requests",
  "code": "RATE_LIMIT_EXCEEDED",
  "retryAfter": 60
}
```

**500 - Server Error**
```json
{
  "error": "Internal server error",
  "code": "SERVER_ERROR",
  "requestId": "req_xyz789"
}
```

---

### 2. Get Symptom Report

```http
GET /api/v1/symptom-reports/{reportId}
Authorization: Bearer {token}
```

#### Success Response (200)

```json
{
  "reportId": "rpt_abc123def456",
  "patientId": "pat_123",
  "status": "pending_review|under_review|completed|cancelled",
  "createdAt": "2026-02-16T15:30:45.123Z",
  "reviewedAt": "2026-02-16T16:45:22.456Z",
  "reviewedBy": "dr_john_smith",
  "submission": {
    "patientId": "pat_123",
    "age": 35,
    "gender": "female",
    "symptoms": [...],
    "additionalInfo": {...}
  },
  "reviewNotes": "Patient has symptoms consistent with common cold...",
  "recommendation": "Rest, hydration, and OTC pain relievers. Follow up if symptoms worsen.",
  "followUpRequired": false,
  "appointmentSuggested": false
}
```

---

### 3. Get Patient's Symptom Reports

```http
GET /api/v1/patients/{patientId}/symptom-reports?limit=10&offset=0
Authorization: Bearer {token}
```

#### Query Parameters

- `limit`: Number of results (default: 10, max: 100)
- `offset`: Pagination offset (default: 0)
- `status`: Filter by status (pending_review, completed, etc.)
- `startDate`: ISO 8601 date (filter reports from this date)
- `endDate`: ISO 8601 date (filter reports until this date)

#### Success Response (200)

```json
{
  "total": 5,
  "limit": 10,
  "offset": 0,
  "reports": [
    {
      "reportId": "rpt_1",
      "createdAt": "2026-02-16T15:30:45.123Z",
      "status": "completed",
      "symptomCount": 3,
      "hasSevereSymptoms": false
    },
    {
      "reportId": "rpt_2",
      "createdAt": "2026-02-14T10:20:30.456Z",
      "status": "pending_review",
      "symptomCount": 2,
      "hasSevereSymptoms": true
    }
  ]
}
```

---

### 4. Update Report Status

```http
PATCH /api/v1/symptom-reports/{reportId}
Content-Type: application/json
Authorization: Bearer {token}
```

#### Request Body (Doctor/Admin Only)

```json
{
  "status": "under_review|completed|cancelled",
  "reviewNotes": "Patient assessment notes",
  "recommendation": "Recommended actions",
  "followUpRequired": true,
  "appointmentSuggested": false,
  "nextAppointmentDate": "2026-02-20T10:00:00.000Z"
}
```

#### Success Response (200)

```json
{
  "success": true,
  "reportId": "rpt_abc123def456",
  "status": "under_review",
  "updatedAt": "2026-02-16T16:00:00.000Z"
}
```

---

### 5. Export Report (PDF/CSV)

```http
GET /api/v1/symptom-reports/{reportId}/export?format=pdf
Authorization: Bearer {token}
```

#### Response

- **PDF**: Binary file download
- **CSV**: Comma-separated values

---

## 🔐 Authentication & Authorization

### Required Headers

```http
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
X-Patient-ID: {patientId} (optional, for cross-patient access validation)
```

### Authorization Rules

- **Patients**: Can read/submit own reports only
- **Doctors**: Can read and review assigned patient reports
- **Admins**: Can read all reports
- **System**: Can create automated reports

---

## 🛡️ Security Requirements

### Data Protection

```typescript
// Server-side validation (NEVER trust client)
validateSubmission(data) {
  // 1. Validate schema
  // 2. Validate patient ownership
  // 3. Sanitize inputs
  // 4. Check rate limits
  // 5. Encrypt before storage
}
```

### Rate Limiting

```
- Submissions: 1 per minute per patient
- Reads: 60 per minute per user
- Exports: 10 per hour per user
```

### Data Retention

```
- Unreviewed: 7 days before automatic deletion
- Reviewed: 1 year retention
- Compliance: HIPAA, GDPR, CCPA
```

---

## 📊 Webhook Events

### Symptom Report Submitted

```http
POST {webhook_url}
Content-Type: application/json

{
  "event": "symptom_report.created",
  "timestamp": "2026-02-16T15:30:45.123Z",
  "reportId": "rpt_abc123",
  "patientId": "pat_123",
  "data": {
    "symptomCount": 2,
    "hasSevereSymptoms": false,
    "submittedAt": "2026-02-16T15:30:45.123Z"
  }
}
```

### Report Reviewed

```http
POST {webhook_url}

{
  "event": "symptom_report.reviewed",
  "timestamp": "2026-02-16T16:45:22.456Z",
  "reportId": "rpt_abc123",
  "patientId": "pat_123",
  "data": {
    "status": "completed",
    "recommendation": "Rest and hydration...",
    "followUpRequired": false,
    "appointmentSuggested": false
  }
}
```

---

## 🗄️ Database Schema

### SymptomReports Collection

```sql
CREATE TABLE symptom_reports (
  id VARCHAR(255) PRIMARY KEY,
  patient_id VARCHAR(255) NOT NULL,
  status ENUM('pending_review', 'under_review', 'completed', 'cancelled'),
  
  -- Patient demographics
  age INT NOT NULL CHECK (age >= 0 AND age <= 150),
  gender ENUM('male', 'female', 'other') NOT NULL,
  pregnancy_status ENUM('yes', 'no', 'unknown'),
  
  -- Report data (JSON)
  submission_data JSON NOT NULL,
  
  -- Review data
  reviewed_by VARCHAR(255),
  reviewed_at TIMESTAMP,
  review_notes TEXT,
  recommendation TEXT,
  follow_up_required BOOLEAN DEFAULT FALSE,
  appointment_suggested BOOLEAN DEFAULT FALSE,
  appointment_date TIMESTAMP,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP,
  
  -- Indexing
  INDEX idx_patient_id (patient_id),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at),
  INDEX idx_patient_status (patient_id, status)
);
```

### Audit Log Table

```sql
CREATE TABLE audit_logs (
  id VARCHAR(255) PRIMARY KEY,
  entity_type VARCHAR(255),
  entity_id VARCHAR(255),
  action VARCHAR(255),
  user_id VARCHAR(255),
  changes JSON,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_entity (entity_type, entity_id),
  INDEX idx_user (user_id),
  INDEX idx_created_at (created_at)
);
```

---

## 🔄 Data Flow Diagram

```
Frontend                    Backend                 Database
│                           │                       │
├─ Fill Form ─────────────>│                       │
│                           │                       │
├─ Validate Client-Side    │                       │
│                           │                       │
├─ Submit JSON ───────────>│ Validate Schema       │
│                           ├─ Check Auth          │
│                           ├─ Validate Patient    │
│                           ├─ Sanitize Inputs     │
│                           ├─ Check Rate Limit    │
│                           │                       │
│                           ├─ Encrypt Data ──────>│
│                           ├─ Store Report ──────>│ INSERTED
│                           ├─ Store Audit Log ──>│ INSERTED
│                           │                       │
│<───── Response ──────────┤                       │
│ (201 Created + ID)        │                       │
│                           ├─ Notify Doctors      │
│                           ├─ Send Webhook ──────>│ [External API]
│                           │                       │
```

---

## 🧪 Example Implementation (Node.js/Express)

```typescript
import express from 'express';
import { validateSchema } from '@/middleware/validation';
import { authenticate } from '@/middleware/auth';
import { rateLimit } from '@/middleware/rateLimit';
import { SymptomReport } from '@/models/SymptomReport';
import { validateSymptomSubmission } from '@/lib/symptomCheckerValidation';

const router = express.Router();

// Submit new symptom report
router.post(
  '/symptom-reports',
  authenticate,
  rateLimit({ windowMs: 60000, maxRequests: 1 }),
  async (req, res) => {
    try {
      // Validate
      const validation = validateSymptomSubmission(req.body);
      if (!validation.valid) {
        return res.status(400).json({
          error: 'Validation failed',
          details: validation.errors,
        });
      }

      // Verify patient ownership
      if (req.user.id !== validation.data.patientId && !req.user.isAdmin) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      // Create report
      const report = await SymptomReport.create({
        patientId: validation.data.patientId,
        status: 'pending_review',
        submission: validation.data,
        createdAt: new Date(),
      });

      // Audit log
      await AuditLog.create({
        entityType: 'symptom_report',
        entityId: report.id,
        action: 'created',
        userId: req.user.id,
        ipAddress: req.ip,
      });

      // Notify doctors
      await notifyDoctors(report.id, validation.data.patientId);

      res.status(201).json({
        success: true,
        reportId: report.id,
        status: report.status,
      });
    } catch (error) {
      console.error('Error submitting report:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Get report
router.get(
  '/symptom-reports/:reportId',
  authenticate,
  async (req, res) => {
    try {
      const report = await SymptomReport.findById(req.params.reportId);

      if (!report) {
        return res.status(404).json({ error: 'Report not found' });
      }

      // Check authorization
      if (
        req.user.id !== report.patientId &&
        !req.user.isAdmin &&
        !req.user.assignedPatients?.includes(report.patientId)
      ) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      res.json(report);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

export default router;
```

---

## 📋 Compliance Checklist

- [ ] HIPAA encryption at rest (AES-256)
- [ ] HIPAA encryption in transit (TLS 1.2+)
- [ ] GDPR data retention policies
- [ ] CCPA opt-out support
- [ ] Audit logs for all access
- [ ] User consent collection
- [ ] Data breach notification plan
- [ ] Regular security audits
- [ ] Penetration testing
- [ ] Disaster recovery plan

---

## 🚀 Deployment Checklist

- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] Redis cache initialized
- [ ] Webhook endpoints registered
- [ ] SSL certificates installed
- [ ] Load balancer configured
- [ ] Database backups scheduled
- [ ] Monitoring alerts set up
- [ ] Error tracking configured (Sentry)
- [ ] Analytics events streaming

---

**API Version**: 1.0
**Last Updated**: February 16, 2026
**Status**: Ready for Production ✅
