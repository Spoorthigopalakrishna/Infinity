// ***********************************************************
// Cypress E2E Support File
// Loaded before every spec file automatically.
// ***********************************************************

import './commands';
import './selectors';

// Suppress uncaught exceptions from the app so tests don't fail
// due to non-critical React/third-party errors
Cypress.on('uncaught:exception', (err) => {
    // Ignore React-related errors, chunk loading failures, and navigation errors
    if (
        err.message.includes('ResizeObserver') ||
        err.message.includes('Loading chunk') ||
        err.message.includes('dynamically imported module') ||
        err.message.includes('Cannot read properties of null') ||
        err.message.includes('NetworkError') ||
        err.message.includes('Load failed')
    ) {
        return false;
    }
    // Let other errors fail the test
    return true;
});

beforeEach(() => {
    // Clear application state before each test for isolation
    cy.clearAppState();
});

// Increase default assertion timeout for slower CI environments
Cypress.config('defaultCommandTimeout', 10000);
