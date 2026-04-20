// ***********************************************************
// signup.spec.js — Signup / Registration E2E Tests
// Covers form rendering, validation, submission, and edge cases
// ***********************************************************

import { SELECTORS } from '../support/selectors';

describe('User Registration (Signup)', () => {
    beforeEach(() => {
        cy.visit('/signup');
    });

    // ─── Page Rendering ───────────────────────────────────────

    describe('Signup Page Rendering', () => {
        it('should render the signup form with all required fields', () => {
            cy.get(SELECTORS.signup.firstNameInput).should('exist');
            cy.get(SELECTORS.signup.lastNameInput).should('exist');
            cy.get(SELECTORS.signup.emailInput).should('exist');
            cy.get(SELECTORS.signup.phoneInput).should('exist');
            cy.get(SELECTORS.signup.passwordInput).should('exist');
            cy.get(SELECTORS.signup.roleSelect).should('exist');
            cy.get(SELECTORS.signup.submitButton).should('exist');
        });

        it('should display a link back to the login page', () => {
            cy.contains(/sign in|log in|already have an account/i).should('be.visible');
        });

        it('should display a page heading for registration', () => {
            cy.contains(/sign up|register|create.*account/i).should('be.visible');
        });
    });

    // ─── Form Validation ──────────────────────────────────────

    describe('Form Validation', () => {
        it('should show error when submitting empty form', () => {
            cy.get(SELECTORS.signup.submitButton).click();
            // At least one validation error should appear
            cy.get('body').then(($body) => {
                const hasError = $body.text().match(/required|please|must|invalid/i);
                expect(hasError, 'Validation error message should appear').to.not.be.null;
            });
        });

        it('should show error for invalid email format', () => {
            cy.get(SELECTORS.signup.firstNameInput).type('Jane');
            cy.get(SELECTORS.signup.lastNameInput).type('Doe');
            cy.get(SELECTORS.signup.emailInput).type('not-an-email');
            cy.get(SELECTORS.signup.passwordInput).first().type('Password@123');
            cy.get(SELECTORS.signup.submitButton).click();
            cy.contains(/valid email|invalid email/i).should('be.visible');
        });

        it('should show error for weak password (less than 6 characters)', () => {
            cy.get(SELECTORS.signup.firstNameInput).type('Jane');
            cy.get(SELECTORS.signup.lastNameInput).type('Doe');
            cy.get(SELECTORS.signup.emailInput).type('jane.doe@email.com');
            cy.get(SELECTORS.signup.passwordInput).first().type('12345');
            cy.get(SELECTORS.signup.submitButton).click();
            cy.contains(/at least 6|too short|password.*characters/i).should('be.visible');
        });

        it('should show error when passwords do not match', () => {
            cy.get(SELECTORS.signup.firstNameInput).type('Jane');
            cy.get(SELECTORS.signup.lastNameInput).type('Doe');
            cy.get(SELECTORS.signup.emailInput).type('jane.doe@email.com');
            cy.get(SELECTORS.signup.passwordInput).first().type('Password@123');
            // If confirm password field exists, type a different password
            cy.get('body').then(($body) => {
                if ($body.find(SELECTORS.signup.confirmPasswordInput).length) {
                    cy.get(SELECTORS.signup.confirmPasswordInput).type('DifferentPass@456');
                }
            });
            cy.get(SELECTORS.signup.submitButton).click();
            cy.get('body').then(($body) => {
                const hasMismatch = $body.text().match(/match|don't match|do not match/i);
                if ($body.find(SELECTORS.signup.confirmPasswordInput).length) {
                    expect(hasMismatch, 'Password mismatch error should appear').to.not.be.null;
                }
            });
        });

        it('should show error when no role is selected', () => {
            cy.get(SELECTORS.signup.firstNameInput).type('Jane');
            cy.get(SELECTORS.signup.lastNameInput).type('Doe');
            cy.get(SELECTORS.signup.emailInput).type('jane.doe@email.com');
            cy.get(SELECTORS.signup.passwordInput).first().type('Password@123');
            // Don't select a role — submit
            cy.get(SELECTORS.signup.submitButton).click();
            cy.get('body').then(($body) => {
                const hasRoleError = $body.text().match(/role.*required|select.*role|please.*role/i);
                expect(hasRoleError, 'Role selection error should appear').to.not.be.null;
            });
        });
    });

    // ─── Successful Registration ──────────────────────────────

    describe('Successful Registration', () => {
        it('should register a new patient and redirect', () => {
            const timestamp = Date.now();
            cy.fillSignupForm({
                firstName: 'Test',
                lastName: 'Patient',
                email: `test.patient.${timestamp}@email.com`,
                phone: '9876543210',
                password: 'TestPass@123',
                confirmPassword: 'TestPass@123',
                role: 'Patient',
            });
            cy.get(SELECTORS.signup.submitButton).click();
            // Should redirect away from signup (to login or dashboard)
            cy.url().should('not.include', '/signup', { timeout: 10000 });
        });

        it('should register a new doctor and redirect', () => {
            const timestamp = Date.now();
            cy.fillSignupForm({
                firstName: 'Test',
                lastName: 'Doctor',
                email: `test.doctor.${timestamp}@email.com`,
                phone: '9876543211',
                password: 'TestPass@123',
                confirmPassword: 'TestPass@123',
                role: 'Doctor',
            });
            cy.get(SELECTORS.signup.submitButton).click();
            cy.url().should('not.include', '/signup', { timeout: 10000 });
        });

        it('should store registered user in localStorage', () => {
            const timestamp = Date.now();
            const email = `test.storage.${timestamp}@email.com`;
            cy.fillSignupForm({
                firstName: 'Storage',
                lastName: 'Test',
                email: email,
                phone: '5551234567',
                password: 'TestPass@123',
                confirmPassword: 'TestPass@123',
                role: 'Patient',
            });
            cy.get(SELECTORS.signup.submitButton).click();
            cy.url().should('not.include', '/signup', { timeout: 10000 });
            // Verify registration persisted
            cy.window().then((win) => {
                const registered = JSON.parse(win.localStorage.getItem('registered_users') || '{}');
                expect(registered[email], 'User should be stored in localStorage').to.exist;
            });
        });
    });

    // ─── Navigation ───────────────────────────────────────────

    describe('Navigation', () => {
        it('should navigate to login page from signup', () => {
            cy.contains(/sign in|log in|already have/i).click();
            cy.url().should('include', '/login');
        });
    });
});
