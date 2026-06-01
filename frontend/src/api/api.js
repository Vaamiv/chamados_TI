import axios from 'axios';

// Cliente HTTP único do front-end.
// Todos os arquivos de página importam este objeto para chamar endpoints da API.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api'
});

// Antes de cada requisição, buscamos o token no localStorage e montamos o header
// exigido pelo back-end: Authorization: Bearer TOKEN.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
