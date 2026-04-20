// ***********************************************************
// Custom Cypress Commands
// Reusable actions for authentication and state management
// ***********************************************************

import { SELECTORS } from './selectors';

/**
 * Clear all application state (localStorage, sessionStorage)
 */
Cypress.Commands.add('clearAppState', () => {
    cy.window().then((win) => {
        win.localStorage.clear();
        win.sessionStorage.clear();
    });
});

/**
 * Register a new user via the Signup page UI.
 * @param {Object} userData - { firstName, lastName, email, password, phone, role }
 */
Cypress.Commands.add('registerUser', (userData) => {
    cy.visit('/signup');
    cy.get('input[name="firstName"], input[placeholder*="First"]').first().clear().type(userData.firstName);
    cy.get('input[name="lastName"], input[placeholder*="Last"]').first().clear().type(userData.lastName);
    cy.get('input[name="email"], input[type="email"]').first().clear().type(userData.email);
    cy.get('input[name="phone"], input[placeholder*="Phone"], input[type="tel"]').first().clear().type(userData.phone || '1234567890');
    cy.get('input[name="password"], input[type="password"]').first().clear().type(userData.password);

    // Select role
    cy.get('select, [role="combobox"]').first().select(userData.role);

    // Submit the form
    cy.get('button[type="submit"]').click();

    // Wait for redirect away from signup
    cy.url().should('not.include', '/signup');
});

/**
 * Login via the Login page UI.
 * @param {string} role - One of 'admin', 'doctor', 'patient', 'staff'
 * @param {Object} [overrides] - Optional overrides for { email, password }
 */
Cypress.Commands.add('loginAs', (role, overrides = {}) => {
    cy.fixture('users.json').then((users) => {
        const user = users[role];
        const email = overrides.email || user.email;
        const password = overrides.password || user.password;

        // First, ensure the user is registered (except admin)
        if (role !== 'admin') {
            cy.window().then((win) => {
                const registeredUsers = JSON.parse(win.localStorage.getItem('registered_users') || '{}');
                if (!registeredUsers[email]) {
                    registeredUsers[email] = {
                        id: `user_${email.replace(/[^a-zA-Z0-9]/g, '_')}`,
                        email: email,
                        firstName: user.firstName,
                        lastName: user.lastName,
                        role: role,
                        phone: user.phone || '1234567890',
                        createdAt: new Date().toISOString(),
                        profileCompleted: true,
                    };
                    win.localStorage.setItem('registered_users', JSON.stringify(registeredUsers));
                }
            });
        }

        cy.visit('/login');
        cy.get(SELECTORS.login.emailInput).clear().type(email);
        cy.get(SELECTORS.login.passwordInput).clear().type(password);

        // Admin emails are auto-detected; non-admin needs role selection
        if (role !== 'admin') {
            cy.get(SELECTORS.login.roleSelect).select(role.charAt(0).toUpperCase() + role.slice(1));
        }

        cy.get(SELECTORS.login.submitButton).click();

        // Wait for navigation to the role dashboard
        const expectedPath = {
            admin: '/admin',
            doctor: '/doctor',
            patient: '/patient',
            staff: '/staff',
        }[role];

        cy.url().should('include', expectedPath, { timeout: 10000 });
    });
});

/**
 * Login as admin using predefined admin email.
 */
Cypress.Commands.add('loginAsAdmin', () => {
    cy.loginAs('admin');
});

/**
 * Seed localStorage directly for fast authentication (skips UI login).
 * Useful for tests that don't test login itself.
 * @param {string} role - One of 'admin', 'doctor', 'patient', 'staff'
 */
Cypress.Commands.add('setupLocalStorage', (role) => {
    cy.fixture('users.json').then((users) => {
        const user = users[role];
        const userData = {
            id: `user_${user.email.replace(/[^a-zA-Z0-9]/g, '_')}`,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: role,
            createdAt: new Date().toISOString(),
            profileCompleted: true,
        };

        const token = btoa(
            JSON.stringify({
                userId: userData.id,
                role: role,
                exp: Date.now() + 30 * 60 * 1000,
            })
        );

        // Seed registered users (for non-admin)
        if (role !== 'admin') {
            const registeredUsers = { [user.email]: userData };
            window.localStorage.setItem('registered_users', JSON.stringify(registeredUsers));
        }

        window.localStorage.setItem('accessToken', token);
        window.localStorage.setItem('user', JSON.stringify(userData));
    });
});

/**
 * Logout via sidebar/header logout button or by clearing state.
 */
Cypress.Commands.add('logout', () => {
    // Try to find and click a logout button; fallback to clearing state
    cy.get('body').then(($body) => {
        if ($body.find('[data-testid="logout-btn"], button:contains("Logout"), button:contains("Sign Out"), button:contains("Log Out")').length) {
            cy.contains(/log\s?out|sign\s?out/i).first().click({ force: true });
        } else {
            // Fallback: clear auth state directly
            cy.clearAppState();
            cy.visit('/login');
        }
    });
    cy.url().should('include', '/login');
});

/**
 * Navigate via sidebar link by matching text.
 * @param {string|RegExp} linkText - Text or regex to find the nav link
 */
Cypress.Commands.add('navigateViaSidebar', (linkText) => {
    cy.get(SELECTORS.layout.sidebar).should('exist');
    if (linkText instanceof RegExp) {
        cy.get(SELECTORS.layout.sidebar).contains(linkText).first().click({ force: true });
    } else {
        cy.get(SELECTORS.layout.sidebar).contains(linkText).first().click({ force: true });
    }
    // Wait for navigation to complete (no spinner, body has content)
    cy.waitForPageLoad();
});

/**
 * Assert that a visible heading contains the expected text.
 * @param {string|RegExp} text - Expected heading text
 */
Cypress.Commands.add('assertPageHeading', (text) => {
    cy.get(SELECTORS.layout.pageHeading).should('be.visible').and((headings) => {
        const found = [...headings].some((h) =>
            text instanceof RegExp ? text.test(h.textContent) : h.textContent.includes(text)
        );
        expect(found, `Expected heading containing "${text}"`).to.be.true;
    });
});

/**
 * Wait for the page to finish loading (spinners disappear, body has content).
 */
Cypress.Commands.add('waitForPageLoad', () => {
    // Wait for any loading spinners to disappear
    cy.get('body').should('exist');
    cy.get(SELECTORS.common.loadingSpinner, { timeout: 500 }).should('not.exist');
});

/**
 * Fill the signup form with the provided user data.
 * @param {Object} userData - { firstName, lastName, email, password, confirmPassword, phone, role }
 */
Cypress.Commands.add('fillSignupForm', (userData) => {
    if (userData.firstName) {
        cy.get(SELECTORS.signup.firstNameInput).clear().type(userData.firstName);
    }
    if (userData.lastName) {
        cy.get(SELECTORS.signup.lastNameInput).clear().type(userData.lastName);
    }
    if (userData.email) {
        cy.get(SELECTORS.signup.emailInput).clear().type(userData.email);
    }
    if (userData.phone) {
        cy.get(SELECTORS.signup.phoneInput).clear().type(userData.phone);
    }
    if (userData.password) {
        cy.get(SELECTORS.signup.passwordInput).first().clear().type(userData.password);
    }
    if (userData.confirmPassword) {
        cy.get(SELECTORS.signup.confirmPasswordInput).clear().type(userData.confirmPassword);
    }
    if (userData.role) {
        cy.get(SELECTORS.signup.roleSelect).select(userData.role);
    }
});

/**
 * Verify that auth tokens exist in localStorage after login.
 */
Cypress.Commands.add('assertAuthTokensExist', () => {
    cy.window().then((win) => {
        expect(win.localStorage.getItem('accessToken')).to.not.be.null;
        expect(win.localStorage.getItem('user')).to.not.be.null;
    });
});

/**
 * Verify that auth tokens are cleared from localStorage.
 */
Cypress.Commands.add('assertAuthTokensCleared', () => {
    cy.window().then((win) => {
        expect(win.localStorage.getItem('accessToken')).to.be.null;
        expect(win.localStorage.getItem('user')).to.be.null;
    });
});
