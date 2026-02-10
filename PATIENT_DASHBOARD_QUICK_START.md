# Patient Dashboard - Quick Start Guide

## Step 1: Login as Patient

1. Go to `http://localhost:8080/login`
2. Enter any email (e.g., `patient@test.com`)
3. Enter any password (e.g., `password123`)
4. Click "Login"
5. You'll be logged in as a patient

## Step 2: Complete Profile (if required)

If you see a profile form, fill it in and submit. This is one-time only.

After that, you'll automatically go to the patient dashboard.

## Step 3: Access Patient Dashboard

After login, go to:
- `http://localhost:8080/patient`

## Troubleshooting

### Issue: Keep redirecting to /login
- **Solution:** Make sure you're logged in
- Check browser console (F12) for errors
- Try clearing cache: `localStorage.clear()` in console, then refresh

### Issue: Redirects to /complete-profile
- **Solution:** Fill in and submit the profile form
- After submission, you'll go to dashboard
- Complete profile only needed once per email

### Issue: Blank page with loading spinner
- **Solution:** Wait 3-5 seconds for page to load
- If still blank after 5 seconds, check console for errors

### Issue: 404 or blank white page
- **Solution:** 
  - Check if server is running
  - Try: `http://localhost:8080` (should show login page)
  - Check console for JavaScript errors (F12)

## What You'll See

Once logged in and on the patient dashboard (`/patient`), you'll see:

- **Top bar:** Hospital header with user info
- **Left sidebar:** Navigation menu
- **Main area:** Patient Dashboard with tabs for:
  - Overview (appointments summary)
  - Patient info
  - Medical history
  - Clinical data
  - Lab results
  - Prescriptions
  - Hospitalization
  - Immunizations
  - Lifestyle info
  - Legal/consent
  - Security/audit

## Key Features

✅ **View Appointments** - See your scheduled appointments  
✅ **Book Appointments** - Create new appointment requests  
✅ **View Medical Records** - Access your health information  
✅ **Update Profile** - Keep your info current  
✅ **Search Tabs** - Quick navigation with search bar  

## Default Test User

If you want to use a predefined account:
- **Email:** `patient@test.com`
- **Password:** `password` (any password works)
- **Role:** patient (auto-assigned)

## Still Having Issues?

1. **Press F12** to open Developer Tools
2. Go to **Console tab**
3. Share any red error messages you see
4. Also check **Network** tab for failed API requests

---

## Quick Links

- Login: `http://localhost:8080/login`
- Patient Dashboard: `http://localhost:8080/patient`
- Book Appointment: `http://localhost:8080/patient/appointments/book`
- My Appointments: `http://localhost:8080/patient/appointments`
- My Records: `http://localhost:8080/patient/records`
- My Profile: `http://localhost:8080/patient/profile`
