const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/lib/prisma');

let token;
let secondUserToken;
let thirdUserToken;
let adminToken;
let secondUserId;
let ticketId;

beforeAll(async () => {
  // Limpa as tabelas para cada execução de teste começar com dados previsíveis.
  await prisma.comment.deleteMany();
  await prisma.ticket.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('API do Sistema de Chamados de TI', () => {
  test('cadastra um usuário', async () => {
    const response = await request(app)
      .post('/api/auth/signup')
      .send({
        name: 'Usuário Teste',
        email: 'teste@example.com',
        password: '123456'
      });

    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe('teste@example.com');
    expect(response.body.user.role).toBe('USUARIO');
    expect(response.body.user.password).toBeUndefined();
  });

  test('faz login e retorna token JWT', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'teste@example.com',
        password: '123456'
      });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeTruthy();
    expect(response.body.user.email).toBe('teste@example.com');

    token = response.body.token;
  });

  test('bloqueia rota protegida sem token', async () => {
    const response = await request(app).get('/api/users/me');

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Token não informado.');
  });

  test('cria um chamado', async () => {
    const response = await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Computador não liga',
        description: 'O computador do laboratório 2 não liga.',
        priority: 'ALTA'
      });

    expect(response.status).toBe(201);
    expect(response.body.ticket.title).toBe('Computador não liga');
    expect(response.body.ticket.status).toBe('ABERTO');

    ticketId = response.body.ticket.id;
  });

  test('lista chamados para usuário autenticado', async () => {
    const response = await request(app)
      .get('/api/tickets')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.tickets).toHaveLength(1);
    expect(response.body.tickets[0].id).toBe(ticketId);
  });

  test('permite que outro usuário autenticado veja chamados existentes', async () => {
    await request(app)
      .post('/api/auth/signup')
      .send({
        name: 'Técnico Teste',
        email: 'tecnico@example.com',
        password: '123456'
      });

    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'tecnico@example.com',
        password: '123456'
      });

    secondUserToken = loginResponse.body.token;
    secondUserId = loginResponse.body.user.id;

    const listResponse = await request(app)
      .get('/api/tickets')
      .set('Authorization', `Bearer ${secondUserToken}`);

    expect(listResponse.status).toBe(200);
    expect(listResponse.body.tickets.some((ticket) => ticket.id === ticketId)).toBe(true);
  });

  test('cria usuário comum adicional para validar bloqueios de permissão', async () => {
    await request(app)
      .post('/api/auth/signup')
      .send({
        name: 'Usuário Comum',
        email: 'comum@example.com',
        password: '123456'
      });

    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'comum@example.com',
        password: '123456'
      });

    expect(loginResponse.status).toBe(200);
    expect(loginResponse.body.user.role).toBe('USUARIO');
    thirdUserToken = loginResponse.body.token;
  });

  test('permite que usuário autenticado troque a própria senha', async () => {
    const response = await request(app)
      .put('/api/users/me/password')
      .set('Authorization', `Bearer ${secondUserToken}`)
      .send({
        currentPassword: '123456',
        newPassword: 'nova123'
      });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Senha alterada com sucesso.');

    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'tecnico@example.com',
        password: 'nova123'
      });

    expect(loginResponse.status).toBe(200);
    secondUserToken = loginResponse.body.token;
  });

  test('bloqueia troca de senha quando a senha atual está errada', async () => {
    const response = await request(app)
      .put('/api/users/me/password')
      .set('Authorization', `Bearer ${secondUserToken}`)
      .send({
        currentPassword: 'senha-errada',
        newPassword: 'outra123'
      });

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Senha atual incorreta.');
  });

  test('cria admin inicial pelo seed e permite alterar perfil de usuário', async () => {
    const seed = require('../prisma/seed');
    await seed.main({ log: false });

    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@chamados-ti.com',
        password: 'admin123'
      });

    expect(loginResponse.status).toBe(200);
    expect(loginResponse.body.user.role).toBe('ADMIN');
    adminToken = loginResponse.body.token;

    const usersResponse = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(usersResponse.status).toBe(200);
    expect(usersResponse.body.users.length).toBeGreaterThanOrEqual(3);

    const updateRoleResponse = await request(app)
      .put(`/api/admin/users/${secondUserId}/role`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'TECNICO' });

    expect(updateRoleResponse.status).toBe(200);
    expect(updateRoleResponse.body.user.role).toBe('TECNICO');
  });

  test('bloqueia rotas administrativas para usuário não admin', async () => {
    const response = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${thirdUserToken}`);

    expect(response.status).toBe(403);
    expect(response.body.message).toBe('Acesso permitido apenas para administradores.');
  });

  test('busca chamado por ID com comentários', async () => {
    const response = await request(app)
      .get(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.ticket.id).toBe(ticketId);
    expect(Array.isArray(response.body.ticket.comments)).toBe(true);
  });

  test('bloqueia edição de chamado para usuário comum que não é dono', async () => {
    const response = await request(app)
      .put(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${thirdUserToken}`)
      .send({
        title: 'Tentativa de edição indevida'
      });

    expect(response.status).toBe(403);
    expect(response.body.message).toBe('Você não tem permissão para editar este chamado.');
  });

  test('permite que técnico edite chamado criado por outro usuário', async () => {
    const response = await request(app)
      .put(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${secondUserToken}`)
      .send({
        title: 'Chamado atualizado pelo técnico',
        status: 'EM_ANDAMENTO'
      });

    expect(response.status).toBe(200);
    expect(response.body.ticket.title).toBe('Chamado atualizado pelo técnico');
    expect(response.body.ticket.status).toBe('EM_ANDAMENTO');
  });

  test('permite que admin edite chamado criado por outro usuário', async () => {
    const response = await request(app)
      .put(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Chamado revisado pelo admin',
        priority: 'ALTA'
      });

    expect(response.status).toBe(200);
    expect(response.body.ticket.title).toBe('Chamado revisado pelo admin');
    expect(response.body.ticket.priority).toBe('ALTA');
  });

  test('atualiza um chamado', async () => {
    const response = await request(app)
      .put(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Computador liga, mas sem vídeo',
        status: 'EM_ANDAMENTO',
        priority: 'MEDIA'
      });

    expect(response.status).toBe(200);
    expect(response.body.ticket.title).toBe('Computador liga, mas sem vídeo');
    expect(response.body.ticket.status).toBe('EM_ANDAMENTO');
  });

  test('impede que técnico reabra chamado finalizado', async () => {
    const finishResponse = await request(app)
      .put(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        status: 'FINALIZADO'
      });

    expect(finishResponse.status).toBe(200);
    expect(finishResponse.body.ticket.status).toBe('FINALIZADO');

    const reopenResponse = await request(app)
      .put(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${secondUserToken}`)
      .send({
        status: 'EM_ANDAMENTO'
      });

    expect(reopenResponse.status).toBe(403);
    expect(reopenResponse.body.message).toBe('Chamados finalizados só podem ser alterados por administradores.');
  });

  test('impede que técnico altere prioridade de chamado finalizado', async () => {
    const response = await request(app)
      .put(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${secondUserToken}`)
      .send({
        priority: 'BAIXA'
      });

    expect(response.status).toBe(403);
    expect(response.body.message).toBe('Chamados finalizados só podem ser alterados por administradores.');
  });

  test('permite que admin reabra chamado finalizado', async () => {
    const reopenResponse = await request(app)
      .put(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        status: 'EM_ANDAMENTO'
      });

    expect(reopenResponse.status).toBe(200);
    expect(reopenResponse.body.ticket.status).toBe('EM_ANDAMENTO');
  });

  test('cria comentário em um chamado', async () => {
    const response = await request(app)
      .post(`/api/tickets/${ticketId}/comments`)
      .set('Authorization', `Bearer ${secondUserToken}`)
      .send({
        message: 'Técnico acionado para verificar cabo HDMI.'
      });

    expect(response.status).toBe(201);
    expect(response.body.comment.message).toBe('Técnico acionado para verificar cabo HDMI.');
    expect(response.body.comment.ticket.id).toBe(ticketId);
  });

  test('lista comentários de um chamado', async () => {
    const response = await request(app)
      .get(`/api/tickets/${ticketId}/comments`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.comments).toHaveLength(1);
    expect(response.body.comments[0].message).toContain('Técnico acionado');
  });

  test('bloqueia exclusão de chamado por técnico que não é dono', async () => {
    const response = await request(app)
      .delete(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${secondUserToken}`);

    expect(response.status).toBe(403);
    expect(response.body.message).toBe('Você não tem permissão para excluir este chamado.');
  });

  test('permite que admin exclua chamado criado por outro usuário', async () => {
    const createResponse = await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Chamado para exclusão pelo admin',
        description: 'Chamado criado apenas para validar exclusão administrativa.',
        priority: 'BAIXA'
      });

    expect(createResponse.status).toBe(201);

    const deleteResponse = await request(app)
      .delete(`/api/tickets/${createResponse.body.ticket.id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(deleteResponse.status).toBe(200);
    expect(deleteResponse.body.message).toBe('Chamado excluído com sucesso.');
  });

  test('exclui um chamado', async () => {
    const response = await request(app)
      .delete(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Chamado excluído com sucesso.');
  });
});
