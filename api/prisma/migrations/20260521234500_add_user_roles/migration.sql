-- Adiciona perfil de acesso aos usuários.
-- Todo cadastro novo recebe USUARIO por padrão; o seed cria um ADMIN inicial.
ALTER TABLE "User" ADD COLUMN "role" TEXT NOT NULL DEFAULT 'USUARIO';
