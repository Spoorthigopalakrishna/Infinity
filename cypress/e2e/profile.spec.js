// ***********************************************************
// profile.spec.js — Profile Page E2E Tests
// Covers profile access, rendering, and form interactions per role
// ***********************************************************

import { SELECTORS } from '../support/selectors';

describe('Profile Pages', () => {
    const profileRoutes = {
        admin: '/admin/profile',
        doctor: '/doctor/profile',
        patient: '/patient/profile',
        staff: '/staff/profile',
    };

    // ─── Profile Access & Rendering per Role ──────────────────

    Object.entries(profileRoutes).forEach(([role, route]) => {
        describe(`${role.charAt(0).toUpperCase() + role.slice(1)} Profile`, () => {
            beforeEach(() => {
                cy.loginAs(role);
                cy.visit(route);
            });

            it(`should navigate to ${role} profile page`, () => {
                cy.url().should('include', route);
            });

            it('should render the profile page without errors', () => {
                cy.get('body').invoke('text').should('not.be.empty');
            });

            it('should display a profile-related heading', () => {
                cy.contains(/profile|account|settings|my.*info/i).should('be.visible');
            });

            it('should display user identification information', () => {
                cy.fixture('users.json').then((users) => {
                    const user = users[role];
                    cy.get('body').then(($body) => {
                        const bodyText = $body.text();
                        // At least one of: name, email, or role should be visible
                        const hasUserInfo =
                            bodyText.includes(user.firstName) ||
                            bodyText.includes(user.lastName) ||
                            bodyText.includes(user.email) ||
                            bodyText.match(new RegExp(role, 'i'));
                        expect(hasUserInfo, `User info for ${role} should be visible on profile`).to.be.true;
                    });
                });
            });

            it('should display an avatar or profile image area', () => {
                cy.get('body').then(($body) => {
                    const hasAvatar =
                        $body.find('[class*="avatar"], [class*="Avatar"], img[class*="profile"], svg[class*="user"]').length > 0 ||
                        $body.find('[class*="initials"]').length > 0;
                    expect(hasAvatar, 'Avatar or profile image should be present').to.be.true;
                });
            });
        });
    });

    // ─── Profile Form Interactions ────────────────────────────

    describe('Patient Profile Form', () => {
        beforeEach(() => {
            cy.loginAs('patient');
            cy.visit('/patient/profile');
        });

        it('should display editable form fields or edit button', () => {
            cy.get('body').then(($body) => {
                const hasEditableFields =
                    $body.find('input:not([type="hidden"]), textarea, select').length > 0 ||
                    $body.find('button:contains("Edit"), button[aria-label*="edit"]').length > 0;
                expect(hasEditableFields, 'Profile should have editable fields or an edit button').to.be.true;
            });
        });

        it('should have a save/update button', () => {
            cy.get('body').then(($body) => {
                const hasSaveButton =
                    $body.find('button:contains("Save"), button:contains("Update"), button[type="submit"]').length > 0;
                expect(hasSaveButton, 'Save/Update button should exist').to.be.true;
            });
        });
    });

    // ─── Cross-Role Profile Isolation ─────────────────────────

    describe('Profile Route Protection', () => {
        it('should not allow patient to access doctor profile', () => {
            cy.loginAs('patient');
            cy.visit('/doctor/profile');
            cy.url().should('not.include', '/doctor/profile');
        });

        it('should not allow doctor to access admin profile', () => {
            cy.loginAs('doctor');
            cy.visit('/admin/profile');
            cy.url().should('not.include', '/admin/profile');
        });

        it('should not allow staff to access patient profile', () => {
            cy.loginAs('staff');
            cy.visit('/patient/profile');
            cy.url().should('not.include', '/patient/profile');
        });
    });
});
