const prisma = require('../lib/prisma');

// Middleware usado nas rotas administrativas.
// Ele consulta o banco para conferir o perfil atual do usuário, em vez de confiar
// somente no role gravado no JWT, que pode ficar antigo após uma alteração feita pelo admin.
async function adminMiddleware(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, role: true }
    });

    if (!user || user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Acesso permitido apenas para administradores.' });
    }

    req.currentUserRole = user.role;
    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = adminMiddleware;
