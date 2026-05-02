describe('Smoke: Login and Dashboard', () => {
  beforeEach(() => {
    cy.fixture('users.json').then((users) => {
      const u = users.patient;
      cy.setupLocalStorage('patient');
      cy.visit('/login');
    });
  });

  it('logs in and shows dashboard', () => {
    // Use seeded localStorage auth to skip UI when possible
    cy.visit('/');
    cy.assertPageHeading(/dashboard|welcome/i);
    cy.get('body').should('contain.text', 'Appointments');
  });
});
