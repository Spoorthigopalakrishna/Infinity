// ***********************************************************
// Centralized Selectors
// Single source of truth for all CSS selectors used in tests
// ***********************************************************

export const SELECTORS = {
    // ── Login Page ─────────────────────────────────────────────
    login: {
        emailInput: 'input[type="email"]',
        passwordInput: 'input[type="password"]',
        roleSelect: 'select',
        submitButton: 'button[type="submit"]',
        errorAlert: '.bg-destructive\\/10',
        roleError: '.bg-warning\\/10',
        signUpLink: 'a[href="/signup"]',
        forgotPasswordLink: 'a[href="/forgot-password"]',
        rememberMe: 'input[type="checkbox"]',
        passwordToggle: 'button[aria-label*="password"], button[class*="eye"]',
    },

    // ── Signup / Register Page ─────────────────────────────────
    signup: {
        firstNameInput: 'input[name="firstName"]',
        lastNameInput: 'input[name="lastName"]',
        emailInput: 'input[type="email"]',
        passwordInput: 'input[name="password"], input[type="password"]',
        confirmPasswordInput: 'input[name="confirmPassword"]',
        phoneInput: 'input[type="tel"]',
        roleSelect: 'select',
        submitButton: 'button[type="submit"]',
        loginLink: 'a[href="/login"]',
        validationError: '[class*="error"], [class*="destructive"], p[class*="text-red"], p[class*="text-destructive"]',
    },

    // ── Dashboard / Layout ─────────────────────────────────────
    layout: {
        sidebar: 'aside, nav, [class*="sidebar"], [class*="Sidebar"]',
        sidebarLink: 'aside a, nav a, [class*="sidebar"] a, [class*="Sidebar"] a',
        sidebarActiveLink: 'aside a[class*="active"], nav a[aria-current="page"], [class*="sidebar"] a[class*="active"]',
        mainContent: 'main, [class*="main-content"]',
        header: 'header',
        logoutButton: 'button:contains("Logout"), button:contains("Log Out"), button:contains("Sign Out")',
        pageHeading: 'h1, h2',
    },

    // ── Appointments ───────────────────────────────────────────
    appointments: {
        appointmentList: '[class*="appointment"]',
        bookButton: 'a[href*="book"], button:contains("Book")',
        doctorCard: '[class*="doctor"], [class*="Doctor"]',
        calendarDay: '[class*="calendar"] button, [class*="day"]',
        timeSlot: '[class*="slot"], [class*="time"]',
        confirmButton: 'button:contains("Confirm"), button:contains("Book Appointment")',
        cancelButton: 'button:contains("Cancel")',
        rescheduleButton: 'button:contains("Reschedule")',
        statusBadge: '[class*="badge"], [class*="status"]',
        appointmentCard: '[class*="card"], [class*="Card"]',
    },

    // ── Chat / Messages ────────────────────────────────────────
    chat: {
        chatPage: '[class*="chat"], [class*="Chat"]',
        messageInput: 'input[type="text"], textarea',
        sendButton: 'button:contains("Send"), button[type="submit"]',
        messageBubble: '[class*="message"], [class*="bubble"]',
        chatHeader: '[class*="header"], [class*="Header"]',
        attachButton: 'button:contains("Attach"), [class*="attach"]',
        encryptionIndicator: '[class*="encrypt"], [class*="secure"], [class*="lock"], [class*="shield"]',
    },

    // ── Privacy & Consent ──────────────────────────────────────
    privacy: {
        consentToggle: '[role="switch"], input[type="checkbox"]',
        dataRightsSection: '[class*="rights"], [class*="Rights"]',
        privacyInfo: '[class*="privacy"], [class*="Privacy"]',
        requestButton: 'button:contains("Request"), button:contains("Submit")',
        consentHistory: '[class*="history"], [class*="History"]',
        securityIndicator: '[class*="security"], [class*="Security"]',
    },

    // ── Notifications / Reminders ──────────────────────────────
    notifications: {
        reminderCard: '[class*="reminder"], [class*="Reminder"]',
        priorityBadge: '[class*="priority"], [class*="badge"]',
        dueDateText: '[class*="due"], [class*="date"]',
        statusLabel: '[class*="status"]',
        card: '[class*="card"], [class*="Card"]',
    },

    // ── Symptom Checker ────────────────────────────────────────
    symptomChecker: {
        stepIndicator: '[class*="step"], [class*="Step"], [class*="progress"]',
        symptomChip: '[class*="chip"], [class*="tag"], [class*="badge"], button[class*="symptom"]',
        symptomCheckbox: 'input[type="checkbox"], [role="checkbox"]',
        bodyAreaSelector: 'select, [role="combobox"], [class*="body-area"], [class*="bodyArea"]',
        severityInput: 'input[type="range"], select, [role="slider"]',
        durationInput: 'input, select',
        additionalInfoTextarea: 'textarea',
        nextButton: 'button:contains("Next"), button:contains("Continue")',
        backButton: 'button:contains("Back"), button:contains("Previous")',
        submitButton: 'button:contains("Submit"), button:contains("Check"), button:contains("Analyze")',
        resultSection: '[class*="result"], [class*="Result"], [class*="analysis"], [class*="Analysis"]',
    },

    // ── Profile Pages ──────────────────────────────────────────
    profile: {
        profileHeading: 'h1, h2',
        nameField: 'input[name="firstName"], input[name="name"], input[name="fullName"]',
        emailField: 'input[type="email"], input[name="email"]',
        phoneField: 'input[type="tel"], input[name="phone"]',
        saveButton: 'button:contains("Save"), button:contains("Update"), button[type="submit"]',
        avatar: '[class*="avatar"], [class*="Avatar"], img[class*="profile"]',
        editButton: 'button:contains("Edit"), button[aria-label*="edit"]',
    },

    // ── Common ─────────────────────────────────────────────────
    common: {
        loadingSpinner: '.animate-spin, [class*="loader"], [class*="Loader"]',
        toast: '[class*="toast"], [class*="Toast"], [data-sonner-toast]',
        dialog: '[role="dialog"]',
        dialogConfirm: '[role="dialog"] button:contains("Confirm"), [role="dialog"] button:contains("Yes")',
        dialogCancel: '[role="dialog"] button:contains("Cancel"), [role="dialog"] button:contains("No")',
        card: '[class*="card"], [class*="Card"]',
        emptyState: '[class*="empty"], [class*="no-data"], [class*="no-results"]',
    },
};
