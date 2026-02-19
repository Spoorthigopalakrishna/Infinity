# Symptom Checker Form - Visual & Flow Reference

## 🎯 Form Flow Overview

```
┌─────────────────────────────────────────────────────────┐
│          MULTI-STEP SYMPTOM CHECKER FORM               │
└─────────────────────────────────────────────────────────┘

STEP 1: SYMPTOM SELECTION
───────────────────────────────────────────────────────────
What symptoms are you experiencing?

[Search Box] 🔍 Search symptoms...

[Category Tabs]
├─ All | 🫁 Respiratory | 🤢 Digestive | 🧠 Neurological
├─ ⚡ Pain | 🌡️ Fever | 🩹 Skin | 👁️ Eye
├─ 👂 Ear | 😊 Mental | ❓ Other
└─

[Symptom List - Scrollable Grid]
┌─────────────────────────────────────────┐
│ ☐ Cough                                 │
│   Persistent coughing                   │
│                                         │
│ ☑ Fever                                 │
│   High body temperature                 │
│                                         │
│ ☐ Shortness of Breath                  │
│   Difficulty breathing                  │
│                                         │
│ ☑ Sore Throat                           │
│   Pain or scratchy feeling              │
└─────────────────────────────────────────┘

[Status Bar]
✓ 2 symptoms selected

[Buttons]
[Previous - Disabled]  [Next - Enabled]


STEP 2: SYMPTOM DETAILS
───────────────────────────────────────────────────────────
Tell us more about each symptom

⚠️ [Alert Banner]
   You've indicated severe symptoms.
   If experiencing emergency, call 911.

[Expandable Symptom 1]
┌─────────────────────────────────────────┐
│ ● Fever                                 │
│   Mild • 1-3 days                       │
│                                         │
│   [Expand ▼]                            │
└─────────────────────────────────────────┘

[Expanded Details]
┌─────────────────────────────────────────┐
│ How severe is this symptom?             │
│ ○ Mild - Noticeable but not interfering │
│ ●  Moderate - Uncomfortable and         │
│     affecting some activities           │
│ ○ Severe - Significantly interfering    │
│                                         │
│ How long have you had this symptom?     │
│ ○ < 24 hours                            │
│ ● 1-3 days                              │
│ ○ 4-7 days                              │
│ ○ 1-2 weeks                             │
│ ○ > 2 weeks                             │
│                                         │
│ How did this symptom start?             │
│ ● Sudden - Appeared quickly             │
│ ○ Gradual - Developed slowly            │
└─────────────────────────────────────────┘

[Expandable Symptom 2]
┌─────────────────────────────────────────┐
│ ● Sore Throat                           │
│   Mild • 1-3 days                       │
│                                         │
│   [Expand ▼]                            │
└─────────────────────────────────────────┘

[Buttons]
[Previous]  [Next]


STEP 3: ADDITIONAL INFORMATION
───────────────────────────────────────────────────────────
Additional Information (All Optional)

[Pregnancy Status - Female Only]
┌─────────────────────────────────────────┐
│ Pregnancy Status                        │
│ ● Yes, I am pregnant                    │
│ ○ No, I am not pregnant                 │
│ ○ I prefer not to say                   │
└─────────────────────────────────────────┘

[Recent Travel]
┌─────────────────────────────────────────┐
│ Have you traveled in the past 2 weeks?  │
│ ○ Yes, I have traveled recently         │
│ ● No, I have not traveled               │
└─────────────────────────────────────────┘

[Chronic Conditions]
┌─────────────────────────────────────────┐
│ Existing Chronic Conditions             │
│ ☐ Diabetes                              │
│ ☑ Hypertension                          │
│ ☐ Asthma                                │
│ ☐ Heart Disease                         │
│ ☐ Arthritis                             │
│ ☐ Kidney Disease                        │
└─────────────────────────────────────────┘

[Current Medications]
┌─────────────────────────────────────────┐
│ Current Medications                     │
│ ┌─────────────────────────────────────┐ │
│ │ Lisinopril 10mg daily, Aspirin 500mg│ │
│ │                                     │ │
│ │                                     │ │
│ └─────────────────────────────────────┘ │
│ Tip: Separate with commas/line breaks   │
└─────────────────────────────────────────┘

[Additional Notes]
┌─────────────────────────────────────────┐
│ Additional Notes (Max 500 characters)   │
│ ┌─────────────────────────────────────┐ │
│ │ Started after visiting family       │ │
│ │ with similar symptoms               │ │
│ │                                     │ │
│ │                                     │ │
│ └─────────────────────────────────────┘ │
│ 67/500 characters                       │
└─────────────────────────────────────────┘

[Privacy Notice]
ℹ️ Privacy: Your information is encrypted
   and accessed by authorized providers only.

✓ Information gathering complete

[Buttons]
[Previous]  [Review]


CONFIRMATION SCREEN
───────────────────────────────────────────────────────────
Review Your Information

[Summary Cards]
┌──────────────┬──────────────────────────────┐
│ 📋 Symptoms  │ ⚠️ Severe Symptoms Detected  │
│ Reported: 2  │                              │
│              │ ⚠️ Severe symptoms detected  │
└──────────────┴──────────────────────────────┘

[Your Symptoms - Scrollable]
┌─────────────────────────────────────────┐
│ Fever                                   │
│ Severity: Moderate                      │
│ Duration: 1-3 days                      │
│ Onset: Sudden                           │
│                                         │
│ Sore Throat                             │
│ Severity: Mild                          │
│ Duration: 1-3 days                      │
│ Onset: Sudden                           │
└─────────────────────────────────────────┘

[Emergency Warning - If Severe Symptoms]
⚠️ Important: You have reported severe
   symptoms. If experiencing emergency,
   call 911 immediately.

[Submission Agreement]
ℹ️ By submitting, you agree this will be
   reviewed by healthcare professionals
   who may contact you for follow-up.

[Buttons]
[Back]  [Submit Report]
[Cancel]
```

---

## 📱 Mobile Layout (< 640px)

```
┌──────────────────────────────┐
│ SYMPTOM CHECKER              │ ← Header
│ Tell us about your symptoms  │
├──────────────────────────────┤
│                              │
│  ○ ○ ○                       │ ← Progress Indicator
│  ║ Step 1 ║ Step 2 ║ Step 3 │
│  [==========>          ]     │ ← Progress Bar
│                              │
│ What symptoms are you        │
│ experiencing?                │
│                              │
│ [Search box ..................] │
│                              │
│ [All] [Respiratory]          │ ← Category tabs wrap
│ [Digestive] [Neurological]   │
│ [Pain] [Fever] [Skin]        │
│                              │
│ [Symptom list - scrollable]  │
│ ☐ Cough                      │
│ ☑ Fever                      │
│ ☐ Shortness of Breath        │
│ ☐ Sore Throat                │
│ ☐ Sneezing                   │
│ ☐ Runny/Congested Nose       │
│                              │
│ ✓ 2 symptoms selected        │
│                              │
│ [Previous - Disabled]        │
│ [Next - Full Width]          │
│                              │
└──────────────────────────────┘
```

---

## 🖥️ Desktop Layout (> 1024px)

```
┌────────────────────────────────────────────────────────────────┐
│                   SYMPTOM CHECKER FORM                         │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  Step 1: Symptoms    Step 2: Details    Step 3: Additional   │
│     ●                    ○                    ○               │
│  [============>                                           ]   │
│                                                                │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  What symptoms are you experiencing?                          │
│                                                                │
│  [Search: ........................]                           │
│                                                                │
│  Tabs:                                                        │
│  [All] [Respiratory] [Digestive] [Neurological] [Pain]       │
│  [Fever] [Skin] [Eye] [Ear] [Mental] [Other]                 │
│                                                                │
│  Symptoms Grid (2-3 columns):                                 │
│  ┌─────────────────┬─────────────────┬─────────────────┐     │
│  │ ☐ Cough         │ ☑ Fever         │ ☐ Headache      │     │
│  │ Persistent      │ High body       │ Pain in head    │     │
│  │ coughing        │ temperature     │                 │     │
│  │                 │                 │                 │     │
│  ├─────────────────┼─────────────────┼─────────────────┤     │
│  │ ☐ Shortness     │ ☑ Sore Throat   │ ☐ Dizziness     │     │
│  │ of Breath       │ Pain or         │ Feeling         │     │
│  │ Difficulty      │ scratchy        │ lightheaded     │     │
│  │ breathing       │ feeling         │                 │     │
│  └─────────────────┴─────────────────┴─────────────────┘     │
│                                                                │
│  ✓ 2 symptoms selected                                        │
│                                                                │
│  [Previous - Disabled]                    [Next - Enabled]   │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

---

## 🎨 Component Hierarchy

```
SymptomCheckerForm (Main)
│
├─ Progress Indicator
│  ├─ Step Circles (3x)
│  └─ Progress Bar
│
├─ Step Container
│  │
│  ├─ Step 1: SymptomSelection
│  │  ├─ Header
│  │  ├─ Search Input
│  │  ├─ Category Tabs
│  │  ├─ Symptom Grid
│  │  │  └─ SymptomCheckboxItem (n)
│  │  ├─ Custom Symptom Section
│  │  └─ Status Badge
│  │
│  ├─ Step 2: SymptomDetails
│  │  ├─ Header
│  │  ├─ Alert (Severe Warning)
│  │  ├─ SymptomAccordion (n)
│  │  │  ├─ AccordionHeader
│  │  │  └─ AccordionContent
│  │  │     ├─ Severity RadioGroup
│  │  │     ├─ Duration RadioGroup
│  │  │     └─ Onset RadioGroup
│  │  └─ Info Box
│  │
│  └─ Step 3: AdditionalInfo
│     ├─ Header
│     ├─ PregnancyStatusSection (conditional)
│     ├─ TravelHistorySection
│     ├─ ChronicConditionsSection
│     │  └─ ConditionCheckbox (n)
│     ├─ MedicationsTextarea
│     ├─ NotesTextarea
│     ├─ CharacterCounter
│     ├─ PrivacyNotice
│     └─ StatusBadge
│
├─ Confirmation Screen (conditional)
│  ├─ Header
│  ├─ SummaryCards
│  ├─ SymptomList
│  ├─ Alert (Emergency Warning if needed)
│  ├─ Agreement Notice
│  └─ Action Buttons
│
└─ Navigation Buttons
   ├─ Previous Button
   ├─ Next/Review/Submit Button
   └─ Cancel Button (optional)
```

---

## 🔄 State Management Flow

```
SymptomCheckerForm State:
│
├─ currentStep: 1 | 2 | 3
│  └─ Controls which step component renders
│
├─ formState:
│  │
│  ├─ selectedSymptomIds: string[]
│  │  └─ Updated by Step1
│  │
│  ├─ symptomDetails: SymptomDetail[]
│  │  └─ Updated by Step2
│  │  └─ Each item:
│  │     ├─ symptomId
│  │     ├─ symptomName
│  │     ├─ severity (mild/moderate/severe)
│  │     ├─ duration (5 options)
│  │     └─ onsetType (sudden/gradual)
│  │
│  ├─ additionalInfo: Partial<AdditionalInfo>
│  │  └─ Updated by Step3
│  │  └─ Contains:
│  │     ├─ notes (max 500 chars)
│  │     ├─ recentTravel (boolean)
│  │     ├─ chronicConditions (string[])
│  │     ├─ currentMedications (string)
│  │     └─ pregnancyStatus
│  │
│  ├─ errors: Record<string, string>
│  │  └─ Field-level validation errors
│  │
│  └─ isValid: boolean
│     └─ Overall form validity
│
└─ confirmationStep: boolean
   └─ Shows confirmation screen before submit
```

---

## ✅ Validation Flow Diagram

```
User Input
    │
    ▼
Step 1: Validate Symptoms
    │
    ├─ At least 1 symptom selected? ────[NO]──┐
    │                                         │
    [YES]                                     │
    │                                         │
    ▼                                         │
Enable "Next" button                          │
    │                                         │
    User clicks Next                          │
    │                                         │
    ▼                                         │
Step 2: Validate Details                      │
    │                                         │
    ├─ All symptoms have details?  ────[NO]──┤
    │                                         │
    [YES]                                     │
    │                                         │
    ▼                                         │
Enable "Next" button                          │
    │                                         │
    User clicks Next                          │
    │                                         │
    ▼                                         │
Step 3: Validate Additional Info              │
    │                                         │
    ├─ Optional fields only          ────[YES]┤
    │                                         │
    ▼                                         │
Enable "Review" button                        │
    │                                         │
    User clicks Review                        │
    │                                         │
    ▼                                         │
Confirmation Screen                           │
    │                                         │
    ├─ Severe symptoms?                      │
    │  ├─ [YES]──> Show Emergency Warning    │
    │  └─ [NO]──> Normal flow                │
    │                                         │
    ├─ User clicks Submit                     │
    │                                         │
    ▼                                         │
Final Validation                              │
    │                                         │
    ├─ Full submission schema ────────[NO]──┤
    │                                         │
    [YES]                                     │
    │                                         │
    ▼                                         │
API Call                                      │
    │                                         │
    ├─ Success ──> Show Success Screen       │
    └─ Error ───> Show Error + Retry         │
                                              │
Error Display────────────────────────────────┘
```

---

## 📊 Data Transformation Pipeline

```
Frontend Input
    │
    ├─ Step 1 Selection → selectedSymptomIds: string[]
    │
    ├─ Step 2 Details → symptomDetails: SymptomDetail[]
    │  └─ Add severity, duration, onset for each
    │
    ├─ Step 3 Additional → additionalInfo: AdditionalInfo
    │  └─ Add travel, conditions, medications, notes
    │
    └─ Combine All Data
       │
       ▼
    SymptomCheckerSubmission {
      patientId: string
      age: number
      gender: string
      pregnancyStatus?: string
      symptoms: SymptomDetail[]
      additionalInfo: AdditionalInfo
      submittedAt: ISO timestamp
      hasSevereSymptoms: boolean
      formVersion: string
    }
       │
       ▼
    Zod Validation
       │
       ├─ Schema check ──[PASS]──> Validated Data
       └─ [FAIL]──> Validation Errors
                      │
                      ▼
                  Display Errors
                      │
                      ▼
                  User Corrections
                      │
                      ▼
                  Re-validate
```

---

## 🎯 Symptom Categories (Visual)

```
RESPIRATORY 🫁          DIGESTIVE 🤢            NEUROLOGICAL 🧠
├─ Cough                ├─ Nausea               ├─ Headache
├─ Shortness of Breath  ├─ Vomiting             ├─ Dizziness
├─ Sore Throat          ├─ Diarrhea             ├─ Fatigue
├─ Sneezing             ├─ Constipation         ├─ Brain Fog
└─ Runny/Congested      ├─ Abdominal Pain       └─ Memory Issues
   Nose                 ├─ Appetite Loss
                        └─ Indigestion          PAIN ⚡
                                               ├─ Back Pain
FEVER 🌡️              SKIN 🩹                ├─ Joint Pain
├─ Fever                ├─ Rash                 ├─ Muscle Ache
├─ Chills               ├─ Itching              └─ Chest Pain
└─ Night Sweats         └─ Acne

EYE 👁️                 EAR 👂                MENTAL 😊
├─ Eye Pain             ├─ Ear Pain             ├─ Anxiety
├─ Blurred Vision       └─ Hearing Loss         ├─ Depression
└─ Eye Redness                                  └─ Sleep Issues

OTHER ❓
└─ Custom Symptom (Free Text)
```

---

**Total Lines of Code**: ~1,200
**Components**: 7
**Type Definitions**: 12
**Documentation Pages**: 4
**Examples**: 15+

---

**This visual reference provides a complete picture of the form's structure, layout, and data flow.**
