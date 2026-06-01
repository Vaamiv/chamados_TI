const bcrypt = require('bcryptjs');
const prisma = require('../lib/prisma');
const { buildUserResponse } = require('./authController');

// GET /api/users/me
// Rota protegida. O authMiddleware já validou o token e colocou o id em req.user.
// Aqui buscamos o usuário atualizado no banco e removemos a senha da resposta.
async function getMe(req, res) {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id }
  });

  if (!user) {
    return res.status(404).json({ message: 'Usuário não encontrado.' });
  }

  return res.json({ user: buildUserResponse(user) });
}

// PUT /api/users/me/password
// Permite que qualquer usuário autenticado troque a própria senha.
// Exigimos a senha atual para evitar troca indevida caso alguém encontre uma sessão aberta.
async function updateMyPassword(req, res) {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: 'Senha atual e nova senha são obrigatórias.' });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({ message: 'A nova senha deve ter pelo menos 6 caracteres.' });
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user.id }
  });

  if (!user) {
    return res.status(404).json({ message: 'Usuário não encontrado.' });
  }

  const passwordMatches = await bcrypt.compare(currentPassword, user.password);

  if (!passwordMatches) {
    return res.status(401).json({ message: 'Senha atual incorreta.' });
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashedPassword }
  });

  return res.json({ message: 'Senha alterada com sucesso.' });
}

module.exports = {
  getMe,
  updateMyPassword
};
