const prisma = require('../lib/prisma');

const VALID_ROLES = ['USUARIO', 'TECNICO', 'ADMIN'];

function userSelect() {
  return {
    id: true,
    name: true,
    email: true,
    role: true,
    createdAt: true,
    updatedAt: true,
    _count: {
      select: {
        tickets: true,
        comments: true
      }
    }
  };
}

// GET /api/admin/users
// Lista usuários para a tela administrativa. Somente ADMIN passa pelo adminMiddleware.
async function listUsers(req, res) {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'asc' },
    select: userSelect()
  });

  return res.json({ users });
}

// PUT /api/admin/users/:id/role
// Permite ao administrador mudar o perfil de outro usuário.
// O cadastro público nunca recebe role do front-end; esta é a única tela que altera perfis.
async function updateUserRole(req, res) {
  const userId = Number(req.params.id);
  const { role } = req.body;

  if (!VALID_ROLES.includes(role)) {
    return res.status(400).json({ message: 'Perfil inválido. Use USUARIO, TECNICO ou ADMIN.' });
  }

  if (userId === req.user.id) {
    return res.status(400).json({ message: 'Você não pode alterar o seu próprio perfil de acesso.' });
  }

  const existingUser = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!existingUser) {
    return res.status(404).json({ message: 'Usuário não encontrado.' });
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: { role },
    select: userSelect()
  });

  return res.json({
    message: 'Perfil do usuário atualizado com sucesso.',
    user
  });
}

module.exports = {
  listUsers,
  updateUserRole
};
