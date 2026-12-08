import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ocai_token');
    const refreshToken = localStorage.getItem('ocai_refresh_token');

    if (!token && !refreshToken) {
      setLoading(false);
      return;
    }

    api
      .get('/auth/me')
      .then((res) => setUser(res.data.data.user))
      .catch(() => {
        localStorage.removeItem('ocai_token');
        localStorage.removeItem('ocai_refresh_token');
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('ocai_token', res.data.data.accessToken);
    localStorage.setItem('ocai_refresh_token', res.data.data.refreshToken);
    setUser(res.data.data.user);
    return res.data.data.user;
  }

  async function register(formData) {
    const res = await api.post('/auth/register', formData);
    localStorage.setItem('ocai_token', res.data.data.accessToken);
    localStorage.setItem('ocai_refresh_token', res.data.data.refreshToken);
    setUser(res.data.data.user);
    return res.data.data.user;
  }

  function logout() {
    api.post('/auth/logout').catch(() => {});
    localStorage.removeItem('ocai_token');
    localStorage.removeItem('ocai_refresh_token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
