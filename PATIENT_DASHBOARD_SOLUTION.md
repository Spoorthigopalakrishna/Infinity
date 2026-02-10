# Patient Dashboard Access - Complete Solution

## The Issue
Patient Dashboard at `http://localhost:8080/patient` requires authentication.

## The Solution

### ✅ Step-by-Step Guide

#### 1. Ensure Server is Running
```bash
npm run dev
# or
npm start
```
Server should be running on `http://localhost:8080` or `http://localhost:5173`

#### 2. Go to Login Page
Navigate to: `http://localhost:8080/login`

#### 3. Create Patient Account (First Time)
- **Email:** Enter any email (e.g., `patient@test.com`)
- **Password:** Enter any password (e.g., `password` or `123456`)
- **Click:** "Sign in" or "Login"

**Note:** If system asks for role, select **"Patient"**

#### 4. Complete Profile (If Required)
If redirected to `/complete-profile`:
- Fill in your patient information
- Click "Save" or "Submit"
- Automatically redirected to dashboard

#### 5. Access Patient Dashboard
Navigate to: `http://localhost:8080/patient`

✅ You should now see the patient dashboard!

---

## What if It Still Doesn't Work?

### Option A: Clear Everything & Start Fresh

```javascript
// Run in browser console (F12):
localStorage.clear();
sessionStorage.clear();
location.href = 'http://localhost:8080/login';
```

Then repeat login steps above.

### Option B: Use Test Credentials

Try logging in with these credentials:
- **Email:** `patient@example.com`
- **Password:** `password123`

### Option C: Check Authentication Status

```javascript
// Run in browser console (F12):
const auth = JSON.parse(localStorage.getItem('auth') || '{}');
console.log('Auth Status:', {
  isAuthenticated: !!auth.token,
  user: auth.user,
  email: auth.user?.email,
  role: auth.user?.role,
  profileCompleted: auth.user?.profileCompleted
});
```

**Expected output:**
```javascript
{
  isAuthenticated: true,
  user: { id: "...", email: "patient@test.com", role: "patient", ... },
  email: "patient@test.com",
  role: "patient",
  profileCompleted: true
}
```

---

## Troubleshooting by Symptom

### Symptom 1: Page Redirects to Login
- **Cause:** Not authenticated
- **Solution:**
  1. Make sure you're logged in (see Step 3 above)
  2. Check console: `localStorage.getItem('auth')` should exist
  3. If null/empty, do login again

### Symptom 2: Redirects to `/complete-profile`
- **Cause:** Patient profile not completed
- **Solution:**
  1. Fill in profile form
  2. Submit form
  3. Should auto-redirect to `/patient`

### Symptom 3: Page Shows But No Content
- **Cause:** Data still loading
- **Solution:**
  1. Wait 3-5 seconds
  2. Check if loading spinner is visible
  3. If stuck, check console for errors (F12)

### Symptom 4: HTTP 404 or Blank White Page
- **Cause:** 
  - Server not running, OR
  - Wrong URL
- **Solution:**
  1. Check if `http://localhost:8080` loads login page
  2. If not, server isn't running: `npm run dev`
  3. If yes, try patient URL again

### Symptom 5: JavaScript Errors in Console
- **Cause:** Missing dependency or component error
- **Solution:**
  1. Take screenshot of error
  2. Check error message
  3. May need to restart dev server: `npm run dev`

---

## Port Mapping

**If port 8080 doesn't work**, try these:
- `http://localhost:3000` (common default)
- `http://localhost:5173` (Vite default)
- `http://localhost:8000`

**To find the correct port:**
1. Look at terminal output when you run `npm run dev`
2. It should say something like: "Local: http://localhost:5173"

---

## URL Paths (When Logged In)

Once authenticated, these links work:

| Page | URL |
|------|-----|
| Dashboard | `/patient` |
| Appointments | `/patient/appointments` |
| Book Appointment | `/patient/appointments/book` |
| Medical Records | `/patient/records` |
| Profile | `/patient/profile` |

---

## Quick Test

Run this in browser console after logging in:

```javascript
// Should return patient dashboard data
fetch('/api/appointments')
  .then(r => r.json())
  .then(d => console.log('Appointments:', d))
  .catch(e => console.log('Error:', e))
```

---

## Still Stuck?

Run these debug commands and share output:

```javascript
// Check auth status
console.log('Auth:', JSON.parse(localStorage.getItem('auth') || '{}'));

// Check server response
fetch('http://localhost:8080').then(r => console.log('Server status:', r.status));

// Check if page components loaded
console.log('Window._debug:', {
  hasAuth: !!localStorage.getItem('auth'),
  hasToken: !!JSON.parse(localStorage.getItem('auth') || '{}').token,
  currentURL: window.location.href
});
```

---

## Success Checklist

When working correctly, you should see:

- ✅ Login page (before login)
- ✅ Able to login with any email
- ✅ Redirected to `/patient` (after login)
- ✅ Patient dashboard with tabs
- ✅ Appointments listed
- ✅ "Book Appointments" link works
- ✅ Top navigation shows your email
- ✅ "Logout" button works
- ✅ After logout, redirects to login

---

## Architecture Overview

```
Browser → Login Page
    ↓
Enter email + password
    ↓
AuthContext (stores token + user)
    ↓
localStorage.auth (persists login)
    ↓
ProtectedRoute (checks auth)
    ↓
PatientDashboardLayout + PatientDashboard
    ↓
Shows patient content
```

---

That should solve it! Let me know if you still have issues after trying these steps.
