const app = require('./app');

const PORT = process.env.PORT || 3001;

// Arquivo separado do app para permitir testes com Supertest sem abrir porta.
// Nos testes importamos app.js; em desenvolvimento executamos server.js.
app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`);
});
