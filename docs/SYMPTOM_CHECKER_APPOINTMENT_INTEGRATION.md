# Symptom Checker - Appointment Booking Integration

## Overview

The Symptom Checker has been integrated into the appointment booking flow as **Step 5** - a pre-visit form that appears after appointment confirmation and before final completion.

## Integration Flow

```
Step 1: Select Doctor
    ↓
Step 2: Choose Date
    ↓
Step 3: Pick Time Slot
    ↓
Step 4: Confirm Booking (appointment is created)
    ↓
Step 5: Fill Symptoms (NEW - Optional but recommended)
    ↓
Complete → Redirect to My Appointments
```

## How It Works

### Accessing the Flow
Patients access the symptom checker through the normal appointment booking flow:
- Navigate to `/patient/appointments/book`
- Complete Steps 1-4 (doctor selection, date, time)
- After confirming the appointment, proceed to Step 5 (symptoms)

### Features

**Step 5 - Symptom Collection:**
- **Optional but recommended**: Patients can fill in symptoms or skip directly to completion
- **Patient context pre-filled**: Age, gender, pregnancy status (if available from patient profile)
- **Appointment linked**: Symptoms are associated with the specific appointment
- **Simplified UI**: Progress indicators hidden, compact form layout
- **Skip option**: "Back" button allows skipping symptoms entirely

### Component Props

The `SymptomCheckerForm` now accepts:

```tsx
interface SymptomCheckerFormProps {
  patientContext?: PatientContext;      // Optional patient data
  patientId?: string;                   // Direct patient ID
  appointmentId?: string;               // Links symptoms to appointment
  onSubmit: (data: SymptomCheckerSubmission) => Promise<void>;
  isLoading?: boolean;
  showConfirmation?: boolean;
  onCancel?: () => void;
  isEmbedded?: boolean;                 // NEW: Embedded mode (no wrapper, simplified UI)
}
```

## Code Changes

### Files Modified

1. **BookAppointmentPage.tsx**
   - Added Step 5 to steps array with Stethoscope icon
   - Imported `SymptomCheckerForm` component
   - Modified `handleNext()` to trigger appointment submission at Step 4
   - New `handleSymptomSubmit()` function for symptom submission
   - Added state management for `appointmentId`
   - Updated navigation logic for 5-step flow

2. **SymptomCheckerForm.tsx**
   - Added `patientId`, `appointmentId`, and `isEmbedded` props
   - Made `patientContext` optional
   - Updated submission logic to support both standalone and embedded modes
   - Modified form rendering to hide progress in embedded mode
   - Updated button logic to skip confirmation step when embedded
   - Fixed patientContext references to handle undefined values

3. **symptomChecker.ts (Types)**
   - Extended `AdditionalInfo` interface with optional `appointmentId` field
   - Allows tracking which appointment symptoms are associated with

4. **App.tsx**
   - Removed standalone `/patient/symptom-checker` route
   - Removed import for `PatientSymptomCheckerPage`
   - Symptom checker now only accessible through appointment booking

## User Experience

### Before
Patients completed appointment booking in 4 steps without any symptom information collection.

### After
Patients can optionally provide symptom information immediately after booking, which helps the doctor prepare:
- **Better preparation**: Doctor reviews symptoms before appointment
- **Faster consultation**: Less time spent explaining symptoms during appointment
- **Better care**: Doctor can research and prepare relevant information
- **Complete records**: Symptom data linked to specific appointments

## Data Structure

When symptoms are submitted, the appointment receives associated data:

```typescript
{
  patientId: string;
  appointmentId?: string;  // Links to specific appointment
  symptoms: Array<{
    symptomId: string;
    symptomName: string;
    severity: 'mild' | 'moderate' | 'severe';
    duration: '< 24 hours' | '1-3 days' | '4-7 days' | '1-2 weeks' | '> 2 weeks';
    onsetType: 'sudden' | 'gradual';
  }>;
  additionalInfo: {
    notes: string;
    recentTravel: boolean;
    chronicConditions: string[];
    currentMedications: string;
    appointmentId?: string;
  };
  // ... other fields
}
```

## Backend Integration Points

To complete the integration, the backend should:

1. **Store symptom data** with appointment reference
   ```sql
   ALTER TABLE appointments ADD COLUMN symptom_data JSONB;
   CREATE TABLE appointment_symptoms (
     id UUID PRIMARY KEY,
     appointment_id UUID REFERENCES appointments(id),
     symptom_data JSONB,
     created_at TIMESTAMP
   );
   ```

2. **Update API endpoint** to accept symptom data
   ```
   POST /api/appointments/:appointmentId/symptoms
   Body: { symptoms, additionalInfo }
   ```

3. **Retrieve symptoms** with appointment details
   ```
   GET /api/appointments/:appointmentId
   Response includes symptom data
   ```

## Testing Checklist

- [ ] Complete appointment booking through Step 4
- [ ] Verify Step 5 appears after booking
- [ ] Select symptoms and provide details
- [ ] Submit symptoms successfully
- [ ] Verify redirect to My Appointments
- [ ] Check that symptoms are optional (can skip)
- [ ] Verify form validation works
- [ ] Test with pre-filled patient data
- [ ] Test mobile responsiveness

## Future Enhancements

1. **Doctor Dashboard**: Display symptoms on appointment details
2. **Email Notification**: Send doctor symptom summary before appointment
3. **Analytics**: Track which symptoms are most common for each doctor
4. **Follow-up**: Enable symptom updates before/after appointments
5. **AI Analysis**: Provide preliminary assessment based on symptoms
6. **Integration with Medical History**: Auto-fill known chronic conditions

## Notes

- Patients can still access the standalone symptom checker by modifying routes if needed
- The form gracefully handles missing patient context (uses defaults)
- Appointment is created BEFORE symptoms are collected (Step 4)
- If patients don't fill symptoms, appointment booking is still complete
