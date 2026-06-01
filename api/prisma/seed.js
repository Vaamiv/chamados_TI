require('dotenv').config();

const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Seed do perfil administrador inicial.
// Esse usuário permite acessar a tela administrativa e promover outros usuários
// para TECNICO ou ADMIN sem liberar escolha de perfil no formulário de cadastro.
async function main(options = {}) {
  const adminEmail = 'admin@chamados-ti.com';
  const adminPassword = 'admin123';
  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      role: 'ADMIN'
    },
    create: {
      name: 'Administrador',
      email: adminEmail,
      password: hashedPassword,
      role: 'ADMIN'
    }
  });

  if (options.log !== false) {
    console.log(`Administrador pronto: ${admin.email} / senha: ${adminPassword}`);
  }
}

if (require.main === module) {
  main()
    .catch((error) => {
      console.error(error);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}

module.exports = {
  main
};
