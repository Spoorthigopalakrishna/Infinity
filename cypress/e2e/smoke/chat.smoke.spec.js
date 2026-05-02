describe('Smoke: Chat page', () => {
  beforeEach(() => {
    cy.setupLocalStorage('patient')
    cy.visit('/chat')
  })

  it('renders chat input and messages area', () => {
    cy.get('[data-cy=message-input], textarea, input[type="text"]').should('exist')
    cy.get('[data-cy=message-list], [class*="message"]').should('exist')
  })
})
