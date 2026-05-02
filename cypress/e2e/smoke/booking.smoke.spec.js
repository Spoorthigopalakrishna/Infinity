describe('Smoke: Booking flow', () => {
  beforeEach(() => {
    cy.setupLocalStorage('patient')
    cy.visit('/appointments/new')
  })

  it('can open booking page and select a timeslot', () => {
    cy.get('[data-cy=doctor-select], select').first().should('exist')
    cy.get('[data-cy=doctor-select], select').first().click()
    cy.get('[data-cy=timeslot], [class*="slot"]').first().click({ force: true })
    cy.get('[data-cy=confirm-booking], button:contains("Confirm")').should('exist')
  })
})
