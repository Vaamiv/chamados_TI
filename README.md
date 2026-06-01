# Sistema de Chamados de TI

Aplicação acadêmica full-stack para cadastro, login e gerenciamento de chamados de suporte técnico. O projeto possui API RESTful em Node.js/Express, front-end em React com Vite, autenticação JWT, banco SQLite via Prisma ORM e testes automatizados no back-end e no front-end.

## Tecnologias utilizadas

**Back-end**

- Node.js e Express
- Prisma ORM
- SQLite
- JWT com `jsonwebtoken`
- `bcryptjs` para criptografia de senhas
- CORS
- Jest e Supertest

**Front-end**

- React com Vite
- React Router DOM
- Axios
- React Bootstrap e Bootstrap
- Cypress

## Estrutura de pastas

```text
.
├── api
│   ├── prisma
│   │   ├── migrations
│   │   └── schema.prisma
│   ├── src
│   │   ├── controllers
│   │   ├── lib
│   │   ├── middlewares
│   │   ├── routes
│   │   ├── app.js
│   │   └── server.js
│   └── tests
├── frontend
│   ├── cypress
│   └── src
│       ├── api
│       ├── components
│       ├── context
│       └── pages
└── README.md
```

## Como rodar a API

Entre na pasta da API:

```bash
cd api
npm install
```

Crie o arquivo `.env` a partir do exemplo:

```bash
cp .env.example .env
```

Conteúdo esperado para desenvolvimento local:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="troque-esta-chave-em-producao"
JWT_EXPIRES_IN="1h"
PORT=3001
```

Rode a migration do Prisma e gere o banco SQLite:

```bash
npx prisma migrate dev
```

Crie o administrador inicial:

```bash
npm run seed
```

Se estiver no Windows e aparecer erro informando que o Prisma Client foi gerado para Linux
(`debian-openssl`) em vez de `windows`, apague `node_modules` e gere novamente no próprio
Windows:

```bash
rd /s /q node_modules
del package-lock.json
npm install
npx prisma generate
npx prisma migrate dev
npm run seed
```

Inicie a API:

```bash
npm run dev
```

A API ficará disponível em `http://localhost:3001`.

## Como rodar o front-end

Entre na pasta do front-end:

```bash
cd frontend
npm install
```

Opcionalmente crie `.env` a partir do exemplo:

```bash
cp .env.example .env
```

Inicie o Vite:

```bash
npm run dev
```

O front-end ficará disponível em `http://localhost:5173`.

## Testes da API

Na pasta `api`, execute:

```bash
npm test
```

O script de teste usa `DATABASE_URL=file:./test.db` e recria o schema antes de rodar Jest/Supertest.

Cobertura dos testes da API:

- Cadastro de usuário
- Login com JWT
- Bloqueio de rota protegida sem token
- Criação, listagem, busca, atualização e exclusão de chamado
- Criação e listagem de comentários

## Testes do front-end

Com API e front-end rodando, execute na pasta `frontend`:

```bash
npm run test:e2e
```

Ou abra a interface do Cypress:

```bash
npx cypress open
```

Cobertura do Cypress:

- Acessar tela de login
- Fazer cadastro pela interface
- Fazer login
- Criar chamado
- Abrir detalhes e adicionar comentário
- Visualizar chamado na listagem
- Editar chamado
- Excluir chamado
- Trocar a própria senha

Em Linux sem interface gráfica, o Cypress pode exigir `Xvfb` instalado no sistema.

## Rotas principais da API

### Autenticação

- `POST /api/auth/signup`: cadastra usuário.
- `POST /api/auth/login`: autentica usuário e retorna token JWT.

### Usuários

- `GET /api/users/me`: retorna dados do usuário autenticado.
- `PUT /api/users/me/password`: troca a senha do próprio usuário autenticado.

### Chamados

- `POST /api/tickets`: cria chamado.
- `GET /api/tickets`: lista todos os chamados para usuários autenticados.
- `GET /api/tickets/:id`: retorna um chamado com comentários.
- `PUT /api/tickets/:id`: atualiza título, descrição, status e prioridade.
- `DELETE /api/tickets/:id`: exclui chamado.

### Comentários

- `POST /api/tickets/:id/comments`: adiciona comentário ao chamado.
- `GET /api/tickets/:id/comments`: lista comentários do chamado.

### Administração

- `GET /api/admin/users`: lista usuários. Exige perfil `ADMIN`.
- `PUT /api/admin/users/:id/role`: altera perfil de usuário. Exige perfil `ADMIN`.

## Autenticação

As rotas protegidas exigem o header:

```http
Authorization: Bearer TOKEN
```

O login retorna:

```json
{
  "message": "Login realizado com sucesso.",
  "token": "TOKEN_JWT",
  "user": {
    "id": 1,
    "name": "Usuário",
    "email": "usuario@example.com"
  }
}
```

No front-end, o token é salvo no `localStorage` e anexado automaticamente nas requisições pelo interceptor em `frontend/src/api/api.js`.

## Status e prioridades

Status permitidos:

- `ABERTO`
- `EM_ANDAMENTO`
- `FINALIZADO`

Depois que um chamado fica `FINALIZADO`, usuários e técnicos não podem alterar título, descrição, prioridade ou status. Apenas administradores podem alterar ou reabrir chamados finalizados.

Prioridades permitidas:

- `BAIXA`
- `MEDIA`
- `ALTA`

## Usuário de teste

O seed cria um administrador inicial:

```text
E-mail: admin@chamados-ti.com
Senha: admin123
Perfil: ADMIN
```

Para usuários comuns, cadastre pela tela de cadastro ou pelo endpoint `POST /api/auth/signup`.
Todo novo cadastro recebe automaticamente o perfil `USUARIO`; o formulário público não permite escolher `TECNICO` ou `ADMIN`.

Exemplo:

```json
{
  "name": "Usuário Teste",
  "email": "teste@example.com",
  "password": "123456"
}
```

## Como o projeto funciona

A API Express começa em `api/src/server.js`, que abre a porta configurada. O arquivo `api/src/app.js` registra CORS, leitura de JSON, rotas e tratamento final de erros.

Os arquivos em `api/src/routes` definem os caminhos HTTP. Cada rota chama uma função em `api/src/controllers`, onde ficam as regras de negócio. O Prisma é centralizado em `api/src/lib/prisma.js`, e os controllers usam essa instância para gravar e consultar `User`, `Ticket` e `Comment`.

O middleware `api/src/middlewares/authMiddleware.js` valida o token JWT. Quando o token é válido, ele adiciona `req.user`, permitindo que os controllers saibam qual usuário está fazendo a requisição.

No React, `frontend/src/context/AuthContext.jsx` guarda o estado de autenticação. Ele chama `/auth/login`, salva token e usuário no `localStorage`, e valida a sessão em `/users/me` quando a aplicação abre.

As páginas de chamados usam `frontend/src/api/api.js`, que é uma instância Axios configurada com a URL da API. Esse arquivo também adiciona automaticamente `Authorization: Bearer TOKEN` em chamadas protegidas.

A listagem de chamados possui busca por texto e filtro por status. A busca considera título, descrição, autor, prioridade e status; o filtro permite visualizar `ABERTO`, `EM_ANDAMENTO`, `FINALIZADO` ou todos.

Os chamados funcionam como uma fila geral de suporte: qualquer usuário logado consegue ver detalhes e comentar em chamados existentes. Para edição e exclusão, a regra considera o perfil:

- `USUARIO`: edita e exclui apenas chamados que ele mesmo abriu.
- `TECNICO`: edita qualquer chamado para atualizar atendimento, status e prioridade, mas não exclui chamados de outras pessoas.
- `ADMIN`: edita e exclui qualquer chamado.

O banco mantém quem abriu cada chamado em `Ticket.userId` e quem escreveu cada comentário em `Comment.userId`.

Perfis de acesso:

- `USUARIO`: perfil padrão de todo novo cadastro.
- `TECNICO`: perfil que pode ser atribuído pelo administrador para identificar usuários de suporte.
- `ADMIN`: perfil com acesso à tela de administração de usuários.

A tela `Administração` aparece somente para administradores e permite alterar o perfil de outras contas. A tela `Minha conta` permite que qualquer usuário autenticado troque a própria senha informando a senha atual.

## Compactação para ZIP

Antes de compactar, não inclua `node_modules`, bancos SQLite locais, `.env`, `dist`, vídeos ou screenshots do Cypress.

Na raiz do projeto, uma opção é:

```bash
zip -r sistema-chamados-ti.zip api frontend README.md .gitignore \
  -x "*/node_modules/*" "api/.env" "frontend/.env" "api/prisma/*.db" "api/prisma/*.db-journal" "frontend/dist/*" "frontend/cypress/videos/*" "frontend/cypress/screenshots/*"
```

Quem receber o `.zip` deve rodar `npm install` separadamente em `api` e `frontend`.
