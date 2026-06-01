const { PrismaClient } = require('@prisma/client');

// Este arquivo centraliza a instância do Prisma Client.
// Todos os controllers importam o mesmo cliente para conversar com o SQLite
// usando os modelos definidos em prisma/schema.prisma.
const prisma = new PrismaClient();

module.exports = prisma;
