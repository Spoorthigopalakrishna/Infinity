# Patient Profile Form Component — Documentation

## Overview

The `PatientProfileForm` is a reusable React component that provides a complete CRUD form interface for patient data management. It uses **React Hook Form** for efficient form state management and validation, and **Tailwind CSS** for styling.

---

## Form Structure

### Data Model

```typescript
interface PatientFormData {
  firstName: string;        // Required
  lastName: string;         // Required
  dateOfBirth: string;      // Required (ISO format: YYYY-MM-DD)
  gender: string;           // Optional (enum: male, female, other, prefer-not-to-say)
  phoneNumber: string;      // Optional
  email: string;            // Optional
  address: string;          // Optional (textarea)
  medicalHistory: string;   // Optional (textarea)
}
```

---

## Component Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `onSubmit` | `(data: PatientFormData) => Promise<void> \| void` | Required | Callback function triggered on form submission |
| `initialData` | `Partial<PatientFormData>` | `undefined` | Pre-fill form fields for update scenario |
| `isLoading` | `boolean` | `false` | Disables form while loading (e.g., during API call) |
| `submitButtonLabel` | `string` | `"Save Patient"` | Custom label for submit button |

---

## Validation Rules

### Required Fields

1. **First Name**
   - Minimum 2 characters
   - Letters only (no numbers or special characters)

2. **Last Name**
   - Minimum 2 characters
   - Letters only

3. **Date of Birth**
   - Valid date format (date input)
   - Age must be between 0 and 120 years

### Optional Fields with Patterns

1. **Phone Number**
   - Regex: `/^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/`
   - Accepts formats: `+1-555-123-4567`, `(555) 123-4567`, `555.123.4567`, etc.

2. **Email**
   - Regex: `/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i`
   - Standard email validation

### No Validation

- Gender (dropdown)
- Address (textarea)
- Medical History (textarea)

---

## Key Features

### ✅ Validation Handling

- **Real-time validation**: Triggered on blur (`mode: 'onBlur'`)
- **Error display**: Red border on invalid fields with clear error messages
- **Error alert**: Summary alert at the top when validation fails
- **Disabled state**: Submit button disabled while form is submitting

### ✅ Create Scenario

```typescript
<PatientProfileForm
  onSubmit={handleCreatePatient}
  submitButtonLabel="Create Patient"
/>
```

- Form starts empty
- Form resets after successful submission (via `onSubmit` callback)
- Page title: "Create Patient Profile"

### ✅ Update Scenario

```typescript
<PatientProfileForm
  onSubmit={handleUpdatePatient}
  initialData={existingPatientData}
  submitButtonLabel="Update Patient"
/>
```

- Form pre-fills with `initialData`
- Form retains values after submission (no reset)
- Page title: "Update Patient Profile"

### ✅ Responsive Design

- **Mobile**: Single column layout (stacked fields)
- **Tablet/Desktop**: Two-column grid layout
- Breakpoint: `md` (768px)

### ✅ Accessibility

- Semantic HTML with proper `<form>` structure
- `<label>` elements linked to inputs via `htmlFor` attributes
- Required field indicators (`*` in red)
- Error messages associated with fields
- ARIA-friendly Tailwind classes

---

## Form Layout

```
┌─────────────────────────────────────────┐
│ Create Patient Profile                  │
│ Enter patient information below...      │
├─────────────────────────────────────────┤
│ ⚠️ Errors (if any)                      │
├─────────────────────────────────────────┤
│ [First Name]          [Last Name]       │
│ [Date of Birth]       [Gender]          │
│ [Phone Number]        [Email]           │
│ [Address Textarea]                      │
│ [Medical History Textarea]              │
├─────────────────────────────────────────┤
│ [Save Patient]  [Reset]                 │
└─────────────────────────────────────────┘
```

---

## Usage Example

### Basic Create Example

```typescript
import PatientProfileForm from '@/components/forms/PatientProfileForm';

function CreatePatientPage() {
  const handleSubmit = async (data) => {
    const response = await fetch('/api/patients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      throw new Error('Failed to create patient');
    }
  };

  return <PatientProfileForm onSubmit={handleSubmit} />;
}
```

### Update with Data Fetching

```typescript
function EditPatientPage({ patientId }) {
  const [patient, setPatient] = useState(null);

  useEffect(() => {
    fetch(`/api/patients/${patientId}`)
      .then(res => res.json())
      .then(data => setPatient(data));
  }, [patientId]);

  const handleUpdate = async (data) => {
    await fetch(`/api/patients/${patientId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  };

  return (
    <PatientProfileForm
      onSubmit={handleUpdate}
      initialData={patient}
      submitButtonLabel="Update Patient"
    />
  );
}
```

---

## Form State Management

### React Hook Form Configuration

```typescript
useForm<PatientFormData>({
  mode: 'onBlur',              // Validate on field blur
  defaultValues: { ... }       // Pre-filled from initialData
})
```

### Available Hooks

- `register()` — Register fields for validation
- `handleSubmit()` — Wrapper for form submission
- `formState.errors` — Object containing field errors
- `formState.isSubmitting` — True while form is submitting
- `watch()` — Watch specific field values
- `reset()` — Reset form to initial state

---

## Styling with Tailwind CSS

### Input States

| State | Classes |
|-------|---------|
| Normal | `border-gray-300` |
| Error | `border-red-500 bg-red-50` |
| Focused | `focus:ring-2 focus:ring-blue-500 focus:border-transparent` |
| Disabled | `disabled:opacity-50` |

### Color Palette

- **Primary**: Blue (`blue-600`, `blue-700`)
- **Error**: Red (`red-500`, `red-50`)
- **Text**: Gray (`gray-900`, `gray-700`, `gray-600`)
- **Borders**: Gray (`gray-300`)

---

## Error Messages

All validation messages are user-friendly and specific:

| Field | Error Message |
|-------|---------------|
| First Name | "First name is required" / "First name must be at least 2 characters" / "First name can only contain letters" |
| Last Name | Similar to First Name |
| Date of Birth | "Date of birth is required" / "Please enter a valid date of birth" |
| Phone Number | "Please enter a valid phone number" |
| Email | "Please enter a valid email address" |

---

## Integration Checklist

- [ ] Import component in your page
- [ ] Implement `onSubmit` handler with API call
- [ ] For update: fetch and pass `initialData`
- [ ] Handle loading states with `isLoading` prop
- [ ] Customize `submitButtonLabel` if needed
- [ ] Test create and update scenarios
- [ ] Verify error validation on blur
- [ ] Test responsive layout on mobile/tablet

---

## Browser Support

- Modern browsers supporting ES6+ and CSS Grid
- Mobile-friendly on iOS Safari 12+ and Chrome Mobile

---

## Notes

- Form uses `onBlur` validation mode for better UX (not on every keystroke)
- Phone and email validation are optional fields (use pattern only if provided)
- Date validation ensures realistic age ranges (0-120 years)
- Component is fully reusable across the application for any patient CRUD operation

