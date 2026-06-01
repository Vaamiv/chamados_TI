import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [loading, setLoading] = useState(true);

  // Quando a aplicação abre e existe token salvo, consultamos /users/me.
  // Isso confirma que o token ainda é válido e recupera os dados atuais do usuário.
  useEffect(() => {
    async function loadAuthenticatedUser() {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get('/users/me');
        setUser(response.data.user);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      } catch (error) {
        logout();
      } finally {
        setLoading(false);
      }
    }

    loadAuthenticatedUser();
  }, [token]);

  // Faz login em /auth/login, salva token e usuário no localStorage
  // e libera acesso às rotas protegidas.
  async function login(email, password) {
    const response = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.user));
    setToken(response.data.token);
    setUser(response.data.user);
    return response.data;
  }

  // Cadastra usuário em /auth/signup. O login fica separado para deixar claro
  // que cadastro e autenticação são endpoints diferentes na API.
  async function signup(name, email, password) {
    const response = await api.post('/auth/signup', { name, email, password });
    return response.data;
  }

  // Remove os dados locais de autenticação. Depois disso o ProtectedRoute
  // redireciona o usuário para /login.
  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      login,
      signup,
      logout,
      isAuthenticated: Boolean(token)
    }),
    [token, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
