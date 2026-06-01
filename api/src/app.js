require('dotenv').config();

const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const adminRoutes = require('./routes/adminRoutes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// CORS permite que o front-end Vite, normalmente em http://localhost:5173,
// consiga consumir a API Express em outra porta durante o desenvolvimento.
app.use(cors());

// Faz o Express entender JSON no corpo das requisições.
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ message: 'API do Sistema de Chamados de TI está online.' });
});

// Cada grupo de rotas aponta para seu controller correspondente.
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/admin', adminRoutes);

// Rota de fallback para URLs que não existem.
app.use((req, res) => {
  res.status(404).json({ message: 'Rota não encontrada.' });
});

app.use(errorHandler);

module.exports = app;
