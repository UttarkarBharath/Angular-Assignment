describe('ETRMP end-to-end flows', () => {
  const uniqueSuffix = Date.now();
  const userName = `Cypress Tester ${uniqueSuffix}`;
  const userEmail = `cypress.tester.${uniqueSuffix}@example.com`;
  const projectName = `Cypress Project ${uniqueSuffix}`;
  const projectCode = `CYP-${uniqueSuffix}`;
  const taskName = `Cypress Task ${uniqueSuffix}`;

  const loginAsAdmin = () => {
    cy.visit('/auth/login');
    cy.contains('Welcome back').should('be.visible');
    cy.get('input[formcontrolname="email"]').type('admin@example.com');
    cy.get('input[formcontrolname="password"]').type('admin123');
    cy.contains('button', 'Login').click();
    cy.url().should('include', '/');
    cy.contains('Dashboard').should('be.visible');
  };

  it('logs in successfully', () => {
    loginAsAdmin();
  });

  it('creates a user', () => {
    loginAsAdmin();
    cy.contains('Users').click();
    cy.contains('button', 'Create User').click();
    cy.get('input[formcontrolname="name"]').type(userName);
    cy.get('input[formcontrolname="email"]').type(userEmail);
    cy.get('mat-select[formcontrolname="role"]').click();
    cy.contains('mat-option', 'Team Member').click();
    cy.get('input[formcontrolname="department"]').type('QA');
    cy.get('mat-select[formcontrolname="status"]').click();
    cy.contains('mat-option', 'Active').click();
    cy.contains('button', 'Save').click();
    cy.contains(userName).should('be.visible');
  });

  it('creates a project', () => {
    loginAsAdmin();
    cy.contains('Projects').click();
    cy.contains('button', 'Create Project').click();
    cy.get('input[formcontrolname="projectName"]').type(projectName);
    cy.get('input[formcontrolname="projectCode"]').type(projectCode);
    cy.get('textarea[formcontrolname="description"]').type('Created by Cypress');
    cy.get('input[formcontrolname="startDate"]').type('2026-01-01');
    cy.get('input[formcontrolname="endDate"]').type('2026-02-01');
    cy.get('input[formcontrolname="manager"]').type(userName);
    cy.get('mat-select[formcontrolname="status"]').click();
    cy.contains('mat-option', 'Planning').click();
    cy.get('mat-select[formcontrolname="priority"]').click();
    cy.contains('mat-option', 'High').click();
    cy.contains('button', 'Save').click();
    cy.contains(projectName).should('be.visible');
  });

  it('creates a task', () => {
    loginAsAdmin();
    cy.contains('Tasks').click();
    cy.contains('button', 'Create Task').click();
    cy.get('input[formcontrolname="taskName"]').type(taskName);
    cy.get('textarea[formcontrolname="description"]').type('Task created by Cypress');
    cy.get('input[formcontrolname="assignedUser"]').type(userName);
    cy.get('mat-select[formcontrolname="priority"]').click();
    cy.contains('mat-option', 'High').click();
    cy.get('mat-select[formcontrolname="status"]').click();
    cy.contains('mat-option', 'Backlog').click();
    cy.contains('button', 'Save').click();
    cy.contains(taskName).should('be.visible');
  });

  it('assigns and updates a task status', () => {
    loginAsAdmin();
    cy.contains('Tasks').click();
    cy.contains(taskName).click();
    cy.contains('button', 'edit').click();
    cy.get('input[formcontrolname="assignedUser"]').clear().type(userName);
    cy.get('mat-select[formcontrolname="status"]').click();
    cy.contains('mat-option', 'In Progress').click();
    cy.contains('button', 'Save').click();
    cy.contains('In Progress').should('be.visible');

    cy.contains(taskName).click();
    cy.contains('button', 'edit').click();
    cy.get('mat-select[formcontrolname="status"]').click();
    cy.contains('mat-option', 'Completed').click();
    cy.contains('button', 'Save').click();
    cy.contains('Completed').should('be.visible');
  });

  it('logs out', () => {
    loginAsAdmin();
    cy.contains('Logout').click();
    cy.url().should('include', '/auth/login');
  });
});
