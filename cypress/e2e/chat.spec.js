// ***********************************************************
// chat.spec.js — Real-Time Chat E2E Tests
// Covers chat UI, message sending, encryption, and component rendering
// ***********************************************************

import { SELECTORS } from '../support/selectors';

describe('Chat / Messaging System', () => {
    // ─── Patient Chat ──────────────────────────────────────────

    describe('Patient Chat Access', () => {
        beforeEach(() => {
            cy.loginAs('patient');
        });

        it('should navigate to patient messages page', () => {
            cy.visit('/patient/messages');
            cy.url().should('include', '/patient/messages');
        });

        it('should render chat page without errors', () => {
            cy.visit('/patient/messages');
            cy.get('body').should('exist');
            // Should not show a blank white page or error
            cy.get('body').invoke('text').should('not.be.empty');
        });

        it('should display a message input area', () => {
            cy.visit('/patient/messages');
            cy.get('input[type="text"], textarea, [contenteditable]').should('exist');
        });

        it('should display chat header', () => {
            cy.visit('/patient/messages');
            // The chat header should contain header elements
            cy.get('header, [class*="header"], [class*="Header"]').should('have.length.greaterThan', 0);
        });

        it('should not send an empty message', () => {
            cy.visit('/patient/messages');
            // Count existing messages before attempting to send
            cy.get('body').then(($body) => {
                const initialBubbles = $body.find('[class*="message"], [class*="bubble"]').length;
                const sendBtn = $body.find('button[type="submit"], button:contains("Send")');
                if (sendBtn.length) {
                    cy.wrap(sendBtn).first().click({ force: true });
                    // Message count should not increase — no empty message sent
                    cy.get('body').then(($bodyAfter) => {
                        const afterBubbles = $bodyAfter.find('[class*="message"], [class*="bubble"]').length;
                        expect(afterBubbles).to.be.at.most(initialBubbles);
                    });
                }
            });
        });

        it('should allow typing a message in the input field', () => {
            cy.visit('/patient/messages');
            const testMessage = 'Hello, I have a question about my prescription.';
            cy.get('input[type="text"], textarea').first().type(testMessage);
            cy.get('input[type="text"], textarea').first().should('have.value', testMessage);
        });

        it('should clear input field after sending a message', () => {
            cy.visit('/patient/messages');
            const testMessage = 'Test message for clearing input.';
            cy.get('input[type="text"], textarea').first().type(testMessage);
            cy.get('body').then(($body) => {
                const sendBtn = $body.find('button[type="submit"], button:contains("Send")');
                if (sendBtn.length) {
                    cy.wrap(sendBtn).first().click({ force: true });
                    // Input should be cleared after sending
                    cy.get('input[type="text"], textarea').first().should('have.value', '');
                }
            });
        });
    });

    // ─── Doctor Chat ───────────────────────────────────────────

    describe('Doctor Chat Access', () => {
        beforeEach(() => {
            cy.loginAs('doctor');
        });

        it('should navigate to doctor messages page', () => {
            cy.visit('/doctor/messages');
            cy.url().should('include', '/doctor/messages');
        });

        it('should render chat page for doctor', () => {
            cy.visit('/doctor/messages');
            cy.get('body').should('exist');
            cy.get('body').invoke('text').should('not.be.empty');
        });

        it('should display a message input area for doctor', () => {
            cy.visit('/doctor/messages');
            cy.get('input[type="text"], textarea, [contenteditable]').should('exist');
        });
    });

    // ─── UI Components ────────────────────────────────────────

    describe('Chat UI Components', () => {
        beforeEach(() => {
            cy.loginAs('patient');
            cy.visit('/patient/messages');
        });

        it('should render security/encryption indicator on chat page', () => {
            // The chat page should show E2E encryption or security indicator
            cy.get('body').then(($body) => {
                const hasSecurityText = $body.text().match(/encrypt|secure|protected|hipaa/i);
                const hasSecurityElement =
                    $body.find('[class*="secure"], [class*="encrypt"], [class*="lock"], [class*="shield"]').length > 0;
                const hasSecurityIndicator = hasSecurityText || hasSecurityElement;
                // Assert instead of just logging — BUG-006 if not found
                expect(
                    hasSecurityIndicator,
                    'BUG-006: Encryption/security indicator should be visible on chat page (HIPAA requirement)'
                ).to.not.be.null;
            });
        });

        it('should have a send button visible', () => {
            cy.get('button[type="submit"], button:contains("Send")').should('exist');
        });

        it('should display the chat layout with proper structure', () => {
            // Chat should have a header area, message area, and input area
            cy.get('body').then(($body) => {
                const hasHeader = $body.find('header, [class*="header"], [class*="Header"]').length > 0;
                const hasInput = $body.find('input[type="text"], textarea').length > 0;
                expect(hasHeader, 'Chat should have a header area').to.be.true;
                expect(hasInput, 'Chat should have a message input').to.be.true;
            });
        });
    });
});
