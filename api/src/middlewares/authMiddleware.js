const jwt = require('jsonwebtoken');

// Lê o header Authorization no formato "Bearer TOKEN".
// Quando o token é válido, os dados gravados no JWT ficam disponíveis em req.user.
// Controllers protegidos usam req.user.id para saber qual usuário está autenticado.
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: 'Token não informado.' });
  }

  const [type, token] = authHeader.split(' ');

  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Formato do token inválido.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'segredo-desenvolvimento');
    req.user = decoded;
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Token inválido ou expirado.' });
  }
}

module.exports = authMiddleware;
