describe('recipes-ui-e2e', () => {
  beforeEach(() => cy.visit('/'));

  it('should display recipes app', () => {
    cy.get('recipes-root').should('be.visible');
  });
});
