const prisma = require('../lib/prisma');

function commentInclude() {
  // Inclui autor e dados básicos do chamado em respostas de comentário.
  // Isso facilita o front-end exibir "quem comentou" sem fazer outra requisição.
  return {
    user: {
      select: { id: true, name: true, email: true }
    },
    ticket: {
      select: { id: true, title: true }
    }
  };
}

// POST /api/tickets/:id/comments
// Adiciona comentário ao chamado informado na URL. Antes de criar o comentário,
// confirmamos que o chamado existe. O usuário autenticado vira o autor do comentário.
async function createComment(req, res) {
  const { message } = req.body;
  const ticketId = Number(req.params.id);

  if (!message) {
    return res.status(400).json({ message: 'Mensagem do comentário é obrigatória.' });
  }

  const ticket = await prisma.ticket.findUnique({
    where: {
      id: ticketId
    }
  });

  if (!ticket) {
    return res.status(404).json({ message: 'Não é possível comentar em um chamado inexistente.' });
  }

  const comment = await prisma.comment.create({
    data: {
      message: message.trim(),
      ticketId: ticket.id,
      userId: req.user.id
    },
    include: commentInclude()
  });

  return res.status(201).json({
    message: 'Comentário adicionado com sucesso.',
    comment
  });
}

// GET /api/tickets/:id/comments
// Lista comentários de um chamado. A tela de detalhes usa este endpoint para
// atualizar a seção de conversa depois que um novo comentário é enviado.
async function listComments(req, res) {
  const ticketId = Number(req.params.id);

  const ticket = await prisma.ticket.findUnique({
    where: {
      id: ticketId
    }
  });

  if (!ticket) {
    return res.status(404).json({ message: 'Chamado não encontrado.' });
  }

  const comments = await prisma.comment.findMany({
    where: { ticketId: ticket.id },
    orderBy: { createdAt: 'asc' },
    include: commentInclude()
  });

  return res.json({ comments });
}

module.exports = {
  createComment,
  listComments
};
