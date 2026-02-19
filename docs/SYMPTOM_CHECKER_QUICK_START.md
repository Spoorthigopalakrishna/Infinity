# Symptom Checker Form - Quick Start Guide

## 🚀 5-Minute Setup

### 1. Import the Component

```tsx
import { SymptomCheckerForm } from '@/components/forms/SymptomChecker';
import type { PatientContext, SymptomCheckerSubmission } from '@/types/symptomChecker';
```

### 2. Prepare Patient Data

```tsx
const patientContext: PatientContext = {
  patientId: 'pat_123',
  age: 35,
  gender: 'female',
  pregnancyStatus: 'no',
};
```

### 3. Handle Submission

```tsx
const handleSubmit = async (data: SymptomCheckerSubmission) => {
  await fetch('/api/symptoms', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};
```

### 4. Render the Form

```tsx
<SymptomCheckerForm
  patientContext={patientContext}
  onSubmit={handleSubmit}
/>
```

---

## 📁 File Structure

```
src/
├── components/
│   └── forms/
│       └── SymptomChecker/
│           ├── SymptomCheckerForm.tsx          ← Main component
│           ├── Step1SymptomSelection.tsx       ← Symptoms
│           ├── Step2SymptomDetails.tsx         ← Details
│           ├── Step3AdditionalInfo.tsx         ← Additional
│           ├── SymptomCheckerExample.tsx       ← Example usage
│           └── index.ts                        ← Exports
│
├── lib/
│   ├── symptomCheckerData.ts                   ← Symptoms list
│   └── symptomCheckerValidation.ts             ← Validation
│
└── types/
    └── symptomChecker.ts                       ← Types
```

---

## 🎯 Core Types

```typescript
// Main props interface
interface SymptomCheckerFormProps {
  patientContext: PatientContext;      // Patient age, gender, etc.
  onSubmit: (data: SymptomCheckerSubmission) => Promise<void>;
  isLoading?: boolean;                  // Loading state during submit
  showConfirmation?: boolean;           // Show review step
  onCancel?: () => void;                // Cancel handler
}

// Patient info (pre-filled from profile)
interface PatientContext {
  patientId: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  pregnancyStatus?: 'yes' | 'no' | 'unknown';
}

// Final submission payload
interface SymptomCheckerSubmission {
  patientId: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  symptoms: SymptomDetail[];
  additionalInfo: AdditionalInfo;
  submittedAt: string;
  hasSevereSymptoms: boolean;
}
```

---

## ✅ Validation Rules

### Step 1: Symptom Selection
- ✓ Minimum 1 symptom
- ✓ Maximum 20 symptoms
- ✓ No duplicates

### Step 2: Symptom Details
- ✓ Each symptom must have:
  - Severity (mild/moderate/severe)
  - Duration (5 options)
  - Onset (sudden/gradual)

### Step 3: Additional Info
- ✓ Optional but:
  - Notes ≤ 500 characters
  - Valid condition IDs
  - Pregnancy status for females

---

## 🎨 Customization Examples

### Custom Styling

```tsx
<div className="custom-container">
  <SymptomCheckerForm
    patientContext={patientContext}
    onSubmit={handleSubmit}
  />
</div>

<style>{`
  .custom-container :global([role="button"]) {
    border-radius: 8px;
    font-weight: 600;
  }
`}</style>
```

### Add Custom Symptoms

```typescript
// src/lib/symptomCheckerData.ts

SYMPTOM_LIST.push({
  id: 'sym_custom_001',
  name: 'Chronic Fatigue',
  category: 'neurological',
  description: 'Extreme tiredness not relieved by rest',
});
```

### Modify Categories

```typescript
// Add new category
const SYMPTOM_CATEGORIES = {
  ...existing,
  cardiac: {
    label: 'Heart & Cardiac',
    icon: '❤️',
    color: 'red',
  },
};
```

---

## 🧪 Testing Examples

### Unit Test

```typescript
import { render, screen } from '@testing-library/react';
import { SymptomCheckerForm } from '@/components/forms/SymptomChecker';

describe('SymptomCheckerForm', () => {
  it('renders step 1', () => {
    render(
      <SymptomCheckerForm
        patientContext={mockPatient}
        onSubmit={jest.fn()}
      />
    );
    expect(screen.getByText(/what symptoms/i)).toBeInTheDocument();
  });

  it('shows severe symptom warning', async () => {
    // User selects severe symptom
    // Assert warning appears
  });

  it('submits with valid data', async () => {
    const onSubmit = jest.fn();
    // Select symptoms, provide details, submit
    // Assert onSubmit called with correct data
  });
});
```

---

## 🔗 API Integration

### Backend Endpoint

```typescript
POST /api/symptom-reports

Request:
{
  "patientId": "pat_123",
  "age": 35,
  "gender": "female",
  "symptoms": [...],
  "additionalInfo": {...},
  "submittedAt": "2026-02-16T15:30:45.123Z"
}

Response:
{
  "success": true,
  "reportId": "rpt_456",
  "status": "pending_review"
}

Error Response:
{
  "error": "Validation failed",
  "details": {"field": "error message"}
}
```

---

## 📊 Data Examples

### Minimal Valid Submission

```json
{
  "patientId": "pat_1",
  "age": 25,
  "gender": "male",
  "symptoms": [
    {
      "symptomId": "sym_001",
      "symptomName": "Cough",
      "severity": "mild",
      "duration": "1-3 days",
      "onsetType": "sudden"
    }
  ],
  "additionalInfo": {
    "notes": "",
    "recentTravel": false,
    "chronicConditions": [],
    "currentMedications": ""
  },
  "submittedAt": "2026-02-16T15:30:45.123Z",
  "hasSevereSymptoms": false
}
```

### Full Complex Submission

```json
{
  "patientId": "pat_123",
  "age": 45,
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
      "severity": "severe",
      "duration": "1-3 days",
      "onsetType": "sudden"
    }
  ],
  "additionalInfo": {
    "notes": "Started after visiting family. Taking OTC cold medicine.",
    "recentTravel": true,
    "chronicConditions": ["cond_002", "cond_003"],
    "currentMedications": "Lisinopril 10mg daily, Aspirin 500mg as needed",
    "pregnancyStatus": "no"
  },
  "submittedAt": "2026-02-16T15:30:45.123Z",
  "hasSevereSymptoms": true,
  "formVersion": "1.0"
}
```

---

## 🚨 Common Issues

| Issue | Solution |
|-------|----------|
| Form doesn't render | Check imports and ensure `PatientContext` is provided |
| Validation fails | Ensure all required fields are populated |
| No symptoms appear | Verify `symptomCheckerData.ts` file is present |
| Submit button disabled | Check that at least 1 symptom is selected |
| Type errors | Import types from `@/types/symptomChecker` |

---

## 🎓 Best Practices

1. **Always validate on backend** - Don't trust client-side validation
2. **Use HTTPS** - Encrypt health data in transit
3. **Rate limit submissions** - Prevent abuse (1 per minute per patient)
4. **Store timestamps** - Track when reports were submitted
5. **Maintain audit logs** - HIPAA compliance requires tracking access
6. **Handle errors gracefully** - Show user-friendly messages
7. **Test accessibility** - Use keyboard navigation and screen readers
8. **Mobile first** - Design for small screens first

---

## 📞 Support

- **Documentation**: `docs/SYMPTOM_CHECKER_DOCUMENTATION.md`
- **Examples**: `src/components/forms/SymptomChecker/SymptomCheckerExample.tsx`
- **Types**: `src/types/symptomChecker.ts`
- **Data**: `src/lib/symptomCheckerData.ts`

---

**Ready to use! 🎉**

Version 1.0 | February 2026
