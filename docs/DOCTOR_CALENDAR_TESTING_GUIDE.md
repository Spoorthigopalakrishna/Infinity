# Doctor Calendar Scheduling - Testing Guide

## Pre-Testing Setup

### Requirements
- Modern browser (Chrome, Firefox, Safari, Edge)
- Two browser tabs or windows
- Doctor and Patient test accounts

### Reset State (If Needed)
```javascript
// Open browser console (F12)
// Run this to clear all data:
localStorage.clear();
location.reload();
```

---

## Test Scenario 1: Adding Availability

### Setup
- Open browser with Doctor Dashboard logged in
- Navigate to: **Doctor Dashboard** → **Schedule & Availability**

### Test Steps

1. **Locate the "Set Availability" card** (right side, light background)
   - Should see 4 input fields:
     - Date (empty)
     - Start Time (09:00)
     - End Time (09:30)
     - Add Availability button

2. **Test Form Validation**

   **Test 2a: Missing date**
   - Leave date empty
   - Click "Add Availability"
   - ✅ Expected: Red error toast "Please select a date"
   
   **Test 2b: Invalid time range**
   - Date: 2026-02-10
   - Start: 10:00
   - End: 09:00 (before start!)
   - Click "Add Availability"
   - ✅ Expected: Red error toast "End time must be after start time"

3. **Test Valid Submission**
   - Date: 2026-02-10
   - Start: 09:00
   - End: 09:30
   - Click "Add Availability"
   - ✅ Expected:
     - Button shows "Adding..." with spinner
     - Green success toast "Availability added successfully"
     - Form fields reset to defaults
     - Button text back to "Add Availability"

4. **Verify Calendar Update**
   - Look at calendar section (left side)
   - Select 2026-02-10 in the calendar
   - ✅ Expected: Green slot appears showing 09:00-09:30

---

## Test Scenario 2: Blocking/Unblocking Slots

### Setup
- Continue from Test Scenario 1
- Doctor Dashboard open with newly added availability

### Test Steps

1. **Block a Slot**
   - In calendar section, ensure 2026-02-10 is selected
   - You should see a green slot (09:00)
   - Click the green slot
   - ✅ Expected:
     - Slot changes to gray
     - Toast shows "Slot blocked"
     - Slot is now unavailable for patients

2. **Unblock the Slot**
   - Click the gray slot that you just blocked
   - ✅ Expected:
     - Slot changes back to green
     - Toast shows "Slot unblocked"
     - Slot is available again

3. **Test Multiple Slots**
   - Add more availability:
     - Date: 2026-02-10
     - Start: 10:00
     - End: 10:30
   - Add another:
     - Date: 2026-02-10
     - Start: 14:00
     - End: 14:30
   - ✅ Expected: Three green slots on 2026-02-10
   - Block one, keep others available

---

## Test Scenario 3: Real-Time Sync (Two-Tab Test)

### Setup
- **Tab 1**: Doctor logged in → Schedule page
- **Tab 2**: Patient logged in → Book Appointment page

### Test Steps

1. **Patient Tab Setup**
   - Open **Book Appointment** page
   - Select the same doctor
   - Select date 2026-02-10
   - ✅ Expected: No slots appear yet (doctor hasn't added them)

2. **Doctor Tab: Add Availability**
   - Go back to Tab 1
   - Add availability: 2026-02-10, 11:00-11:30
   - See green slot appear in doctor's calendar

3. **Patient Tab: Real-Time Update**
   - Look at Tab 2 without refreshing
   - Wait a moment
   - ✅ Expected: Green slot 11:00-11:30 appears automatically!
   
   **If not automatic:**
   - Refresh Tab 2 (F5)
   - ✅ Expected: Slot should appear

4. **Doctor Tab: Block Slot**
   - Go back to Tab 1
   - Click the green 11:00 slot to block it
   - See it turn gray

5. **Patient Tab: Real-Time Update**
   - Look at Tab 2
   - ✅ Expected: The 11:00 slot disappears (no longer available)

---

## Test Scenario 4: Booking an Appointment

### Setup
- Doctor Tab: Has available slots set for a date
- Patient Tab: Can see those slots

### Test Steps

1. **Patient Selects Slot**
   - Patient Tab: Click a green available slot
   - ✅ Expected: Confirmation dialog appears
   
2. **Patient Confirms Booking**
   - Click "OK" in confirmation dialog
   - ✅ Expected:
     - Slot turns RED on patient side
     - Green success toast "Appointment booked successfully"
     - Slot is now locked (can't click again)

3. **Doctor Sees Appointment**
   - Go to Doctor Tab
   - Select the date that was booked
   - Scroll to "Appointments on [date]" section
   - ✅ Expected: Appointment appears in the list with:
     - Patient name
     - Time (e.g., "11:00 - 11:30")
     - Status badge (blue "scheduled")

---

## Test Scenario 5: Error Handling

### Test Booking Conflict (Double-Booking Prevention)

1. **Setup Conflict Scenario**
   - Doctor Tab: Add one slot
   - Patient 1 Tab: Book the slot (turn it RED)
   - Patient 2 Tab: Refresh, see slot as RED, try to click it
   - ✅ Expected: Disabled, can't click RED slots

2. **API Error Simulation** (Advanced)
   - If backend is down or slow
   - Patient tries to book
   - ✅ Expected:
     - UI optimistically updates slot to RED
     - After 2-3 seconds, if error occurs:
     - Error toast appears "Failed to book appointment - may be double-booked"
     - Calendar refreshes to show true state

---

## Test Scenario 6: Appointment Filtering

### Setup
- Doctor Dashboard with several appointments

### Test Steps

1. **Filter by Status**
   - Look at appointment filter buttons: All | Scheduled | Completed | Cancelled
   - Click "Scheduled"
   - ✅ Expected: Only scheduled appointments shown
   
2. **Filter to Completed**
   - Click "Completed"
   - ✅ Expected: Only completed appointments shown (if any)

3. **Filter to All**
   - Click "All"
   - ✅ Expected: All appointments shown

---

## Test Scenario 7: Loading States

### Test Steps

1. **Observe Loading on Initial Load**
   - Refresh Doctor Dashboard
   - Observe the appointment list area
   - ✅ Expected: 3 gray skeleton loaders briefly appear while loading

2. **Observe Loading on Add Availability**
   - Fill form: Date 2026-02-15, Time 15:00-15:30
   - Click "Add Availability"
   - ✅ Expected: Button shows "Adding..." with spinner

3. **Observe Loading on Slot Click**
   - Click a slot to block/unbook
   - ✅ Expected: Slight delay then updates (loading happens in background)

---

## Test Scenario 8: Form Behavior

### Test Steps

1. **Form Resets on Success**
   - Add availability successfully
   - ✅ Expected:
     - Date field becomes empty
     - Start time resets to "09:00"
     - End time resets to "09:30"

2. **Form Validation in Progress**
   - Try to submit with invalid data
   - ✅ Expected: Form stays filled, only error toast shows

3. **Disabled State During Loading**
   - Add availability
   - Quickly try to input again
   - ✅ Expected: Inputs are disabled while "Adding..." spinner visible

---

## Browser Console Check

Open DevTools (F12) → Console tab and verify:

### Expected Behavior
- ✅ No red errors (JS errors)
- ✅ May see info messages about storage events
- ✅ No "undefined" reference errors

### Common Issues in Console
- ❌ `availabilityService.create is not a function` → Import issue
- ❌ `Cannot read property 'emit' of null` → RealTimeProvider missing
- ❌ Scroll errors → Check if CalendarView rendering correctly

---

## Network Tab Check (Advanced)

F12 → Network tab:

### Expected Requests
- GET `/doctors/{id}/availability?month=2026-02` - Fetching availability
- GET `/appointments` - Fetching appointments
- POST `/appointments` - Creating appointment
- No 404 or 500 errors

---

## Accessibility Checks

Test with keyboard navigation:

1. **Tab through form**
   - Tab key should highlight inputs
   - ✅ Expected: Can focus date, start, end, button

2. **Press Space/Enter on buttons**
   - Focus button with Tab
   - Press Space or Enter
   - ✅ Expected: Button activates (same as click)

3. **Read Tooltips on Slots**
   - Hover over slot buttons
   - ✅ Expected: Tooltip appears explaining action
   - Doctor: "Click to block/unblock this slot"
   - Patient: "Click to book" or "This slot is booked"

---

## Performance Checks

1. **Load Time**
   - Navigate to Schedule page
   - ✅ Expected: Loads in < 2 seconds

2. **Real-Time Sync**
   - Change in one tab
   - ✅ Expected: Updates in other tab < 500ms

3. **Calendar Rendering**
   - With 100 slots loaded
   - ✅ Expected: Smooth scrolling, no lag

---

## Summary Checklist

- [ ] Form validation works (errors for missing date, invalid times)
- [ ] Success messages appear (green toasts)
- [ ] Calendar updates after adding availability
- [ ] Doctor can block/unblock slots
- [ ] Real-time sync works between tabs
- [ ] Patient can book available slots
- [ ] Booked slots appear in doctor's appointments
- [ ] Appointments are filtered correctly
- [ ] Loading states appear during async operations
- [ ] Form resets after successful submission
- [ ] No errors in browser console
- [ ] UI is responsive on mobile
- [ ] Tooltips and accessibility features work

---

## If Tests Fail

1. **Check browser console** (F12 → Console)
2. **Look for error messages** in red
3. **Try clearing storage**: `localStorage.clear()`
4. **Refresh page**: F5
5. **Check if logged in** as doctor/patient
6. **Check doctor ID** matches in both tabs

---

## Expected Test Results

✅ All scenarios should pass without errors
✅ System should be responsive and fast
✅ Real-time updates should be seamless
✅ Error messages should be helpful
✅ UX should be smooth and intuitive

**If all tests pass: System is ready for production! 🎉**
