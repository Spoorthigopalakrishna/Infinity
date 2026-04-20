// ***********************************************************
// user-journeys.spec.js — End-to-End User Journey Tests
// Complete cross-page workflow tests simulating real user behavior
// ***********************************************************

describe('User Journeys', () => {
    // ─── Patient Journey ──────────────────────────────────────
    // Login → Dashboard → Book Appointment → View Appointments
    //     → Messages → Privacy → Profile → Logout

    describe('Patient Full Journey', () => {
        it('should complete a full patient workflow', () => {
            // Step 1: Login as patient
            cy.loginAs('patient');
            cy.url().should('include', '/patient');

            // Step 2: Verify dashboard loads with relevant content
            cy.get('body').invoke('text').then((text) => {
                const hasDashboardContent = text.match(/dashboard|appointment|health|welcome/i);
                expect(hasDashboardContent, 'Dashboard should have relevant content').to.not.be.null;
            });

            // Step 3: Navigate to appointments
            cy.visit('/patient/appointments');
            cy.url().should('include', '/patient/appointments');
            cy.contains(/appointment/i).should('be.visible');

            // Step 4: Navigate to booking page
            cy.visit('/patient/appointments/book');
            cy.url().should('include', '/patient/appointments/book');
            cy.contains(/doctor|dr\.|book|select/i).should('be.visible');

            // Step 5: Navigate to messages/chat
            cy.visit('/patient/messages');
            cy.url().should('include', '/patient/messages');
            cy.get('body').invoke('text').should('not.be.empty');

            // Step 6: Navigate to privacy page
            cy.visit('/patient/privacy');
            cy.url().should('include', '/patient/privacy');
            cy.contains(/privacy|consent|data/i).should('be.visible');

            // Step 7: Navigate to profile
            cy.visit('/patient/profile');
            cy.url().should('include', '/patient/profile');
            cy.contains(/profile/i).should('be.visible');

            // Step 8: Logout
            cy.logout();
            cy.url().should('include', '/login');
        });
    });

    // ─── Doctor Journey ───────────────────────────────────────
    // Login → Dashboard → Schedule → Patients → Appointments
    //     → Messages → Profile → Logout

    describe('Doctor Full Journey', () => {
        it('should complete a full doctor workflow', () => {
            // Step 1: Login as doctor
            cy.loginAs('doctor');
            cy.url().should('include', '/doctor');

            // Step 2: Verify dashboard loads
            cy.get('body').invoke('text').then((text) => {
                const hasDoctorContent = text.match(/dashboard|patient|appointment|schedule/i);
                expect(hasDoctorContent, 'Doctor dashboard should have relevant content').to.not.be.null;
            });

            // Step 3: Navigate to schedule
            cy.visit('/doctor/schedule');
            cy.url().should('include', '/doctor/schedule');
            cy.get('body').invoke('text').should('not.be.empty');

            // Step 4: Navigate to patients list
            cy.visit('/doctor/patients');
            cy.url().should('include', '/doctor/patients');
            cy.get('body').invoke('text').should('not.be.empty');

            // Step 5: Navigate to appointments
            cy.visit('/doctor/appointments');
            cy.url().should('include', '/doctor/appointments');
            cy.contains(/appointment/i).should('be.visible');

            // Step 6: Navigate to messages
            cy.visit('/doctor/messages');
            cy.url().should('include', '/doctor/messages');

            // Step 7: Navigate to profile
            cy.visit('/doctor/profile');
            cy.url().should('include', '/doctor/profile');

            // Step 8: Logout
            cy.logout();
            cy.url().should('include', '/login');
        });
    });

    // ─── Admin Journey ────────────────────────────────────────
    // Login → Dashboard → User Management → Reports → Profile → Logout

    describe('Admin Full Journey', () => {
        it('should complete a full admin workflow', () => {
            // Step 1: Login as admin
            cy.loginAs('admin');
            cy.url().should('include', '/admin');

            // Step 2: Verify dashboard loads
            cy.get('body').invoke('text').then((text) => {
                const hasAdminContent = text.match(/dashboard|admin|overview|system/i);
                expect(hasAdminContent, 'Admin dashboard should have relevant content').to.not.be.null;
            });

            // Step 3: Navigate to user management
            cy.visit('/admin/users');
            cy.url().should('include', '/admin/users');
            cy.get('body').invoke('text').should('not.be.empty');

            // Step 4: Navigate to profile
            cy.visit('/admin/profile');
            cy.url().should('include', '/admin/profile');

            // Step 5: Logout
            cy.logout();
            cy.url().should('include', '/login');
        });
    });

    // ─── Staff Journey ────────────────────────────────────────
    // Login → Dashboard → Queue → Support → Profile → Logout

    describe('Staff Full Journey', () => {
        it('should complete a full staff workflow', () => {
            // Step 1: Login as staff
            cy.loginAs('staff');
            cy.url().should('include', '/staff');

            // Step 2: Verify dashboard loads
            cy.get('body').invoke('text').should('not.be.empty');

            // Step 3: Navigate to queue management
            cy.visit('/staff/queue');
            cy.url().should('include', '/staff/queue');

            // Step 4: Navigate to support page
            cy.visit('/staff/support');
            cy.url().should('include', '/staff/support');

            // Step 5: Navigate to profile
            cy.visit('/staff/profile');
            cy.url().should('include', '/staff/profile');

            // Step 6: Logout
            cy.logout();
            cy.url().should('include', '/login');
        });
    });

    // ─── Auth Flow Journey ────────────────────────────────────
    // Visit protected route → Redirect to login → Login → Dashboard
    //     → Logout → Visit protected route → Redirect to login again

    describe('Authentication Flow Journey', () => {
        it('should enforce authentication across the full lifecycle', () => {
            // Step 1: Visit protected route without auth
            cy.visit('/patient');
            cy.url().should('include', '/login');

            // Step 2: Login
            cy.loginAs('patient');
            cy.url().should('include', '/patient');

            // Step 3: Verify auth tokens exist
            cy.assertAuthTokensExist();

            // Step 4: Navigate to various protected pages
            cy.visit('/patient/appointments');
            cy.url().should('include', '/patient/appointments');

            // Step 5: Logout
            cy.logout();
            cy.url().should('include', '/login');

            // Step 6: Try accessing protected route again
            cy.visit('/patient');
            cy.url().should('include', '/login');
        });
    });

    // ─── Cross-Role Boundary Journey ──────────────────────────
    // Login as patient → Try doctor routes → Get blocked
    //     → Logout → Login as doctor → Access doctor routes successfully

    describe('Cross-Role Boundary Journey', () => {
        it('should enforce role boundaries when switching between roles', () => {
            // Step 1: Login as patient
            cy.loginAs('patient');
            cy.url().should('include', '/patient');

            // Step 2: Try to access doctor dashboard — should be blocked
            cy.visit('/doctor');
            cy.url().should('not.include', '/doctor');

            // Step 3: Logout
            cy.logout();
            cy.url().should('include', '/login');

            // Step 4: Login as doctor
            cy.loginAs('doctor');
            cy.url().should('include', '/doctor');

            // Step 5: Access doctor schedule — should work
            cy.visit('/doctor/schedule');
            cy.url().should('include', '/doctor/schedule');

            // Step 6: Try patient route — should be blocked
            cy.visit('/patient/appointments');
            cy.url().should('not.include', '/patient/appointments');
        });
    });

    // ─── Session Persistence Journey ──────────────────────────

    describe('Session Persistence Journey', () => {
        it('should maintain session across multiple page navigations', () => {
            cy.loginAs('patient');

            // Navigate through multiple pages without losing session
            const pages = [
                '/patient',
                '/patient/appointments',
                '/patient/messages',
                '/patient/privacy',
                '/patient/profile',
            ];

            pages.forEach((page) => {
                cy.visit(page);
                cy.url().should('not.include', '/login');
                cy.url().should('include', '/patient');
            });
        });

        it('should maintain session after page reload', () => {
            cy.loginAs('doctor');
            cy.url().should('include', '/doctor');

            // Reload the page
            cy.reload();
            cy.url().should('include', '/doctor');

            // Navigate to another page
            cy.visit('/doctor/schedule');
            cy.url().should('include', '/doctor/schedule');

            // Reload again
            cy.reload();
            cy.url().should('include', '/doctor/schedule');
        });
    });
});
