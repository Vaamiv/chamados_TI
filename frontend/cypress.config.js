import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:5173',
    testIsolation: false,
    env: {
      apiUrl: 'http://localhost:3001/api'
    },
    setupNodeEvents() {
      // Projeto acadêmico simples: não precisamos registrar plugins do Cypress.
    }
  }
});
