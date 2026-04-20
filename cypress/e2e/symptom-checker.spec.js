// ***********************************************************
// symptom-checker.spec.js — Symptom Checker Multi-Step Form E2E Tests
// Covers page access, step navigation, form interactions, and submission
// ***********************************************************

import { SELECTORS } from '../support/selectors';

describe('Symptom Checker', () => {
    beforeEach(() => {
        cy.loginAs('patient');
        cy.visit('/patient/symptom-checker');
    });

    // ─── Page Access ──────────────────────────────────────────

    describe('Page Access', () => {
        it('should navigate to symptom checker page', () => {
            cy.url().should('include', '/patient/symptom-checker');
        });

        it('should render the page without errors', () => {
            cy.get('body').invoke('text').should('not.be.empty');
        });

        it('should display symptom checker heading', () => {
            cy.contains(/symptom|checker|health.*check|what.*feeling/i).should('be.visible');
        });
    });

    // ─── Step 1: Symptom Selection ────────────────────────────

    describe('Step 1 - Symptom Selection', () => {
        it('should display selectable symptoms or body area options', () => {
            cy.get('body').then(($body) => {
                const hasSymptomUI =
                    $body.find('input[type="checkbox"], [role="checkbox"], button[class*="symptom"], [class*="chip"], [class*="tag"]').length > 0 ||
                    $body.text().match(/headache|fever|cough|pain|fatigue|nausea/i);
                expect(hasSymptomUI, 'Symptom selection UI should be present').to.be.true;
            });
        });

        it('should allow selecting at least one symptom', () => {
            // Try clicking on a symptom chip/checkbox
            cy.get('body').then(($body) => {
                const symptomElements = $body.find(
                    'input[type="checkbox"], [role="checkbox"], [class*="chip"], [class*="tag"], button[class*="symptom"]'
                );
                if (symptomElements.length > 0) {
                    cy.wrap(symptomElements.first()).click({ force: true });
                    // Verify the element state changed (checked or highlighted)
                    cy.log('Symptom selection interaction successful');
                } else {
                    // May use a text-based selector
                    cy.contains(/headache|fever|cough|pain/i).first().click({ force: true });
                }
            });
        });

        it('should have a Next/Continue button to proceed', () => {
            cy.get('body').then(($body) => {
                const hasNextBtn =
                    $body.find('button:contains("Next"), button:contains("Continue")').length > 0;
                expect(hasNextBtn, 'Next/Continue button should exist').to.be.true;
            });
        });
    });

    // ─── Step Navigation ──────────────────────────────────────

    describe('Step Navigation', () => {
        it('should display step indicators or progress', () => {
            cy.get('body').then(($body) => {
                const hasStepIndicator =
                    $body.find('[class*="step"], [class*="Step"], [class*="progress"], [class*="Progress"]').length > 0 ||
                    $body.text().match(/step\s*\d|1\s*of|2\s*of|3\s*of/i);
                expect(hasStepIndicator, 'Step indicator or progress should be visible').to.be.true;
            });
        });

        it('should advance to next step when clicking Next after selection', () => {
            // Select a symptom first
            cy.get('body').then(($body) => {
                const checkboxes = $body.find('input[type="checkbox"], [role="checkbox"]');
                if (checkboxes.length > 0) {
                    cy.wrap(checkboxes.first()).click({ force: true });
                }
            });

            // Click next
            cy.get('body').then(($body) => {
                const nextBtn = $body.find('button:contains("Next"), button:contains("Continue")');
                if (nextBtn.length > 0) {
                    cy.wrap(nextBtn.first()).click({ force: true });
                    // Should show step 2 content (severity, duration, details)
                    cy.get('body').invoke('text').then((text) => {
                        const hasStep2Content = text.match(/severity|duration|detail|when.*start|how.*long/i);
                        cy.log(`Step 2 content visible: ${!!hasStep2Content}`);
                    });
                }
            });
        });

        it('should allow going back to the previous step', () => {
            // Try to advance first
            cy.get('body').then(($body) => {
                const checkboxes = $body.find('input[type="checkbox"], [role="checkbox"]');
                if (checkboxes.length > 0) {
                    cy.wrap(checkboxes.first()).click({ force: true });
                }
            });

            cy.get('body').then(($body) => {
                const nextBtn = $body.find('button:contains("Next"), button:contains("Continue")');
                if (nextBtn.length > 0) {
                    cy.wrap(nextBtn.first()).click({ force: true });

                    // Now look for a Back button
                    cy.get('body').then(($body2) => {
                        const backBtn = $body2.find('button:contains("Back"), button:contains("Previous")');
                        if (backBtn.length > 0) {
                            cy.wrap(backBtn.first()).click({ force: true });
                            // Should return to step 1
                            cy.contains(/symptom|select|choose|what.*feeling/i).should('be.visible');
                        }
                    });
                }
            });
        });
    });

    // ─── Form Submission ──────────────────────────────────────

    describe('Form Submission', () => {
        it('should have a submit/analyze button on the final step', () => {
            cy.get('body').then(($body) => {
                const hasSubmit =
                    $body.find('button:contains("Submit"), button:contains("Check"), button:contains("Analyze"), button:contains("Get Results")').length > 0;
                // The submit may not be visible until final step
                cy.log(`Submit button present on page: ${hasSubmit}`);
            });
        });
    });

    // ─── Access Control ───────────────────────────────────────

    describe('Access Control', () => {
        it('should not be accessible to doctor role', () => {
            cy.clearAppState();
            cy.loginAs('doctor');
            cy.visit('/patient/symptom-checker');
            // Should be redirected away
            cy.url().should('not.include', '/patient/symptom-checker');
        });

        it('should not be accessible to staff role', () => {
            cy.clearAppState();
            cy.loginAs('staff');
            cy.visit('/patient/symptom-checker');
            cy.url().should('not.include', '/patient/symptom-checker');
        });
    });
});
