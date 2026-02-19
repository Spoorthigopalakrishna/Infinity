# Multi-Step Symptom Checker Form - Complete Documentation

## 📋 Overview

This is a production-ready, multi-step symptom checker form designed for healthcare applications. It collects symptom data from patients through a structured, user-friendly interface while maintaining WCAG accessibility compliance.

### Key Features

- ✅ **3-Step Progressive Form** - Reduces cognitive load
- ✅ **Real-time Validation** - Validates before proceeding
- ✅ **Mobile-First Design** - Responsive on all devices
- ✅ **Accessibility Compliant** - WCAG 2.1 Level AA
- ✅ **Pre-filled Patient Context** - Age, gender, pregnancy status
- ✅ **Searchable Symptom List** - 36+ predefined symptoms
- ✅ **Emergency Warnings** - Auto-detects severe symptoms
- ✅ **Comprehensive Data Collection** - Medical history integration
- ✅ **Confirmation Screen** - Review before submission
- ✅ **Type-Safe** - Full TypeScript support

---

## 🎯 Component Structure

### Main Components

```
src/components/forms/SymptomChecker/
├── SymptomCheckerForm.tsx       # Main orchestrator component
├── Step1SymptomSelection.tsx    # Symptom selection interface
├── Step2SymptomDetails.tsx      # Severity/duration collection
├── Step3AdditionalInfo.tsx      # Medical history & notes
└── index.ts                      # Barrel export
```

### Supporting Utilities

```
src/lib/
├── symptomCheckerData.ts        # Predefined symptoms & conditions
└── symptomCheckerValidation.ts  # Zod validation schemas

src/types/
└── symptomChecker.ts            # TypeScript type definitions
```

---

## 🧩 UX Flow Diagram

```
START
  ↓
┌─────────────────────────────┐
│   Step 1: Symptom Selection │  Search or browse by category
│   - Select symptoms         │  Multi-select enabled
│   - Search functionality    │  "Other" option available
└──────────┬──────────────────┘
           ↓
        Validate: Min 1 symptom
           ↓
┌─────────────────────────────┐
│  Step 2: Symptom Details    │  For EACH selected symptom:
│  - Severity (Mild/Mod/Sev)  │  - Severity
│  - Duration (5 options)     │  - Duration
│  - Onset (Sudden/Gradual)   │  - Onset type
└──────────┬──────────────────┘
           ↓
        Validate: All symptoms detailed
           ↓
┌─────────────────────────────┐
│  Step 3: Additional Info    │  - Travel history
│  - Travel history           │  - Chronic conditions
│  - Chronic conditions       │  - Current medications
│  - Current medications      │  - Free-text notes
│  - Additional notes         │  - Pregnancy status (if female)
└──────────┬──────────────────┘
           ↓
        Validate: Optional (all can be skipped)
           ↓
┌─────────────────────────────┐
│  Review & Confirmation      │  - Summary of responses
│  - Emergency warning check  │  - Disclaimer
│  - Confirm before submit    │  - Emergency hotline
└──────────┬──────────────────┘
           ↓
      SUBMIT → API Call
           ↓
        SUCCESS / ERROR
```

---

## 💾 Data Structure & JSON Schema

### Submission Payload Example

```json
{
  "patientId": "pat_12345",
  "age": 35,
  "gender": "female",
  "pregnancyStatus": "no",
  "symptoms": [
    {
      "symptomId": "sym_001",
      "symptomName": "Cough",
      "severity": "moderate",
      "duration": "4-7 days",
      "onsetType": "gradual"
    },
    {
      "symptomId": "sym_022",
      "symptomName": "Fever",
      "severity": "mild",
      "duration": "1-3 days",
      "onsetType": "sudden"
    }
  ],
  "additionalInfo": {
    "notes": "Started after visiting family with similar symptoms. Taking over-the-counter pain relief.",
    "recentTravel": true,
    "chronicConditions": ["cond_003"],
    "currentMedications": "Aspirin 500mg as needed, Lisinopril 10mg daily",
    "pregnancyStatus": "no"
  },
  "submittedAt": "2026-02-16T15:30:45.123Z",
  "hasSevereSymptoms": false,
  "formVersion": "1.0"
}
```

### TypeScript Types

```typescript
interface SymptomCheckerSubmission {
  patientId: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  pregnancyStatus?: 'yes' | 'no' | 'unknown';
  symptoms: SymptomDetail[];
  additionalInfo: AdditionalInfo;
  submittedAt: string; // ISO timestamp
  hasSevereSymptoms: boolean;
  formVersion: string;
}

interface SymptomDetail {
  symptomId: string;
  symptomName: string;
  severity: 'mild' | 'moderate' | 'severe';
  duration: '< 24 hours' | '1-3 days' | '4-7 days' | '1-2 weeks' | '> 2 weeks';
  onsetType: 'sudden' | 'gradual';
}

interface AdditionalInfo {
  notes: string; // max 500 chars
  recentTravel: boolean;
  chronicConditions: string[]; // condition IDs
  currentMedications: string;
  pregnancyStatus?: 'yes' | 'no' | 'unknown';
}
```

---

## 🔧 Implementation Guide

### 1. Basic Usage

```tsx
import { SymptomCheckerForm } from '@/components/forms/SymptomChecker';
import type { PatientContext, SymptomCheckerSubmission } from '@/types/symptomChecker';

function SymptomCheckPage() {
  const patientContext: PatientContext = {
    patientId: 'pat_123',
    age: 35,
    gender: 'female',
    pregnancyStatus: 'no',
  };

  const handleSubmit = async (data: SymptomCheckerSubmission) => {
    const response = await fetch('/api/symptoms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error('Submission failed');
    console.log('Symptom report submitted');
  };

  return (
    <SymptomCheckerForm
      patientContext={patientContext}
      onSubmit={handleSubmit}
    />
  );
}
```

### 2. With Custom Callbacks

```tsx
<SymptomCheckerForm
  patientContext={patientContext}
  onSubmit={handleSubmit}
  isLoading={false}
  showConfirmation={true}
  onCancel={() => navigate(-1)}
/>
```

### 3. Validation & Error Handling

```tsx
import {
  validateSymptomSubmission,
  validateStep1,
  validateStep2,
  validateStep3,
} from '@/lib/symptomCheckerValidation';

// Validate individual steps
const step1Validation = validateStep1({
  selectedSymptomIds: ['sym_001', 'sym_022'],
});

if (!step1Validation.valid) {
  console.error('Step 1 errors:', step1Validation.errors);
}

// Validate complete submission
const validation = validateSymptomSubmission(submissionData);
if (!validation.valid) {
  console.error('Submission errors:', validation.errors);
} else {
  console.log('Valid data:', validation.data);
}
```

### 4. API Integration

```typescript
// Backend endpoint example (Node.js/Express)
app.post('/api/symptoms', async (req, res) => {
  try {
    const submission = req.body as SymptomCheckerSubmission;

    // Validate
    const validation = validateSymptomSubmission(submission);
    if (!validation.valid) {
      return res.status(400).json({
        error: 'Invalid submission',
        details: validation.errors,
      });
    }

    // Process
    const saved = await SymptomReport.create({
      patientId: submission.patientId,
      data: submission,
      status: 'pending_review',
      createdAt: new Date(),
    });

    // Queue for doctor review
    await notifyDoctors(submission);

    res.json({ success: true, reportId: saved.id });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});
```

---

## ✅ Validation Logic

### Step 1 Validation
- ✓ Minimum 1 symptom selected
- ✓ Maximum 20 symptoms selected
- ✓ Symbols cannot be duplicated

### Step 2 Validation
- ✓ All non-custom symptoms must have details
- ✓ Severity must be: mild | moderate | severe
- ✓ Duration must match predefined options
- ✓ Onset must be: sudden | gradual

### Step 3 Validation
- ✓ Notes cannot exceed 500 characters
- ✓ Chronic conditions must be valid IDs
- ✓ Pregnancy status required for female patients

### Full Submission Validation
- ✓ Patient ID provided
- ✓ Age: 0-150
- ✓ Gender: male | female | other
- ✓ Symptoms array not empty
- ✓ Additional info properly formatted
- ✓ Timestamp in ISO format

---

## 🚨 Edge Cases & Error Handling

### Edge Case 1: Custom Symptom Selection
**Scenario**: User selects "Other" symptom

**Handling**:
```tsx
// Step 1: Shows input field for custom symptom
// Step 2: Skips detailed questions (handled in Step 3 notes)
// Step 3: Reminder to describe in additional notes field
```

### Edge Case 2: Severe Symptoms Detected
**Scenario**: User selects "Severe" for any symptom

**Handling**:
```tsx
// Step 2: Shows prominent warning banner
// Confirmation: Emphasizes emergency hotline information
// Does NOT block submission (patient autonomy)
```

### Edge Case 3: Female Patient Gender
**Scenario**: Pregnancy status needs context

**Handling**:
```tsx
// Step 3: Shows pregnancy status section
// Default: "I prefer not to say"
// Relevant for medication/symptom interpretation
```

### Edge Case 4: Multiple Severe Symptoms
**Scenario**: Patient has severe + moderate + mild

**Handling**:
```tsx
// Flags as hasSevereSymptoms: true
// Emergency warning displayed on confirmation
// All symptoms still submitted normally
```

### Edge Case 5: Form Abandonment
**Scenario**: User navigates away mid-form

**Handling**:
```tsx
// No auto-save (privacy consideration)
// No data retention after page close
// User must restart if they return
```

### Edge Case 6: Network Failure During Submit
**Scenario**: Submission fails due to network error

**Handling**:
```tsx
// Error message displayed in confirmation step
// User can retry submission
// Form data retained in memory
// Manual error reporting option
```

---

## 🎨 UX/Design Principles

### 1. Cognitive Load Reduction
- **Progressive Disclosure**: One step at a time
- **Grouped Information**: Related fields together
- **Clear Labels**: Plain English, no medical jargon
- **Smart Defaults**: Pre-selected common options

### 2. Accessibility (WCAG 2.1 Level AA)
- ✅ Keyboard navigation (Tab, Shift+Tab, Enter)
- ✅ Screen reader support (ARIA labels)
- ✅ Color contrast ≥ 4.5:1
- ✅ Focus indicators visible
- ✅ Semantic HTML (buttons, labels, fieldsets)
- ✅ Error messages linked to fields

### 3. Mobile-First Responsive
```
Mobile (< 768px):
- Single column layout
- Full-width buttons
- Touch-friendly sizes (44px minimum)
- Expandable accordion sections

Tablet (768px - 1024px):
- 2-column grid where appropriate
- Comfortable spacing
- Optimized for landscape

Desktop (> 1024px):
- 3-column layouts possible
- Advanced visualization
- Tooltip support
```

### 4. Visual Feedback
- **Progress Indicator**: Shows current step (Step 1 of 3)
- **Button States**: Disabled when invalid
- **Validation Messages**: Red for errors, green for success
- **Loading States**: Spinner during submission
- **Success Confirmation**: Checkmark icon

---

## 🔐 Security Considerations

### Data Protection
```tsx
// NEVER store sensitive data in localStorage
// Use secure HTTP POST only
// Encrypt in transit (HTTPS)
// Validate server-side (never trust client)
// Sanitize user inputs
// Rate limit submissions (prevent spam)
```

### Privacy
```tsx
// No automatic form saving
// User consent before data collection
// Privacy notice in Step 3
// Data retention policy clear
// HIPAA-compliant backend required
```

---

## 📊 Symptom Categories (36 Total)

### Respiratory (5 symptoms)
- Cough, Shortness of Breath, Sore Throat, Sneezing, Runny/Congested Nose

### Digestive (7 symptoms)
- Nausea, Vomiting, Diarrhea, Constipation, Abdominal Pain, Appetite Loss, Indigestion

### Neurological (5 symptoms)
- Headache, Dizziness, Fatigue, Brain Fog, Memory Issues

### Pain (4 symptoms)
- Back Pain, Joint Pain, Muscle Ache, Chest Pain

### Fever/General (3 symptoms)
- Fever, Chills, Night Sweats

### Skin (3 symptoms)
- Rash, Itching, Acne

### Eye (3 symptoms)
- Eye Pain, Blurred Vision, Eye Redness

### Ear (2 symptoms)
- Ear Pain, Hearing Loss

### Mental (3 symptoms)
- Anxiety, Depression, Sleep Issues

### Other (1 symptom)
- Custom symptom entry

---

## 🧪 Testing Checklist

### Unit Tests
```typescript
// src/__tests__/SymptomCheckerForm.test.tsx

describe('SymptomCheckerForm', () => {
  it('should initialize with Step 1', () => {});
  it('should validate step 1 before proceeding', () => {});
  it('should show severe symptom warning', () => {});
  it('should show pregnancy status for females', () => {});
  it('should submit valid data', () => {});
  it('should handle submission errors', () => {});
});
```

### Integration Tests
```typescript
describe('SymptomCheckerForm Integration', () => {
  it('should flow through all 3 steps', () => {});
  it('should maintain data across steps', () => {});
  it('should show confirmation', () => {});
  it('should submit and handle response', () => {});
});
```

### Accessibility Tests
```
- Keyboard navigation (all controls accessible via Tab)
- Screen reader (all text and labels announced)
- Color contrast (≥ 4.5:1 ratio)
- Focus indicators (always visible)
- Form labels (properly associated with inputs)
```

### User Testing Scenarios
1. **Happy Path**: Select symptoms → provide details → submit
2. **Edge Case**: Select multiple severe symptoms
3. **Mobile**: Complete form on phone/tablet
4. **Error Recovery**: Fix validation errors and proceed
5. **Accessibility**: Navigate using keyboard only

---

## 🚀 Performance Optimization

### Bundle Size
- Component: ~45 KB (minified)
- Types: ~8 KB
- Validation: ~12 KB
- Data: ~15 KB
- **Total: ~80 KB**

### Rendering Performance
```tsx
// Memoization prevents unnecessary re-renders
const Step1 = memo(Step1SymptomSelection);
const Step2 = memo(Step2SymptomDetails);
const Step3 = memo(Step3AdditionalInfo);
```

### Search Optimization
```tsx
// Debounced search to reduce re-renders
const [searchQuery, setSearchQuery] = useState('');
const debouncedSearch = useMemo(
  () => debounce((query) => {
    filteredResults = searchSymptoms(query);
  }, 300),
  []
);
```

---

## 📱 Responsive Breakpoints

```css
/* Mobile: 0px - 640px */
/* Tablet: 641px - 1024px */
/* Desktop: 1025px+ */

/* This form uses:
   - grid-cols-1: Mobile
   - md:grid-cols-2: Tablet+
   - lg:grid-cols-3: Desktop (Step 2)
*/
```

---

## 🔄 Backend Integration Checklist

- [ ] Create `/api/symptoms` POST endpoint
- [ ] Implement rate limiting (e.g., 1 per minute per patient)
- [ ] Store submission with status field
- [ ] Set up notification for doctors
- [ ] Implement data archival after 30 days
- [ ] Create audit logs for access
- [ ] Add HIPAA compliance logging
- [ ] Implement data export functionality
- [ ] Create analytics dashboard
- [ ] Set up backup & disaster recovery

---

## 🎓 Next Steps

1. **Customize Symptom List**: Extend `SYMPTOM_LIST` with domain-specific symptoms
2. **Add Integrations**: Connect to patient records, doctor notifications
3. **Implement Analytics**: Track common symptom patterns
4. **Add I18n**: Support multiple languages
5. **Mobile App**: Build React Native version
6. **AI Enhancement**: Add symptom suggestions based on patient history

---

## 📚 File Reference

| File | Purpose | Lines |
|------|---------|-------|
| `SymptomCheckerForm.tsx` | Main orchestrator | 380 |
| `Step1SymptomSelection.tsx` | Symptom search/select | 220 |
| `Step2SymptomDetails.tsx` | Details collection | 380 |
| `Step3AdditionalInfo.tsx` | Medical history | 320 |
| `symptomCheckerData.ts` | Predefined data | 250 |
| `symptomCheckerValidation.ts` | Zod schemas | 190 |
| `symptomChecker.ts` (types) | Type definitions | 120 |

---

## 💬 Support & Troubleshooting

### Common Issues

**Q: How do I customize the symptom list?**
A: Edit `src/lib/symptomCheckerData.ts` and add to `SYMPTOM_LIST` array.

**Q: How do I change the number of steps?**
A: Modify the form flow in `SymptomCheckerForm.tsx` - though 3 is optimal for UX.

**Q: How do I add new validation rules?**
A: Update schemas in `src/lib/symptomCheckerValidation.ts`.

**Q: How do I integrate with my backend?**
A: Pass your submit handler to the `onSubmit` prop and implement `/api/symptoms`.

---

## 📞 Contact & Support

For issues, questions, or enhancements:
- 📧 Email: support@healthcareapp.com
- 🐛 Bug Reports: GitHub Issues
- 💡 Feature Requests: GitHub Discussions
- 📖 Documentation: https://docs.healthcareapp.com

---

**Version**: 1.0
**Last Updated**: February 16, 2026
**Status**: Production Ready ✅
