import 'cypress-axe';

describe('Accessibility checks', () => {
  const routes = ['/', '/auth/login', '/auth/register', '/auth/signup'];

  routes.forEach((route) => {
    it(`should have no a11y violations on ${route}`, () => {
      cy.visit(route);
      cy.injectAxe();
      cy.checkA11y(null, null, (violations) => {
        if (violations.length) {
          // Format violations for easier reading in CI logs
          const out = violations.map(v => `${v.id} - ${v.impact} - ${v.help}`).join('\n');
          // Fail test with summary
          throw new Error(`Accessibility violations:\n${out}`);
        }
      });
    });
  });
});