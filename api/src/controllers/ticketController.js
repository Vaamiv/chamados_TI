const prisma = require('../lib/prisma');

const VALID_STATUSES = ['ABERTO', 'EM_ANDAMENTO', 'FINALIZADO'];
const VALID_PRIORITIES = ['BAIXA', 'MEDIA', 'ALTA'];

function validateTicketFields({ title, description, status, priority }, requireRequiredFields = true) {
  // Centraliza validações usadas tanto na criação quanto na edição.
  // requireRequiredFields é true no POST e false no PUT, pois atualização pode ser parcial.
  if (requireRequiredFields && (!title || !description)) {
    return 'Título e descrição são obrigatórios.';
  }

  if (status && !VALID_STATUSES.includes(status)) {
    return 'Status inválido. Use ABERTO, EM_ANDAMENTO ou FINALIZADO.';
  }

  if (priority && !VALID_PRIORITIES.includes(priority)) {
    return 'Prioridade inválida. Use BAIXA, MEDIA ou ALTA.';
  }

  return null;
}

function buildTicketInclude() {
  // Define quais relacionamentos o Prisma deve trazer junto com o chamado.
  // A tela de detalhes precisa do autor e dos comentários com seus respectivos autores.
  return {
    user: {
      select: { id: true, name: true, email: true }
    },
    comments: {
      orderBy: { createdAt: 'asc' },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        }
      }
    }
  };
}

async function getCurrentUserRole(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true }
  });

  return user?.role || 'USUARIO';
}

function canEditTicket(ticket, userId, role) {
  // Regra de edição:
  // - Dono do chamado pode editar o que abriu.
  // - TECNICO pode atualizar chamados da fila de atendimento.
  // - ADMIN pode editar qualquer chamado.
  return ticket.userId === userId || role === 'TECNICO' || role === 'ADMIN';
}

function canDeleteTicket(ticket, userId, role) {
  // Regra de exclusão:
  // - Dono do chamado pode excluir.
  // - ADMIN pode excluir qualquer chamado.
  // - TECNICO não exclui chamados de outras pessoas, apenas atualiza atendimento.
  return ticket.userId === userId || role === 'ADMIN';
}

function isReopeningFinishedTicket(ticket, nextStatus, role) {
  // Regra de ciclo de vida: FINALIZADO é estado final.
  // Depois que o chamado chega nesse status, usuários e técnicos não podem
  // retornar para ABERTO ou EM_ANDAMENTO. ADMIN pode reabrir em caso excepcional.
  return ticket.status === 'FINALIZADO' && nextStatus && nextStatus !== 'FINALIZADO' && role !== 'ADMIN';
}

function isEditingFinishedTicket(ticket, role) {
  // Chamado finalizado fica congelado para USUARIO e TECNICO.
  // ADMIN mantém permissão para corrigir dados ou reabrir em caso excepcional.
  return ticket.status === 'FINALIZADO' && role !== 'ADMIN';
}

// POST /api/tickets
// Cria um chamado vinculado ao usuário autenticado. O relacionamento é feito
// pelo campo userId, que vem do token validado no authMiddleware.
async function createTicket(req, res) {
  const { title, description, status = 'ABERTO', priority = 'MEDIA' } = req.body;
  const validationError = validateTicketFields({ title, description, status, priority });

  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  const ticket = await prisma.ticket.create({
    data: {
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      userId: req.user.id
    },
    include: buildTicketInclude()
  });

  return res.status(201).json({
    message: 'Chamado criado com sucesso.',
    ticket
  });
}

// GET /api/tickets
// Lista todos os chamados do sistema para qualquer usuário autenticado.
// Como este projeto acadêmico não possui perfis separados de solicitante/técnico,
// todos que fizerem login conseguem acompanhar a fila geral de suporte.
async function listTickets(req, res) {
  const tickets = await prisma.ticket.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      user: {
        select: { id: true, name: true, email: true }
      },
      _count: {
        select: { comments: true }
      }
    }
  });

  return res.json({ tickets });
}

// GET /api/tickets/:id
// Busca um chamado pelo id e já inclui comentários e autores para alimentar
// a tela de detalhes do front-end.
async function getTicketById(req, res) {
  const ticket = await prisma.ticket.findUnique({
    where: {
      id: Number(req.params.id)
    },
    include: buildTicketInclude()
  });

  if (!ticket) {
    return res.status(404).json({ message: 'Chamado não encontrado.' });
  }

  return res.json({ ticket });
}

// PUT /api/tickets/:id
// Atualiza os campos principais do chamado. O dono, técnicos e admins podem editar.
// Campos não enviados preservam o valor atual, por isso a tela de edição pode
// mandar somente o que o usuário alterou.
async function updateTicket(req, res) {
  const { title, description, status, priority } = req.body;
  const validationError = validateTicketFields({ title, description, status, priority }, false);

  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  const existingTicket = await prisma.ticket.findUnique({
    where: {
      id: Number(req.params.id)
    }
  });

  if (!existingTicket) {
    return res.status(404).json({ message: 'Chamado não encontrado.' });
  }

  const currentUserRole = await getCurrentUserRole(req.user.id);

  if (!canEditTicket(existingTicket, req.user.id, currentUserRole)) {
    return res.status(403).json({ message: 'Você não tem permissão para editar este chamado.' });
  }

  if (isEditingFinishedTicket(existingTicket, currentUserRole)) {
    return res.status(403).json({ message: 'Chamados finalizados só podem ser alterados por administradores.' });
  }

  if (isReopeningFinishedTicket(existingTicket, status, currentUserRole)) {
    return res.status(400).json({ message: 'Apenas administradores podem reabrir chamados finalizados.' });
  }

  const ticket = await prisma.ticket.update({
    where: { id: existingTicket.id },
    data: {
      title: title ? title.trim() : existingTicket.title,
      description: description ? description.trim() : existingTicket.description,
      status: status || existingTicket.status,
      priority: priority || existingTicket.priority
    },
    include: buildTicketInclude()
  });

  return res.json({
    message: 'Chamado atualizado com sucesso.',
    ticket
  });
}

// DELETE /api/tickets/:id
// Exclui o chamado informado. O dono e admins podem excluir.
// O schema Prisma possui onDelete: Cascade nos comentários, então os comentários
// do chamado são removidos junto.
async function deleteTicket(req, res) {
  const existingTicket = await prisma.ticket.findUnique({
    where: {
      id: Number(req.params.id)
    }
  });

  if (!existingTicket) {
    return res.status(404).json({ message: 'Chamado não encontrado.' });
  }

  const currentUserRole = await getCurrentUserRole(req.user.id);

  if (!canDeleteTicket(existingTicket, req.user.id, currentUserRole)) {
    return res.status(403).json({ message: 'Você não tem permissão para excluir este chamado.' });
  }

  await prisma.ticket.delete({
    where: { id: existingTicket.id }
  });

  return res.json({ message: 'Chamado excluído com sucesso.' });
}

module.exports = {
  createTicket,
  listTickets,
  getTicketById,
  updateTicket,
  deleteTicket
};
