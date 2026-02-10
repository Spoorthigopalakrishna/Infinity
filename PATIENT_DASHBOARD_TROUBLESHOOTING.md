<!-- Patient Dashboard Troubleshooting -->

## Patient Dashboard Not Opening - Diagnosis & Solutions

### Issue: http://localhost:8080/patient shows blank/error

### Check #1: Are You Authenticated?

**Test:** Open browser console (F12) and check if you're logged in:
```javascript
// Open console and run:
const auth = JSON.parse(localStorage.getItem('auth') || '{}');
console.log('Authenticated:', !!auth.token);
console.log('User:', auth.user);
```

**If not authenticated:**
1. Go to http://localhost:8080/login
2. Login with a PATIENT account (role must be "patient")
3. Then try /patient again

### Check #2: Is Profile Completed?

**If ProtectedRoute redirects to /complete-profile:**
- This means patient hasn't filled in their profile yet
- Complete the profile form
- Then return to /patient

**Test:**
```javascript
const auth = JSON.parse(localStorage.getItem('auth') || '{}');
console.log('Profile Completed:', auth.user?.profileCompleted);
```

### Check #3: User Role

**Verify the role is exactly "patient":**
```javascript
const auth = JSON.parse(localStorage.getItem('auth') || '{}');
console.log('User Role:', auth.user?.role);
// Should output: patient
```

### Check #4: Check Browser Console Errors

1. Open F12 (Developer Tools)
2. Go to Console tab
3. Look for any red error messages
4. Share the error text

### Check #5: Network Issues

1. Open F12 → Network tab
2. Refresh page
3. Look for failed requests (red X)
4. Check if any API calls are returning 404 or 500

### Common Issues & Solutions

**Problem: "Redirects to /login"**
- Solution: Login as patient first

**Problem: "Redirects to /complete-profile"**
- Solution: Complete patient profile form

**Problem: "Blank page with loading spinner"**
- Wait 3-5 seconds (loading data)
- If still blank, check console for errors

**Problem: "404 Not Found"**
- Solution: Ensure server is running
- Check URL is exactly: http://localhost:8080/patient

**Problem: "Error: Cannot read property 'user' of null"**
- Solution: Clear localStorage and re-login
- Run: `localStorage.clear()` in console, refresh, login again

### Quick Debug Steps

1. **Clear cache:**
   ```javascript
   localStorage.clear();
   sessionStorage.clear();
   location.reload();
   ```

2. **Check auth status:**
   ```javascript
   console.log(JSON.parse(localStorage.getItem('auth') || '{}'));
   ```

3. **Verify server running:**
   - Open http://localhost:8080 in browser
   - Should show login page (not error)

4. **Check console for errors:**
   - F12 → Console tab
   - Look for red text
   - Share any errors you see

### Patient Test Credentials

If you need to test, use:
- Email: patient@example.com
- Password: password123
- Role: patient

### If Still Not Working

1. Check the Network tab for API errors
2. Share the exact error message from console
3. Verify you're using the right role (must be "patient")
4. Check if profile is complete (don't redirect to /complete-profile)
