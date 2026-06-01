const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');

function buildUserResponse(user) {
  // Padroniza o objeto de usuário enviado para o front-end.
  // A senha nunca é retornada, mesmo estando disponível no registro do banco.
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

// Cria o token usado pelo front-end no header Authorization das rotas protegidas.
function generateToken(user) {
  // O payload contém apenas dados básicos. O id é o principal campo usado
  // depois pelo authMiddleware e pelos controllers protegidos.
  return jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'segredo-desenvolvimento',
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );
}

// POST /api/auth/signup
// Recebe nome, e-mail e senha, valida campos obrigatórios, criptografa a senha
// com bcryptjs e salva o novo usuário pelo Prisma.
async function signup(req, res) {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Nome, e-mail e senha são obrigatórios.' });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  if (existingUser) {
    return res.status(409).json({ message: 'E-mail já cadastrado.' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: 'USUARIO'
    }
  });

  return res.status(201).json({
    message: 'Usuário cadastrado com sucesso.',
    user: buildUserResponse(user)
  });
}

// POST /api/auth/login
// Localiza o usuário pelo e-mail, compara a senha enviada com o hash salvo
// e retorna o token JWT que será armazenado no localStorage pelo React.
async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'E-mail e senha são obrigatórios.' });
  }

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() }
  });

  if (!user) {
    return res.status(401).json({ message: 'E-mail ou senha inválidos.' });
  }

  const passwordMatches = await bcrypt.compare(password, user.password);

  if (!passwordMatches) {
    return res.status(401).json({ message: 'E-mail ou senha inválidos.' });
  }

  return res.json({
    message: 'Login realizado com sucesso.',
    token: generateToken(user),
    user: buildUserResponse(user)
  });
}

module.exports = {
  signup,
  login,
  buildUserResponse
};
