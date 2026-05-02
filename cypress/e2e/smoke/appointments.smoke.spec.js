describe('Smoke: Appointments list', () => {
  beforeEach(() => {
    cy.setupLocalStorage('patient')
    cy.visit('/appointments')
  })

  it('renders appointments list', () => {
    cy.get('body').should('contain.text', 'Appointments')
    cy.get('[class*="appointment"], [data-cy=appointment-list]').should('exist')
  })
})
