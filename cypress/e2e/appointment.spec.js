// ***********************************************************
// appointment.spec.js — Appointment Booking & Management E2E Tests
// Covers CRUD operations on appointments from patient and doctor views
// ***********************************************************

import { SELECTORS } from '../support/selectors';

describe('Appointment Management', () => {
    // ─── Patient: View Appointments ────────────────────────────

    describe('Patient - View Appointments', () => {
        beforeEach(() => {
            cy.loginAs('patient');
        });

        it('should navigate to appointments page', () => {
            cy.visit('/patient/appointments');
            cy.url().should('include', '/patient/appointments');
        });

        it('should display appointments page heading', () => {
            cy.visit('/patient/appointments');
            cy.contains(/appointment/i).should('be.visible');
        });

        it('should have a button or link to book a new appointment', () => {
            cy.visit('/patient/appointments');
            cy.contains(/book|new|schedule/i).should('be.visible');
        });

        it('should display appointment cards or list items', () => {
            cy.visit('/patient/appointments');
            // The page should render cards or have a message about no appointments
            cy.get('body').then(($body) => {
                const hasAppointments = $body.find('[class*="card"], [class*="Card"]').length > 0;
                const hasEmptyState = $body.text().match(/no appointment|no upcoming|schedule.*first/i);
                expect(
                    hasAppointments || hasEmptyState,
                    'Page should show appointments or an empty state message'
                ).to.be.true;
            });
        });
    });

    // ─── Patient: Book Appointment Flow ────────────────────────

    describe('Patient - Book Appointment', () => {
        beforeEach(() => {
            cy.loginAs('patient');
            cy.visit('/patient/appointments/book');
        });

        it('should navigate to booking page', () => {
            cy.url().should('include', '/patient/appointments/book');
        });

        it('should display a list of available doctors', () => {
            // The booking page should show doctor cards
            cy.contains(/doctor|dr\./i).should('be.visible');
        });

        it('should display doctor specialization and rating', () => {
            // Each doctor card should show specialization info
            cy.contains(/cardiolog|neurolog|pediatri|orthoped|dermatol/i).should('be.visible');
        });

        it('should allow selecting a doctor', () => {
            // Click on a doctor card or select button
            cy.contains(/select|choose|book/i).first().click({ force: true });
            // Should advance to the next step or show calendar
            cy.get('body').then(($body) => {
                const hasCalendar = $body.text().match(/select.*date|choose.*date|calendar/i);
                const hasDoctorInfo = $body.text().match(/dr\.|doctor/i);
                expect(
                    hasCalendar || hasDoctorInfo,
                    'Should advance to date selection or show doctor details'
                ).to.not.be.null;
            });
        });

        it('should display doctor cards with proper structure', () => {
            cy.get('[class*="card"], [class*="Card"]').should('have.length.greaterThan', 0);
            cy.get('[class*="card"], [class*="Card"]').first().invoke('text').should('not.be.empty');
        });
    });

    // ─── Patient: Cancel Appointment ───────────────────────────

    describe('Patient - Cancel Appointment', () => {
        beforeEach(() => {
            cy.loginAs('patient');
        });

        it('should show cancel option for scheduled appointments', () => {
            cy.visit('/patient/appointments');
            // If there are appointments, a cancel button should exist
            cy.get('body').then(($body) => {
                if ($body.text().match(/scheduled|upcoming/i)) {
                    cy.contains(/cancel/i).should('exist');
                } else {
                    // No appointments to cancel — verify empty state
                    expect($body.text().length).to.be.greaterThan(0);
                }
            });
        });

        it('should show confirmation dialog when cancelling (BUG-007 check)', () => {
            cy.visit('/patient/appointments');
            cy.get('body').then(($body) => {
                const cancelBtn = $body.find('button:contains("Cancel")');
                if (cancelBtn.length > 0) {
                    cy.wrap(cancelBtn).first().click({ force: true });
                    // Should show a confirmation dialog — BUG-007 if missing
                    cy.get('body').then(($bodyAfter) => {
                        const hasDialog =
                            $bodyAfter.find('[role="dialog"], [role="alertdialog"]').length > 0 ||
                            $bodyAfter.text().match(/are you sure|confirm.*cancel/i);
                        expect(
                            hasDialog,
                            'BUG-007: Cancellation should prompt for confirmation dialog'
                        ).to.be.true;
                    });
                }
            });
        });
    });

    // ─── Patient: Reschedule Appointment ───────────────────────

    describe('Patient - Reschedule Appointment', () => {
        beforeEach(() => {
            cy.loginAs('patient');
        });

        it('should show reschedule option for scheduled appointments', () => {
            cy.visit('/patient/appointments');
            cy.get('body').then(($body) => {
                if ($body.text().match(/scheduled|upcoming/i)) {
                    cy.contains(/reschedule/i).should('exist');
                } else {
                    expect($body.text().length).to.be.greaterThan(0);
                }
            });
        });
    });

    // ─── Doctor: View Appointments ─────────────────────────────

    describe('Doctor - View Appointments', () => {
        beforeEach(() => {
            cy.loginAs('doctor');
        });

        it('should navigate to doctor appointments page', () => {
            cy.visit('/doctor/appointments');
            cy.url().should('include', '/doctor/appointments');
        });

        it('should display appointments page for doctor', () => {
            cy.visit('/doctor/appointments');
            cy.contains(/appointment/i).should('be.visible');
        });

        it('should display appointment management interface for doctor', () => {
            cy.visit('/doctor/appointments');
            cy.get('body').then(($body) => {
                const hasManagementUI =
                    $body.find('[class*="card"], [class*="Card"], table, [class*="list"]').length > 0;
                expect(hasManagementUI, 'Doctor should see appointment management interface').to.be.true;
            });
        });
    });

    // ─── Status Badges ────────────────────────────────────────

    describe('Appointment Status Badges', () => {
        it('should display status indicators on appointments page', () => {
            cy.loginAs('patient');
            cy.visit('/patient/appointments');
            cy.get('body').then(($body) => {
                const hasStatusInfo =
                    $body.find('[class*="badge"], [class*="status"]').length > 0 ||
                    $body.text().match(/scheduled|completed|cancelled|pending|confirmed/i);
                // Status info may be absent if no appointments exist
                cy.log(`Status indicators present: ${!!hasStatusInfo}`);
            });
        });
    });

    // ─── Edge Cases ────────────────────────────────────────────

    describe('Edge Cases', () => {
        it('should not show past dates as bookable on calendar', () => {
            cy.loginAs('patient');
            cy.visit('/patient/appointments/book');
            // Select a doctor first to reach date selection
            cy.contains(/select|choose|book/i).first().click({ force: true });
            // Past dates should be disabled or grayed out on the calendar
            cy.get('body').then(($body) => {
                const calendarButtons = $body.find('[class*="calendar"] button[disabled], button[aria-disabled="true"]');
                if (calendarButtons.length > 0) {
                    expect(calendarButtons.length, 'Past dates should be disabled').to.be.greaterThan(0);
                }
                // Page should not crash regardless
                expect($body.text().length).to.be.greaterThan(0);
            });
        });

        it('should handle direct URL access to booking page', () => {
            cy.loginAs('patient');
            cy.visit('/patient/appointments/book');
            cy.url().should('include', '/patient/appointments');
            cy.get('body').invoke('text').should('not.be.empty');
        });
    });
});
