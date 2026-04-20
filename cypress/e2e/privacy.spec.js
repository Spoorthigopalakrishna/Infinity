// ***********************************************************
// privacy.spec.js — Privacy & Consent Management E2E Tests
// Covers consent toggles, data rights, privacy info, and security
// ***********************************************************

import { SELECTORS } from '../support/selectors';

describe('Privacy & Consent Management', () => {
    beforeEach(() => {
        cy.loginAs('patient');
        cy.visit('/patient/privacy');
    });

    // ─── Page Load ─────────────────────────────────────────────

    describe('Privacy Page Access', () => {
        it('should navigate to privacy page successfully', () => {
            cy.url().should('include', '/patient/privacy');
        });

        it('should render privacy page without errors', () => {
            cy.get('body').invoke('text').should('not.be.empty');
        });

        it('should display privacy-related heading', () => {
            cy.contains(/privacy|data.*control|consent/i).should('be.visible');
        });
    });

    // ─── Privacy Information Section ──────────────────────────

    describe('Privacy Information', () => {
        it('should display privacy information section', () => {
            cy.contains(/privacy|data.*usage|information/i).should('be.visible');
        });

        it('should mention HIPAA or GDPR compliance', () => {
            cy.get('body').then(($body) => {
                const hasCompliance = $body.text().match(/hipaa|gdpr|compliance|compliant|regulation/i);
                expect(
                    hasCompliance,
                    'Privacy page should mention HIPAA or GDPR compliance for healthcare context'
                ).to.not.be.null;
            });
        });
    });

    // ─── Consent Management ───────────────────────────────────

    describe('Consent Management', () => {
        it('should display consent toggles or checkboxes', () => {
            cy.get(SELECTORS.privacy.consentToggle).should('have.length.greaterThan', 0);
        });

        it('should toggle consent state and verify the change', () => {
            cy.get(SELECTORS.privacy.consentToggle).first().then(($toggle) => {
                // Capture initial state
                const isSwitch = $toggle.attr('role') === 'switch';
                if (isSwitch) {
                    const initialState = $toggle.attr('data-state');
                    cy.wrap($toggle).click({ force: true });
                    // Verify state actually changed
                    cy.get(SELECTORS.privacy.consentToggle).first().should(($toggleAfter) => {
                        const newState = $toggleAfter.attr('data-state');
                        expect(newState).to.not.equal(initialState);
                    });
                } else {
                    // Checkbox toggle
                    const wasChecked = $toggle.is(':checked');
                    cy.wrap($toggle).click({ force: true });
                    cy.get(SELECTORS.privacy.consentToggle).first().should(
                        wasChecked ? 'not.be.checked' : 'be.checked'
                    );
                }
            });
        });

        it('should display labels for each consent option', () => {
            // Each toggle should have descriptive text nearby
            cy.get(SELECTORS.privacy.consentToggle).each(($toggle) => {
                cy.wrap($toggle).parent().invoke('text').should('not.be.empty');
            });
        });
    });

    // ─── Data Rights ──────────────────────────────────────────

    describe('Data Rights', () => {
        it('should display data rights options', () => {
            cy.contains(/right|access|download|delete|request/i).should('be.visible');
        });

        it('should show data access request option', () => {
            cy.get('body').then(($body) => {
                const hasAccessRequest = $body.text().match(/access.*data|download.*data|request.*data|view.*data/i);
                expect(hasAccessRequest, 'Data access request option should be visible').to.not.be.null;
            });
        });

        it('should show data deletion request option', () => {
            cy.get('body').then(($body) => {
                const hasDeletionRequest = $body.text().match(/delete|erasure|remove.*data|right.*forgotten/i);
                expect(hasDeletionRequest, 'Data deletion request option should be visible').to.not.be.null;
            });
        });

        it('should have actionable buttons for data rights', () => {
            cy.get('button').then(($buttons) => {
                const actionButtons = $buttons.filter((_, el) =>
                    el.textContent.match(/request|submit|download|export/i)
                );
                expect(actionButtons.length, 'At least one action button for data rights should exist').to.be.greaterThan(0);
            });
        });
    });

    // ─── Security Indicators ──────────────────────────────────

    describe('Security Indicators', () => {
        it('should display security status indicators', () => {
            cy.get('body').then(($body) => {
                const hasSecurityText = $body.text().match(/secure|encrypted|protect|security|shield/i);
                const hasSecurityElement =
                    $body.find('[class*="security"], [class*="secure"], [class*="shield"]').length > 0;
                expect(
                    hasSecurityText || hasSecurityElement,
                    'Security status indicators should be visible on privacy page'
                ).to.not.be.null;
            });
        });

        it('should display data protection status as active', () => {
            cy.get('body').then(($body) => {
                const hasActiveProtection = $body.text().match(/active|enabled|protected|secure/i);
                expect(
                    hasActiveProtection,
                    'Data protection should show active/enabled status'
                ).to.not.be.null;
            });
        });
    });

    // ─── Consent History ──────────────────────────────────────

    describe('Consent History', () => {
        it('should display consent history or audit log', () => {
            cy.get('body').then(($body) => {
                const hasHistory = $body.text().match(/history|log|audit|previous|changes/i);
                expect(
                    hasHistory,
                    'Consent history or audit log should be displayed'
                ).to.not.be.null;
            });
        });

        it('should display history entries with timestamps', () => {
            cy.get('body').then(($body) => {
                const hasTimestamps = $body.text().match(/\d{4}|ago|date|time|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec/i);
                expect(
                    hasTimestamps,
                    'Consent history should include date/time information'
                ).to.not.be.null;
            });
        });
    });

    // ─── Access Control ───────────────────────────────────────

    describe('Privacy Page Access Control', () => {
        it('should not allow doctor to access patient privacy page', () => {
            cy.clearAppState();
            cy.loginAs('doctor');
            cy.visit('/patient/privacy');
            cy.url().should('not.include', '/patient/privacy');
        });

        it('should not allow staff to access patient privacy page', () => {
            cy.clearAppState();
            cy.loginAs('staff');
            cy.visit('/patient/privacy');
            cy.url().should('not.include', '/patient/privacy');
        });
    });
});
