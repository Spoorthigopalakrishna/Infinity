# Symptom Checker - Visual Design System Map

## Component Color Usage Map

```
┌─────────────────────────────────────────────────────────────┐
│                    SYMPTOM CHECKER FORM                     │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ ┌─ HEADER ────────────────────────────────────────┐ │  │
│  │ │ [🩺] What symptoms are you experiencing?        │ │  │
│  │ │      Select all that apply                      │ │  │
│  │ │      Colors: TEXT-FOREGROUND, TEXT-MUTED        │ │  │
│  │ └──────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │ ┌─ SEARCH ────────────────────────────────────────┐ │  │
│  │ │ [🔍] Search symptoms...                        │ │  │
│  │ │      INPUT-MEDICAL: Border-border, bg-card     │ │  │
│  │ │      Focus: ring-primary                        │ │  │
│  │ └──────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │ ┌─ CATEGORY TABS ─────────────────────────────────┐ │  │
│  │ │ [All] [🫁 Respiratory] [🍔 Digestive] [🧠 ...]  │ │  │
│  │ │ Active: bg-primary, text-primary-foreground     │ │  │
│  │ │ Inactive: border-border, outline style          │ │  │
│  │ └──────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │ ┌─ SYMPTOM GRID ──────────────────────────────────┐ │  │
│  │ │ Background: bg-secondary/20                     │ │  │
│  │ │                                                  │ │  │
│  │ │ ☐ Cough          ☐ Sore Throat                 │ │  │
│  │ │   Persistent dry   Scratchy sensation          │ │  │
│  │ │                                                  │ │  │
│  │ │ Colors per card:                               │ │  │
│  │ │ - bg-card/50, border-border/30                 │ │  │
│  │ │ - hover:border-primary/50                      │ │  │
│  │ │ - ☑ selected items: primary checkmark          │ │  │
│  │ └──────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │ ┌─ SELECTED COUNT ────────────────────────────────┐ │  │
│  │ │ ✓ 3 symptoms selected                          │ │  │
│  │ │ Background: bg-success/10, border-success/30   │ │  │
│  │ └──────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │ ┌──────────────────────────────────────────────────┐ │  │
│  │ │ [Back] [Next]                                    │ │  │
│  │ │ btn-secondary  btn-primary (shadow-glow hover)  │ │  │
│  │ └──────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

## Step 2: Detail Collection

```
┌─────────────────────────────────────────────────────────────┐
│            SYMPTOM DETAILS & SEVERITY FORM                   │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  HEADER: "Tell us more about each symptom"                   │
│  TEXT-FOREGROUND (Large)                                     │
│                                                               │
│  ⚠️  SEVERE SYMPTOM WARNING (if applicable)                  │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Background: bg-warning/5                              │ │
│  │ Border: 2px border-warning                            │ │
│  │ Text: text-warning                                    │ │
│  │ Icon: AlertCircle (h-5 w-5)                           │ │
│  │                                                        │ │
│  │ ⚠️ Important: You've indicated severe symptoms...     │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                               │
│  ACCORDION ITEMS:                                             │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ ● Cough                    Severe • 1-3 days  [▼]      │ │
│  │ Color indicator: bg-warning                           │ │
│  │ Border: border-border/50, hover:border-primary/50     │ │
│  │                                                        │ │
│  │ EXPANDED CONTENT:                                      │ │
│  │ ┌──────────────────────────────────────────────────┐  │ │
│  │ │ How severe is this symptom?                    │  │ │
│  │ │                                                 │  │ │
│  │ │ ◉ Mild                                         │  │ │
│  │ │   Noticeable but not interfering with daily    │  │ │
│  │ │   activities                                   │  │ │
│  │ │                                                 │  │ │
│  │ │ ○ Moderate                                     │  │ │
│  │ │   Uncomfortable and affecting some daily       │  │ │
│  │ │   activities                                   │  │ │
│  │ │                                                 │  │ │
│  │ │ ○ Severe                                       │  │ │
│  │ │   Significantly interfering with daily         │  │ │
│  │ │   activities                                   │  │ │
│  │ │                                                 │  │ │
│  │ │ Each option: card style, hover effects         │  │ │
│  │ │ Radio selected: primary color                 │  │ │
│  │ └──────────────────────────────────────────────────┘  │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                               │
│  💡 TIP BOX                                                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Background: bg-info/10, border-info/30                │ │
│  │ Text: text-info                                       │ │
│  │ Click on any symptom to expand and provide details    │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

## Step 3: Additional Information

```
┌─────────────────────────────────────────────────────────────┐
│            ADDITIONAL HEALTH INFORMATION                     │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  PREGNANCY STATUS (Female only)                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Background: bg-purple-500/10, border-purple-500/30    │ │
│  │ Special color to distinguish important section        │ │
│  │                                                        │ │
│  │ Pregnancy Status                                       │ │
│  │ ◉ Yes, I am pregnant     ○ No      ○ I prefer not     │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                               │
│  CHRONIC CONDITIONS                                          │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Background: bg-card, border-border/50                 │ │
│  │                                                        │ │
│  │ ☑ Diabetes        ☐ Hypertension                     │ │
│  │ ☐ Asthma          ☐ Heart Disease                    │ │
│  │ Checkbox selected: text-primary (cyan accent)         │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                               │
│  MEDICATIONS TEXT AREA                                       │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ CLASS: input-medical                                  │ │
│  │ Border: border-border, rounded-xl                     │ │
│  │ Focus: ring-2 ring-primary, border-transparent        │ │
│  │ Color: text-foreground, placeholder-muted-foreground  │ │
│  │                                                        │ │
│  │ [Text area content]                                   │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                               │
│  PRIVACY NOTICE                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Background: bg-info/5, border-info/30                 │ │
│  │ Text: text-info                                       │ │
│  │ Icon: AlertCircle + Lock emoji                        │ │
│  │                                                        │ │
│  │ 🔒 Privacy: Your health information is encrypted...   │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                               │
│  SUCCESS SUMMARY                                             │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Background: bg-success/10, border-success/30          │ │
│  │ Text: text-success                                    │ │
│  │ Icon: CheckCircle2                                    │ │
│  │                                                        │ │
│  │ ✓ We've gathered comprehensive health information     │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

## Confirmation/Review Screen

```
┌─────────────────────────────────────────────────────────────┐
│               REVIEW YOUR INFORMATION                        │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  [🩺] Review Your Information                               │
│  Please review your symptom report before submitting         │
│                                                               │
│  ┌──────────────────────┬──────────────────────┐            │
│  │ ┌─ STAT CARD ──┐     │ ┌─ WARNING STAT ─┐   │            │
│  │ │ 🩺 Symptoms  │     │ │ ⚠️ Severity    │   │            │
│  │ │   3          │     │ │   Severe       │   │            │
│  │ │ bg-card      │     │ │ border-warning │   │            │
│  │ │ border-primary
│  │ │ stat-card-glow
│  │ │ (glowing effect)   │ │ stat-card      │   │            │
│  │ └──────────────┘     │ └────────────────┘   │            │
│  └──────────────────────┴──────────────────────┘            │
│                                                               │
│  SYMPTOMS LIST:                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Background: bg-secondary/30, border-border/50         │ │
│  │                                                        │ │
│  │ • Cough                                                │ │
│  │   Severity: Severe (text-warning)                    │ │
│  │   Duration: 1-3 days                                 │ │
│  │   Onset: Sudden                                       │ │
│  │                                                        │ │
│  │ • Fever                                                │ │
│  │   Severity: Moderate (text-accent)                   │ │
│  │   Duration: < 24 hours                               │ │
│  │   Onset: Sudden                                       │ │
│  │                                                        │ │
│  │ Each item: bg-card/50, border-border/30              │ │
│  │ Hover: border-primary/30                             │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                               │
│  ⚠️  SEVERE SYMPTOMS ALERT                                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Background: bg-warning/5, border-warning (2px)         │ │
│  │ Text: text-warning                                     │ │
│  │                                                        │ │
│  │ ⚠️ Important Notice                                    │ │
│  │ You have reported severe symptoms. If you're          │ │
│  │ experiencing a medical emergency...                   │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                               │
│  ℹ️  INFO NOTICE                                             │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Background: bg-info/5, border-info/30                 │ │
│  │ Text: text-info                                       │ │
│  │                                                        │ │
│  │ By submitting this form, you agree that this          │ │
│  │ information will be reviewed by healthcare...         │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                               │
│  BUTTONS:                                                    │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ [◀ Back]        [✓ Submit Report]                      │ │
│  │ btn-secondary   btn-primary (shadow-glow on hover)    │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

## Progress Indicator

```
Current State: Step 2 (Details)

   ┌─────┐         ┌─────┐         ┌─────┐
   │  1  │────────│  2  │────────│  3  │
   └─────┘         └─────┘         └─────┘

   Step 1: Symptoms
   - Complete: bg-success, text-success-foreground
   - Icon: CheckCircle2
   - Color: Text-success

   Step 2: Details (CURRENT)
   - Active: bg-primary, text-primary-foreground
   - Shadow: shadow-glow-sm
   - Icon: Step number (2)

   Step 3: Additional Info
   - Pending: bg-muted, text-muted-foreground
   - Icon: Step number (3)

Progress Bar:
   Complete Portion: bg-gradient-primary (cyan gradient)
   Pending Portion: bg-muted/30
   Animation: transition-all duration-500 ease-out
```

## Alert Box Color Reference

```
ERROR / DESTRUCTIVE
┌──────────────────────┐
│ Background: bg-destructive/5
│ Border: 2px border-destructive
│ Text: text-destructive
│ Icon: AlertCircle (text-destructive)
│
│ [🚨] Error message here
└──────────────────────┘

SUCCESS
┌──────────────────────┐
│ Background: bg-success/10
│ Border: 2px border-success/30
│ Text: text-success
│ Icon: CheckCircle2 (text-success)
│
│ [✓] Success message here
└──────────────────────┘

WARNING
┌──────────────────────┐
│ Background: bg-warning/5
│ Border: 2px border-warning
│ Text: text-warning
│ Icon: AlertCircle (text-warning)
│
│ [⚠️] Warning message here
└──────────────────────┘

INFO
┌──────────────────────┐
│ Background: bg-info/5
│ Border: 2px border-info/30
│ Text: text-info
│ Icon: AlertCircle (text-info)
│
│ [ℹ️] Information message here
└──────────────────────┘
```

## Button States

```
PRIMARY BUTTON (btn-primary)
┌─────────────────────────────────────────┐
│ Normal State:                            │
│ - Background: bg-primary (cyan)         │
│ - Text: text-primary-foreground (black) │
│ - Border radius: 0.75rem                │
│ - Padding: px-6 py-3                    │
│                                         │
│ Hover State:                            │
│ - Shadow: box-shadow: var(--shadow-glow)│
│ - Transform: translateY(-1px)           │
│ - Cursor: pointer                       │
│                                         │
│ Disabled State:                         │
│ - Opacity: opacity-50                   │
│ - Cursor: cursor-not-allowed            │
│                                         │
│ Keyboard Focus:                         │
│ - Ring: 2px focus:ring-primary          │
│ - Ring offset: 2px                      │
└─────────────────────────────────────────┘

SECONDARY BUTTON (btn-secondary)
┌─────────────────────────────────────────┐
│ Normal State:                            │
│ - Background: bg-secondary              │
│ - Text: text-secondary-foreground       │
│ - Border: none                          │
│ - Padding: px-6 py-3                    │
│                                         │
│ Hover State:                            │
│ - Background: bg-secondary/80           │
│ - Transition: all 200ms                 │
│                                         │
│ Disabled State:                         │
│ - Opacity: opacity-50                   │
│ - Cursor: cursor-not-allowed            │
└─────────────────────────────────────────┘

OUTLINE BUTTON (variant="outline")
┌─────────────────────────────────────────┐
│ Normal State:                            │
│ - Background: transparent               │
│ - Border: 1px border-border             │
│ - Text: text-foreground                 │
│ - Padding: px-6 py-3                    │
│                                         │
│ Hover State:                            │
│ - Border: border-primary/50             │
│ - Background: subtle change             │
│                                         │
│ Keyboard Focus:                         │
│ - Ring: 2px focus:ring-primary          │
└─────────────────────────────────────────┘
```

## Form Input Styling

```
TEXT INPUT / TEXT AREA (input-medical)
┌──────────────────────────────────┐
│ Padding: px-4 py-3.5             │
│ Border: 1px border-border        │
│ Background: bg-card              │
│ Color: text-foreground           │
│ Border radius: 0.75rem           │
│ Font: font-sans                  │
│                                  │
│ Placeholder:                     │
│ - Color: text-muted-foreground   │
│ - Opacity: 60-70%                │
│                                  │
│ Focus State:                     │
│ - Ring: 2px focus:ring-primary   │
│ - Border: border-transparent     │
│ - Transition: all 200ms          │
│                                  │
│ Disabled State:                  │
│ - Opacity: opacity-50            │
│ - Background: bg-muted           │
│ - Cursor: cursor-not-allowed     │
│                                  │
│ Max Length Indicator:            │
│ - Text: text-muted-foreground    │
│ - Size: text-xs                  │
│ - Position: bottom-right         │
└──────────────────────────────────┘
```

---

## Color Hex Reference Quick Lookup

| Color | Hex | HSL | Usage |
|-------|-----|-----|-------|
| Primary (Cyan) | #00D9FF | 180 100% 50% | Buttons, highlights, active states |
| Primary Dark | #00B8CC | 180 100% 40% | Hover on dark backgrounds |
| Success (Green) | #2dd4bf | 160 84% 39% | Checkmarks, success states |
| Warning (Orange) | #ffb81c | 38 92% 50% | Severe indicators, warnings |
| Destructive (Red) | #ff0000 | 0 72% 51% | Errors, critical alerts |
| Background | #131a22 | 210 25% 8% | Page background |
| Card | #1a2f38 | 210 30% 12% | Card backgrounds |
| Foreground | #f0f7ff | 180 100% 95% | Main text |
| Muted | #8ca3b8 | 180 20% 55% | Secondary text |
| Border | #2d445a | 210 30% 18% | Borders, dividers |

