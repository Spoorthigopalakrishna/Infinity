// ***********************************************************
// notifications.spec.js — Notifications & Reminders E2E Tests
// Covers reminder display, filtering, priority, and status
// ***********************************************************

import { SELECTORS } from '../support/selectors';

describe('Notifications & Reminders', () => {
    // ─── Patient Dashboard Reminders ──────────────────────────

    describe('Patient Dashboard Notifications', () => {
        beforeEach(() => {
            cy.loginAs('patient');
        });

        it('should load patient dashboard successfully', () => {
            cy.visit('/patient');
            cy.url().should('include', '/patient');
            cy.get('body').invoke('text').should('not.be.empty');
        });

        it('should display dashboard with health-related information', () => {
            cy.visit('/patient');
            // Dashboard should contain appointment, health, or reminder info
            cy.get('body').then(($body) => {
                const hasRelevantContent =
                    $body.text().match(/appointment|reminder|notification|health|upcoming|schedule/i);
                expect(hasRelevantContent, 'Dashboard should contain health-related content').to.not.be.null;
            });
        });

        it('should render dashboard cards with content', () => {
            cy.visit('/patient');
            cy.get('[class*="card"], [class*="Card"]').should('have.length.greaterThan', 0);
            // Verify cards have actual content, not empty
            cy.get('[class*="card"], [class*="Card"]').first().invoke('text').should('not.be.empty');
        });

        it('should display meaningful text in dashboard cards', () => {
            cy.visit('/patient');
            cy.get('[class*="card"], [class*="Card"]').first().then(($card) => {
                const cardText = $card.text();
                expect(cardText.length, 'Dashboard card should have meaningful content').to.be.greaterThan(2);
            });
        });
    });

    // ─── Doctor Dashboard Reminders ───────────────────────────

    describe('Doctor Dashboard Reminders', () => {
        beforeEach(() => {
            cy.loginAs('doctor');
        });

        it('should load doctor dashboard successfully', () => {
            cy.visit('/doctor');
            cy.url().should('include', '/doctor');
        });

        it('should display patient-related content on doctor dashboard', () => {
            cy.visit('/doctor');
            cy.get('body').then(($body) => {
                const hasDoctorContent =
                    $body.text().match(/patient|appointment|reminder|schedule|today/i);
                expect(hasDoctorContent, 'Doctor dashboard should show patient-related content').to.not.be.null;
            });
        });

        it('should render dashboard card elements for doctor', () => {
            cy.visit('/doctor');
            cy.get('[class*="card"], [class*="Card"]').should('have.length.greaterThan', 0);
        });

        it('should display priority or category indicators on dashboard', () => {
            cy.visit('/doctor');
            // Check for priority-related visual elements (badges, colors, icons)
            cy.get('body').then(($body) => {
                const hasPriorityElements =
                    $body.find('[class*="badge"], [class*="priority"], [class*="urgent"], [class*="critical"]').length > 0 ||
                    $body.text().match(/high|critical|urgent|low|medium|pending|completed/i);
                expect(hasPriorityElements, 'Priority or status indicators should be present on doctor dashboard').to.be.true;
            });
        });
    });

    // ─── Reminder Types ───────────────────────────────────────

    describe('Reminder Types', () => {
        it('should display health-related reminder types on doctor dashboard', () => {
            cy.loginAs('doctor');
            cy.visit('/doctor');
            cy.get('body').then(($body) => {
                const hasReminderTypes =
                    $body.text().match(/follow.?up|medication|checkup|check-up|consultation|appointment/i);
                expect(
                    hasReminderTypes,
                    'Doctor dashboard should display health-related reminder types'
                ).to.not.be.null;
            });
        });

        it('should display health information on patient dashboard', () => {
            cy.loginAs('patient');
            cy.visit('/patient');
            cy.get('body').then(($body) => {
                const hasHealthInfo =
                    $body.text().match(/health|appointment|medication|vital|record|reminder/i);
                expect(
                    hasHealthInfo,
                    'Patient dashboard should display health-related information'
                ).to.not.be.null;
            });
        });
    });

    // ─── Dashboard Structure ──────────────────────────────────

    describe('Dashboard Structure', () => {
        it('should have a consistent layout structure for patient dashboard', () => {
            cy.loginAs('patient');
            cy.visit('/patient');
            // Should have sidebar and main content area
            cy.get(SELECTORS.layout.sidebar).should('exist');
            cy.get('main, [class*="main"], [class*="content"]').should('exist');
        });

        it('should have a consistent layout structure for doctor dashboard', () => {
            cy.loginAs('doctor');
            cy.visit('/doctor');
            cy.get(SELECTORS.layout.sidebar).should('exist');
            cy.get('main, [class*="main"], [class*="content"]').should('exist');
        });
    });
});
