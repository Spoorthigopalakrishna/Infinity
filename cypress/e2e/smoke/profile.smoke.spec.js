describe('Smoke: Profile page', () => {
  beforeEach(() => {
    cy.setupLocalStorage('patient')
    cy.visit('/profile')
  })

  it('shows profile heading and save button', () => {
    cy.get('h1, h2').should('exist')
    cy.get('[data-cy=save-profile], button:contains("Save"), button:contains("Update")').should('exist')
  })
})
