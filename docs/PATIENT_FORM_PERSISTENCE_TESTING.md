# Patient Form Persistence - Testing Guide

## 🧪 Test Scenarios

### Scenario 1: New Patient Registration & Profile Completion
**Objective:** Verify that a new patient can complete their profile and it persists

**Steps:**
1. Open the application
2. Navigate to signup/register page
3. Register as a new patient with email: `testpatient@example.com`
4. **Expected Result:** Should redirect to `/complete-profile`
5. Fill in all required fields:
   - First Name: `John`
   - Last Name: `Doe`
   - Date of Birth: `1990-05-15`
   - Gender: `Male`
   - Phone: `+1-555-123-4567`
6. Click "Complete Profile" button
7. **Expected Result:** Form submitted successfully, redirected to `/patient` dashboard
8. **Verify:** Patient dashboard displays without "Complete Your Patient Form" message

---

### Scenario 2: Profile Persistence After Logout/Login
**Objective:** Verify that the completed profile persists across sessions

**Prerequisites:** Complete Scenario 1 first

**Steps:**
1. On the patient dashboard, click "Logout"
2. **Expected Result:** User is logged out, redirected to login page
3. Log back in with: `testpatient@example.com`
4. **Expected Result:** Redirected directly to `/patient` dashboard (NOT `/complete-profile`)
5. Verify previous form data is still there:
   - Check patient profile page (`/patient/profile`)
   - Confirm all saved information is displayed

**Expected Behaviors:**
- ❌ Should NOT see "Complete Your Patient Form" message
- ✅ Should see patient dashboard with stats and appointments
- ✅ Profile information should be populated with previously entered data

---

### Scenario 3: Profile Editing After Completion
**Objective:** Verify that patients can edit their profile after initial completion

**Prerequisites:** Complete Scenario 2 first

**Steps:**
1. Navigate to `/patient/profile`
2. Click "Edit Profile" button
3. Update one or more fields (e.g., phone number)
4. Click "Save" button
5. **Expected Result:** Changes saved successfully with toast notification
6. Logout and log back in
7. **Expected Result:** Updated information is preserved

---

### Scenario 4: Multiple Profile Views
**Objective:** Verify that profile can be viewed from multiple locations

**Prerequisites:** Complete Scenario 1 first

**Steps:**
1. Login with the test patient account
2. Check profile from `/patient/profile` - should show all saved data
3. Check profile from `/patient/form` - should show patient information form
4. Both should display the same previously submitted information
5. Edit from either location and verify changes persist

---

### Scenario 5: Different Users with Different Profiles
**Objective:** Verify that different patients maintain separate profiles

**Prerequisites:** Complete Scenario 1 with `testpatient@example.com`

**Steps:**
1. Logout from current patient account
2. Register a second patient with email: `patient2@example.com`
3. Complete profile with different information for Patient 2
4. Logout and login back to `testpatient@example.com`
5. **Expected Result:** See Patient 1's original information (not Patient 2's)
6. Logout and login to `patient2@example.com`
7. **Expected Result:** See Patient 2's information

---

## 🔍 Verification Points

### LocalStorage Verification
Open browser DevTools → Application → Local Storage and verify:

1. **After Profile Completion:**
   - `user` key contains object with `profileCompleted: true`
   - `profile_testpatient@example.com` key exists with completion timestamp
   
   ```javascript
   // Should see in localStorage:
   localStorage.getItem('user')
   // {
   //   "id": "user_testpatient@example.com",
   //   "email": "testpatient@example.com",
   //   "firstName": "John",
   //   "lastName": "Doe",
   //   "profileCompleted": true,
   //   ...
   // }
   
   localStorage.getItem('profile_testpatient@example.com')
   // {
   //   "completed": true,
   //   "completedAt": "2026-02-05T10:30:00.000Z"
   // }
   ```

2. **After Logout/Login:**
   - Same data remains in localStorage
   - `profileCompleted` flag is present on reload

---

## 📋 Test Checklist

### Initial Setup
- [ ] Application builds without errors
- [ ] No console errors on startup
- [ ] Login page loads correctly

### New Patient Registration
- [ ] Can register as new patient
- [ ] Redirected to `/complete-profile`
- [ ] Form validation works (required fields)
- [ ] Can submit form with all fields filled
- [ ] Success message shows on submission
- [ ] Redirected to `/patient` dashboard after submission

### Profile Persistence
- [ ] After logout and login, goes to `/patient` (not `/complete-profile`)
- [ ] Profile data is displayed correctly
- [ ] Edit profile button is available
- [ ] Can make changes to profile
- [ ] Changes persist after logout/login

### UI/UX
- [ ] No "Complete Your Patient Form" message after completion
- [ ] Dashboard displays stats and appointments
- [ ] Navigation works correctly
- [ ] Forms are responsive on mobile

### Data Integrity
- [ ] Multiple patients don't interfere with each other
- [ ] All form fields are saved and restored
- [ ] Timestamps are recorded
- [ ] Data persists across browser sessions

---

## 🐛 Common Issues & Solutions

### Issue: Form redirect loop
**Cause:** `profileCompleted` flag not being set properly  
**Solution:** Clear localStorage and start fresh, then submit form completely

### Issue: Profile data not showing after login
**Cause:** localStorage might be corrupted  
**Solution:** Open DevTools → Application → Storage → Clear All, then re-login

### Issue: Can't edit profile after completion
**Cause:** Edit button not visible  
**Solution:** Refresh page, or navigate directly to `/patient/profile`

---

## 📊 Expected Behavior Matrix

| Action | Before Fix | After Fix |
|--------|-----------|-----------|
| First login after signup | →  `/complete-profile` | → `/complete-profile` |
| Submit form | Store data | Store + flag set + marker saved |
| Second login same day | → `/complete-profile` ❌ | → `/patient` ✅ |
| Edit profile | Update data | Update + flag maintained |
| Logout/Login | Lost flag ❌ | Flag restored ✅ |
| View profile | Empty form | Show saved data ✅ |

---

## 🎯 Success Criteria

✅ **Pass** if:
1. Patients don't see "Complete Your Patient Form" after submitting once
2. Profile data persists across logout/login cycles
3. Multiple patients maintain separate profiles
4. No console errors
5. All form fields are saved and restored
6. Edit functionality preserves completion status

---

**Last Updated:** February 5, 2026  
**Status:** Ready for Testing
