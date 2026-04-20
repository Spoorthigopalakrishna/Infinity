// ***********************************************************
// rbac.spec.js — Role-Based Access Control E2E Tests
// Verifies route protection, redirects, and UI visibility per role
// ***********************************************************

describe('Role-Based Access Control (RBAC)', () => {
    const roleDashboards = {
        admin: '/admin',
        doctor: '/doctor',
        patient: '/patient',
        staff: '/staff',
    };

    const roleRoutes = {
        admin: ['/admin', '/admin/users', '/admin/profile', '/admin/reports'],
        doctor: ['/doctor', '/doctor/schedule', '/doctor/patients', '/doctor/appointments', '/doctor/records', '/doctor/profile', '/doctor/messages'],
        patient: ['/patient', '/patient/appointments', '/patient/records', '/patient/profile', '/patient/messages', '/patient/privacy', '/patient/symptom-checker'],
        staff: ['/staff', '/staff/queue', '/staff/support', '/staff/profile'],
    };

    // ─── Route Access Tests per Role ───────────────────────────

    Object.keys(roleDashboards).forEach((role) => {
        describe(`${role.charAt(0).toUpperCase() + role.slice(1)} Role`, () => {
            beforeEach(() => {
                cy.loginAs(role);
            });

            it(`should access own dashboard at ${roleDashboards[role]}`, () => {
                cy.url().should('include', roleDashboards[role]);
            });

            it('should access all allowed routes', () => {
                roleRoutes[role].forEach((route) => {
                    cy.visit(route);
                    cy.url().should('include', roleDashboards[role]);
                    // Should NOT be redirected to login
                    cy.url().should('not.include', '/login');
                });
            });

            it('should be redirected when accessing other role dashboards', () => {
                Object.keys(roleDashboards).forEach((otherRole) => {
                    if (otherRole !== role) {
                        cy.visit(roleDashboards[otherRole]);
                        // Should be redirected to own dashboard
                        cy.url().should('include', roleDashboards[role]);
                    }
                });
            });
        });
    });

    // ─── Unauthenticated Access ────────────────────────────────

    describe('Unauthenticated Access', () => {
        it('should redirect /admin to /login when not authenticated', () => {
            cy.visit('/admin');
            cy.url().should('include', '/login');
        });

        it('should redirect /doctor to /login when not authenticated', () => {
            cy.visit('/doctor');
            cy.url().should('include', '/login');
        });

        it('should redirect /patient to /login when not authenticated', () => {
            cy.visit('/patient');
            cy.url().should('include', '/login');
        });

        it('should redirect /staff to /login when not authenticated', () => {
            cy.visit('/staff');
            cy.url().should('include', '/login');
        });

        it('should allow access to /login without authentication', () => {
            cy.visit('/login');
            cy.url().should('include', '/login');
        });

        it('should allow access to /signup without authentication', () => {
            cy.visit('/signup');
            cy.url().should('include', '/signup');
        });
    });

    // ─── Sidebar Navigation Visibility ─────────────────────────

    describe('Sidebar Navigation', () => {
        it('should show admin navigation items for admin user', () => {
            cy.loginAs('admin');
            cy.contains(/dashboard/i).should('be.visible');
            cy.contains(/users/i).should('be.visible');
        });

        it('should show doctor navigation items for doctor user', () => {
            cy.loginAs('doctor');
            cy.contains(/dashboard/i).should('be.visible');
            cy.contains(/schedule/i).should('be.visible');
            cy.contains(/patients/i).should('be.visible');
        });

        it('should show patient navigation items for patient user', () => {
            cy.loginAs('patient');
            cy.contains(/dashboard/i).should('be.visible');
            cy.contains(/appointments/i).should('be.visible');
        });

        it('should show staff navigation items for staff user', () => {
            cy.loginAs('staff');
            cy.contains(/dashboard/i).should('be.visible');
        });
    });
});
