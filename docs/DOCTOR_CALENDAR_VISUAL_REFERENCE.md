# Doctor Calendar Scheduling - Visual Reference Guide

## Color Legend

### Time Slot Colors

```
┌─────────────────────────────────────────────────────────┐
│                    SLOT STATUS COLORS                   │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  🟢 GREEN (#22c55e)    = AVAILABLE                     │
│     └─ Doctor: Set this time, patients can book       │
│     └─ Patient: Click to book this slot                │
│     └─ Action: Click to block (doctor only)            │
│                                                         │
│  🔴 RED (#ef4444)      = BOOKED                        │
│     └─ Doctor: Patient has booked                      │
│     └─ Patient: Already taken, can't book              │
│     └─ Action: No action (read-only)                   │
│                                                         │
│  ⚫ GRAY (#6b7280)      = BLOCKED                       │
│     └─ Doctor: Doctor blocked this time                │
│     └─ Patient: Not available for booking              │
│     └─ Action: Click to unblock (doctor only)          │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## UI Layout - Doctor Dashboard

```
┌─────────────────────────────────────────────────────────────┐
│                   Doctor Dashboard                          │
│                                                             │
│  Schedule & Availability                                    │
│  Manage your schedule, set availability, and view appts     │
│                                                             │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌────────────────┐  ┌──────────────────┐  ┌────────────┐   │
│  │    CALENDAR    │  │ SET AVAILABILITY │  │  SUMMARY   │   │
│  ├────────────────┤  ├──────────────────┤  ├────────────┤   │
│  │ < Feb 2026 >   │  │ Date            │  │ FRI, FEB   │   │
│  │    7           │  │ [2026-02-10]    │  │ 10         │   │
│  │   MON          │  │                  │  │            │   │
│  │                │  │ Start Time       │  │ 3 slots    │   │
│  │ Su Mo Tu We Th │  │ [09:00]          │  │            │   │
│  │ Fr Sa          │  │                  │  └────────────┘   │
│  │ ...calendar... │  │ End Time         │                    │
│  │                │  │ [09:30]          │                    │
│  │ [Feb 10] ← ✓   │  │                  │                    │
│  │                │  │ [Add Availability]                    │
│  │                │  │ (Shows "Adding..." │                  │
│  │                │  │  when loading)     │                  │
│  └────────────────┘  └──────────────────┘                    │
│  SELECTED DATE                                               │
│  Friday, February 10, 2026                                   │
│  3 slots                                                     │
│                                                              │
│  Available Slots (when Feb 10 selected)                      │
│  ┌──────────────────────────────────────┐                   │
│  │  09:00  10:00  14:00  [more slots]   │                   │
│  │ 09:30   10:30  14:30                  │                   │
│  │ [GREEN] [GREEN] [GRAY]  ← Blocked   │                   │
│  │ Click ✓ Click ✓ Click ✓ (to unblock) │                   │
│  └──────────────────────────────────────┘                   │
│                                                              │
│  (Toast: "Availability added successfully")                  │
│  (Toast: "Slot blocked" or "Slot unblocked")                │
│                                                              │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  Filter: [All] [Scheduled] [Completed] [Cancelled]          │
│                                                              │
│  Appointments on Feb 10                                      │
│  ┌──────────────────────────────────────────────────┐       │
│  │ ┌────────────────────────────────────────────┐   │       │
│  │ │ John Doe                    [SCHEDULED]   │   │       │
│  │ │ ⏰ 09:00 - 09:30                           │   │       │
│  │ └────────────────────────────────────────────┘   │       │
│  │                                                   │       │
│  │ ┌────────────────────────────────────────────┐   │       │
│  │ │ Jane Smith                  [SCHEDULED]   │   │       │
│  │ │ ⏰ 10:00 - 10:30                           │   │       │
│  │ └────────────────────────────────────────────┘   │       │
│  └──────────────────────────────────────────────────┘       │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

---

## UI Layout - Patient Booking

```
┌────────────────────────────────────────────────────────┐
│              Book Appointment                          │
│                                                        │
├────────────────────────────────────────────────────────┤
│                                                        │
│  Select Doctor: [Dr. Michael Chen ▼]                  │
│                                                        │
│  ┌──────────────────────────────────────────────┐    │
│  │  Calendar: February 2026                     │    │
│  │  (Synced with Dr. Chen's availability)       │    │
│  │                                              │    │
│  │  Su Mo Tu We Th Fr Sa                       │    │
│  │  1  2  3  4  5  6  7                        │    │
│  │  8  9  10 11 12 13 14                       │    │
│  │                  ↑                          │    │
│  │            [Feb 10 selected]                │    │
│  │  15 16 17 18 19 20 21                       │    │
│  │  ...rest of calendar...                     │    │
│  └──────────────────────────────────────────────┘    │
│                                                        │
│  Available Slots for Feb 10                           │
│  ┌──────────────────────────────────────────────┐    │
│  │  🟢09:00  🟢10:00  ⚫14:00 (blocked)        │    │
│  │  09:30    10:30                             │    │
│  │                                              │    │
│  │  🔴09:00  🟢14:30                           │    │
│  │  [booked] 15:00                             │    │
│  │                                              │    │
│  │  (Hover shows: "This slot is booked"       │    │
│  │   or "Click to book")                       │    │
│  └──────────────────────────────────────────────┘    │
│                                                        │
│  [Click 🟢10:00 to book]                              │
│                                                        │
│  Confirmation Dialog:                                 │
│  ┌──────────────────────────────────────────────┐    │
│  │  Book appointment on Feb 10, 2026            │    │
│  │  Time: 10:00 - 10:30                        │    │
│  │  Doctor: Dr. Michael Chen                   │    │
│  │                                              │    │
│  │           [Cancel]  [Confirm]               │    │
│  └──────────────────────────────────────────────┘    │
│                                                        │
│  After Confirmation:                                  │
│  (Toast: "Appointment booked successfully")           │
│  🔴10:00 (now shows as booked/red)                    │
│                                                        │
└────────────────────────────────────────────────────────┘
```

---

## Form Elements

### Date Input
```
┌─────────────────────┐
│ Date                │
├─────────────────────┤
│ [2026-02-10______]  │
│  ↑ Click to open    │
│    date picker      │
│                     │
│  When invalid:      │
│  ❌ "Please select  │
│     a date"         │
└─────────────────────┘
```

### Time Inputs
```
┌──────────────┐  ┌──────────────┐
│ Start Time   │  │ End Time     │
├──────────────┤  ├──────────────┤
│ [09:00___]   │  │ [09:30___]   │
│  Hour: 09    │  │  Hour: 09    │
│  Min:  00    │  │  Min:  30    │
│              │  │              │
│ When invalid:│  │ When invalid:│
│ ❌ End time  │  │ ❌ End time  │
│    must be   │  │    must be   │
│    after     │  │    after     │
│    start     │  │    start     │
└──────────────┘  └──────────────┘
```

### Submit Button

**Normal State:**
```
┌──────────────────────────────┐
│   [Add Availability]         │
│   Click me to submit!        │
└──────────────────────────────┘
```

**Loading State:**
```
┌──────────────────────────────┐
│   ⟳ Adding...               │
│   (Button is disabled)       │
│   (Spinner is rotating)      │
└──────────────────────────────┘
```

**Disabled State (form invalid):**
```
┌──────────────────────────────┐
│   [Add Availability]         │
│   (Grayed out, not clickable)│
│   (Shows error toast instead)│
└──────────────────────────────┘
```

---

## Toast Notifications

### Success Toast
```
  ┌────────────────────────────────────────┐
  │ ✅ Availability added successfully     │
  └────────────────────────────────────────┘
  (Green background, appears 3 seconds)
```

### Error Toast
```
  ┌────────────────────────────────────────┐
  │ ❌ Please select a date                │
  └────────────────────────────────────────┘
  (Red background, appears 3 seconds)
```

### Loading Skeleton
```
  ┌──────────────────┐
  │ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │  ← Animated gray
  └──────────────────┘     loading bar
```

---

## Slot Button Variations

### Patient View

```
Available Slot:
┌───────────────┐
│ 09:00         │  (Green)
│ 09:30         │  Cursor: pointer
└───────────────┘  Hover: Slightly darker
  Click to book!

Booked Slot:
┌───────────────┐
│ 10:00         │  (Red)
│ 10:30         │  Cursor: not-allowed
└───────────────┘  Opacity: 60%
  This slot is booked

Blocked Slot:
┌───────────────┐
│ 14:00         │  (Gray)
│ 14:30         │  Cursor: not-allowed
└───────────────┘  Opacity: 60%
  Not available
```

### Doctor View

```
Available Slot:
┌───────────────┐
│ 09:00         │  (Green)
│ 09:30         │  Cursor: pointer
└───────────────┘  Hover: Darker + shadow
  Click to block

Blocked Slot:
┌───────────────┐
│ 14:00         │  (Gray)
│ 14:30         │  Cursor: pointer
└───────────────┘  Hover: Darker + shadow
  Click to unblock

Booked Slot:
┌───────────────┐
│ 10:00         │  (Red)
│ 10:30         │  Cursor: not-allowed
└───────────────┘  Opacity: 60%
  Already booked
```

---

## Status Indicators

### For Doctor's Appointment List

```
┌────────────────────────────────────────────┐
│ John Doe                    ┌───────────┐  │
│ ⏰ 09:00 - 09:30            │SCHEDULED  │  │
│                             └───────────┘  │
│                             (Blue badge)   │
└────────────────────────────────────────────┘

┌────────────────────────────────────────────┐
│ Jane Smith                  ┌───────────┐  │
│ ⏰ 14:00 - 14:30            │COMPLETED  │  │
│                             └───────────┘  │
│                             (Green badge)  │
└────────────────────────────────────────────┘

┌────────────────────────────────────────────┐
│ Bob Johnson                 ┌───────────┐  │
│ ⏰ 15:00 - 15:30            │CANCELLED  │  │
│                             └───────────┘  │
│                             (Gray badge)   │
└────────────────────────────────────────────┘
```

---

## Filter Buttons

### Selected State
```
┌─────────────┐
│ [Scheduled] │  (Blue background)
└─────────────┘  (White text)
            Indicates this filter is active
```

### Unselected State
```
┌─────────────┐
│ Completed   │  (White background)
└─────────────┘  (Dark text)
            Click to apply filter
```

---

## Responsive Design

### Desktop (≥1024px)
```
┌─────────────────────────────────────────┐
│  [Calendar] [Set Avail] [Summary]       │
│     (1/3)     (1/3)       (1/3)         │
│                                         │
│  [Appointments List - Full Width]       │
└─────────────────────────────────────────┘
```

### Tablet (768px - 1023px)
```
┌──────────────────────────────┐
│  [Calendar] [Set Avail]      │
│     (1/2)     (1/2)          │
│                              │
│  [Summary - Full Width]      │
│                              │
│  [Appointments - Full Width] │
└──────────────────────────────┘
```

### Mobile (<768px)
```
┌────────────────┐
│  [Calendar]    │
│  Full Width    │
├────────────────┤
│ [Set Avail]    │
│  Full Width    │
├────────────────┤
│ [Summary]      │
│  Full Width    │
├────────────────┤
│[Appointments]  │
│  Full Width    │
└────────────────┘
```

---

## Keyboard Navigation

### Tab Order
1. Date Input
2. Start Time Input
3. End Time Input
4. Add Availability Button
5. Calendar Previous Button
6. Calendar Next Button
7. Slot Buttons
8. Appointment Filter Buttons

### Keyboard Shortcuts
- **Tab** - Move to next element
- **Shift + Tab** - Move to previous element
- **Space/Enter** - Activate button
- **Escape** - Close dialogs (when implemented)

---

## Loading States

### Skeleton Loaders
```
┌──────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
├──────────────────┤
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
├──────────────────┤
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
└──────────────────┘
(Animated pulse effect)
(Shown while loading appointments)
```

### Spinner Loader
```
  ⟳ Loading...
  ↙ Adding...
  ↖ Updating...
  ↗ Saving...

(Rotating circular animation)
(Shown during form submission)
```

---

## Error States

### Form Validation Error
```
Date: [Select date____]
      ⚠️ Please select a date
      (Red error text below input)

Start: [09:00]
End:   [09:00]
       ⚠️ End time must be after start time
       (Red error text below inputs)
```

### Operation Error
```
┌────────────────────────────────────────┐
│ ❌ Failed to add availability          │
│                                        │
│    (Toast appears for 3 seconds)      │
│    (Dismissible on click)              │
└────────────────────────────────────────┘
```

---

## Success States

### Form Success
```
┌────────────────────────────────────────┐
│ ✅ Availability added successfully    │
│                                        │
│    (Green toast appears)               │
│    (Disappears after 3 seconds)        │
└────────────────────────────────────────┘

Form resets to:
Date: [empty]
Start: [09:00]
End:   [09:30]
(Ready for next entry)
```

### Booking Success
```
┌────────────────────────────────────────┐
│ ✅ Appointment booked successfully    │
│                                        │
│    (Green toast appears)               │
│    (Slot turns red)                    │
└────────────────────────────────────────┘
```

---

## Visual Hierarchy

```
LARGE (Headings)
└─ 32px, Bold, Primary Color
   "Schedule & Availability"

MEDIUM (Section Titles)
└─ 16px, SemiBold
   "Set Availability"

NORMAL (Body Text)
└─ 14px, Regular
   "Manage your schedule..."

SMALL (Labels)
└─ 12px, Regular
   "Date"

TINY (Timestamps)
└─ 11px, Regular, Muted
   "Feb 10, 2026"
```

---

**This visual reference completes the documentation package!**

For questions about specific UI elements, refer to this guide alongside the implementation files.
