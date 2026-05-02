import 'cypress-axe';

describe('Accessibility checks', () => {
  const routes = ['/', '/login', '/register', '/signup'];

  routes.forEach((route) => {
    it(`should have no a11y violations on ${route}`, () => {
      cy.visit(route);
      cy.injectAxe();
      cy.checkA11y(null, null, (violations) => {
        if (violations.length) {
          const out = violations.map(v => `${v.id} - ${v.impact} - ${v.help}`).join('\n');
          throw new Error(`Accessibility violations:\n${out}`);
        }
      });
    });
  });
});