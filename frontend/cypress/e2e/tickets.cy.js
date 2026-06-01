describe('Fluxo principal do Sistema de Chamados de TI', () => {
  const timestamp = Date.now();
  const user = {
    name: 'Usuário Cypress',
    email: `cypress-${timestamp}@example.com`,
    password: '123456'
  };
  const originalTitle = `Chamado Cypress ${timestamp}`;
  const editedTitle = `Chamado Cypress editado ${timestamp}`;

  it('acessa a tela de login', () => {
    cy.visit('/login');
    cy.contains('Entrar no sistema').should('be.visible');
  });

  it('faz cadastro pela interface', () => {
    cy.visit('/signup');
    cy.get('[data-testid="signup-name"]').type(user.name);
    cy.get('[data-testid="signup-email"]').type(user.email);
    cy.get('[data-testid="signup-password"]').type(user.password);
    cy.get('[data-testid="signup-submit"]').click();
    cy.contains('Cadastro realizado').should('be.visible');
  });

  it('faz login e abre o dashboard', () => {
    cy.get('[data-testid="login-email"]').type(user.email);
    cy.get('[data-testid="login-password"]').type(user.password);
    cy.get('[data-testid="login-submit"]').click();
    cy.url().should('include', '/tickets');
    cy.contains('Chamados de TI').should('be.visible');
  });

  it('cria um chamado', () => {
    cy.contains('Novo chamado').click();
    cy.get('[data-testid="ticket-title"]').type(originalTitle);
    cy.get('[data-testid="ticket-description"]').type('Computador sem acesso à rede.');
    cy.get('[data-testid="ticket-priority"]').select('ALTA');
    cy.get('[data-testid="ticket-submit"]').click();
    cy.contains(originalTitle).should('be.visible');
  });

  it('abre detalhes e adiciona comentário', () => {
    cy.contains(originalTitle).should('be.visible');
    cy.get('[data-testid="comment-message"]').type('Comentário criado pelo Cypress.');
    cy.contains('Adicionar comentário').click();
    cy.contains('Comentário criado pelo Cypress.').should('be.visible');
  });

  it('visualiza o chamado na listagem', () => {
    cy.contains('Chamados').click();
    cy.contains(originalTitle).should('be.visible');
  });

  it('filtra chamados por busca e status', () => {
    cy.get('[data-testid="ticket-search"]').clear().type(originalTitle);
    cy.contains(originalTitle).should('be.visible');
    cy.get('[data-testid="status-filter"]').select('ABERTO');
    cy.contains(originalTitle).should('be.visible');
    cy.get('[data-testid="status-filter"]').select('FINALIZADO');
    cy.contains('Nenhum chamado encontrado').should('be.visible');
    cy.get('[data-testid="status-filter"]').select('Todos');
    cy.get('[data-testid="ticket-search"]').clear();
    cy.contains(originalTitle).should('be.visible');
  });

  it('edita o chamado', () => {
    cy.contains(originalTitle)
      .parents('[data-testid="ticket-card"]')
      .within(() => {
        cy.contains('Editar').click();
      });

    cy.get('[data-testid="ticket-title"]').clear().type(editedTitle);
    cy.get('[data-testid="ticket-status"]').select('EM_ANDAMENTO');
    cy.get('[data-testid="ticket-submit"]').click();
    cy.contains(editedTitle).should('be.visible');
    cy.contains('EM_ANDAMENTO').should('be.visible');
  });

  it('exclui o chamado', () => {
    cy.contains('Chamados').click();
    cy.on('window:confirm', () => true);

    cy.contains(editedTitle)
      .parents('[data-testid="ticket-card"]')
      .within(() => {
        cy.contains('Excluir').click();
      });

    cy.contains(editedTitle).should('not.exist');
  });

  it('troca a própria senha', () => {
    cy.contains('Minha conta').click();
    cy.get('[data-testid="current-password"]').type(user.password);
    cy.get('[data-testid="new-password"]').type('nova123');
    cy.get('[data-testid="password-submit"]').click();
    cy.contains('Senha alterada com sucesso.').should('be.visible');
  });
});
