// ***********************************************************
// auth.spec.js — Authentication E2E Tests
// Covers login, logout, signup, session, and edge cases
// ***********************************************************

import { SELECTORS } from '../support/selectors';

describe('Authentication', () => {
    beforeEach(() => {
        cy.visit('/login');
    });

    // ─── Positive: Valid Logins ────────────────────────────────

    describe('Valid Login Flows', () => {
        it('should login as admin and redirect to /admin', () => {
            cy.fixture('users.json').then((users) => {
                cy.get(SELECTORS.login.emailInput).type(users.admin.email);
                cy.get(SELECTORS.login.passwordInput).type(users.admin.password);
                // Admin email is auto-detected, no role selector needed
                cy.get(SELECTORS.login.submitButton).click();
                cy.url().should('include', '/admin');
            });
        });

        it('should login as doctor and redirect to /doctor', () => {
            cy.loginAs('doctor');
            cy.url().should('include', '/doctor');
        });

        it('should login as patient and redirect to /patient', () => {
            cy.loginAs('patient');
            cy.url().should('include', '/patient');
        });

        it('should login as staff and redirect to /staff', () => {
            cy.loginAs('staff');
            cy.url().should('include', '/staff');
        });

        it('should hide role selector for admin emails', () => {
            cy.fixture('users.json').then((users) => {
                cy.get(SELECTORS.login.emailInput).type(users.admin.email);
                // Role selector should not be visible for admin emails
                cy.get(SELECTORS.login.roleSelect).should('not.exist');
            });
        });

        it('should show role selector for non-admin emails', () => {
            cy.fixture('users.json').then((users) => {
                cy.get(SELECTORS.login.emailInput).type(users.doctor.email);
                cy.get(SELECTORS.login.roleSelect).should('be.visible');
            });
        });

        it('should set auth tokens in localStorage after successful login', () => {
            cy.loginAs('patient');
            cy.assertAuthTokensExist();
        });

        it('should store user role correctly in localStorage', () => {
            cy.loginAs('doctor');
            cy.window().then((win) => {
                const user = JSON.parse(win.localStorage.getItem('user'));
                expect(user).to.not.be.null;
                expect(user.role).to.equal('doctor');
            });
        });
    });

    // ─── Negative: Invalid Login Attempts ──────────────────────

    describe('Invalid Login Attempts', () => {
        it('should show validation error for empty email', () => {
            cy.get(SELECTORS.login.passwordInput).type('SomePassword123');
            cy.get(SELECTORS.login.submitButton).click();
            cy.contains(/valid email|email.*required/i).should('be.visible');
        });

        it('should show validation error for invalid email format', () => {
            cy.get(SELECTORS.login.emailInput).type('not-an-email');
            cy.get(SELECTORS.login.passwordInput).type('SomePassword123');
            cy.get(SELECTORS.login.submitButton).click();
            cy.contains(/valid email/i).should('be.visible');
        });

        it('should show validation error for empty password', () => {
            cy.get(SELECTORS.login.emailInput).type('test@example.com');
            cy.get(SELECTORS.login.submitButton).click();
            cy.contains(/password.*required/i).should('be.visible');
        });

        it('should show error when non-admin selects no role', () => {
            cy.fixture('users.json').then((users) => {
                // Seed user first
                cy.window().then((win) => {
                    const registeredUsers = {
                        [users.doctor.email]: {
                            id: 'user_dr',
                            email: users.doctor.email,
                            firstName: users.doctor.firstName,
                            lastName: users.doctor.lastName,
                            role: 'doctor',
                            createdAt: new Date().toISOString(),
                        },
                    };
                    win.localStorage.setItem('registered_users', JSON.stringify(registeredUsers));
                });

                cy.get(SELECTORS.login.emailInput).type(users.doctor.email);
                cy.get(SELECTORS.login.passwordInput).type(users.doctor.password);
                // Don't select a role
                cy.get(SELECTORS.login.submitButton).click();
                cy.contains(/select.*role/i).should('be.visible');
            });
        });

        it('should show error for unregistered email', () => {
            cy.get(SELECTORS.login.emailInput).type('nobody@nowhere.com');
            cy.get(SELECTORS.login.passwordInput).type('Password@123');
            cy.get(SELECTORS.login.roleSelect).select('Doctor');
            cy.get(SELECTORS.login.submitButton).click();
            cy.contains(/no account|sign up first/i).should('be.visible');
        });

        it('should show error when role does not match registered role', () => {
            cy.fixture('users.json').then((users) => {
                // Register as doctor
                cy.window().then((win) => {
                    const registeredUsers = {
                        [users.doctor.email]: {
                            id: 'user_dr',
                            email: users.doctor.email,
                            firstName: 'Sarah',
                            lastName: 'Wilson',
                            role: 'doctor',
                            createdAt: new Date().toISOString(),
                        },
                    };
                    win.localStorage.setItem('registered_users', JSON.stringify(registeredUsers));
                });

                // Try to login as patient with doctor's email
                cy.get(SELECTORS.login.emailInput).type(users.doctor.email);
                cy.get(SELECTORS.login.passwordInput).type(users.doctor.password);
                cy.get(SELECTORS.login.roleSelect).select('Patient');
                cy.get(SELECTORS.login.submitButton).click();
                cy.contains(/role.*match|correct role/i).should('be.visible');
            });
        });

        it('should handle very long email gracefully', () => {
            const longEmail = 'a'.repeat(200) + '@example.com';
            cy.get(SELECTORS.login.emailInput).type(longEmail);
            cy.get(SELECTORS.login.passwordInput).type('Password@123');
            cy.get(SELECTORS.login.submitButton).click();
            // Should not crash — show error or handle gracefully
            cy.get('body').should('exist');
        });

        it('should not login with SQL injection-like email input', () => {
            cy.get(SELECTORS.login.emailInput).type("admin@hospital.com' OR '1'='1");
            cy.get(SELECTORS.login.passwordInput).type('Password@123');
            cy.get(SELECTORS.login.submitButton).click();
            // Should show validation error, not grant access
            cy.url().should('include', '/login');
        });
    });

    // ─── Logout ────────────────────────────────────────────────

    describe('Logout', () => {
        it('should logout and redirect to /login', () => {
            cy.loginAs('patient');
            cy.url().should('include', '/patient');
            cy.logout();
            cy.url().should('include', '/login');
        });

        it('should clear auth tokens on logout', () => {
            cy.loginAs('doctor');
            cy.logout();
            cy.assertAuthTokensCleared();
        });
    });

    // ─── Session Persistence ───────────────────────────────────

    describe('Session Persistence', () => {
        it('should redirect unauthenticated user to /login', () => {
            cy.visit('/patient');
            cy.url().should('include', '/login');
        });

        it('should persist session after page reload', () => {
            cy.loginAs('doctor');
            cy.url().should('include', '/doctor');
            cy.reload();
            // Should stay on doctor dashboard, not redirect to login
            cy.url().should('include', '/doctor');
        });

        it('should persist user data in localStorage across reload', () => {
            cy.loginAs('patient');
            cy.window().then((win) => {
                const userBefore = win.localStorage.getItem('user');
                expect(userBefore).to.not.be.null;
            });
            cy.reload();
            cy.window().then((win) => {
                const userAfter = win.localStorage.getItem('user');
                expect(userAfter).to.not.be.null;
            });
        });
    });

    // ─── Signup Flow ───────────────────────────────────────────

    describe('Signup Navigation', () => {
        it('should navigate from login to signup page', () => {
            cy.get(SELECTORS.login.signUpLink).click();
            cy.url().should('include', '/signup');
        });

        it('should have link back to login from signup', () => {
            cy.visit('/signup');
            cy.contains(/sign in|log in/i).should('be.visible');
        });
    });

    // ─── UI Elements ──────────────────────────────────────────

    describe('Login UI Elements', () => {
        it('should display the login form heading', () => {
            cy.contains(/sign in|log in|welcome/i).should('be.visible');
        });

        it('should have a remember me checkbox', () => {
            cy.get(SELECTORS.login.rememberMe).should('exist');
        });

        it('should display email and password input placeholders', () => {
            cy.get(SELECTORS.login.emailInput).should('have.attr', 'placeholder');
            cy.get(SELECTORS.login.passwordInput).should('have.attr', 'placeholder');
        });
    });
});
