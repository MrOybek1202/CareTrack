import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('caretrackUser');
    const savedToken = localStorage.getItem('caretrackToken');

    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
    }

    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    const { token, user: loggedUser } = response.data;

    localStorage.setItem('caretrackToken', token);
    localStorage.setItem('caretrackUser', JSON.stringify(loggedUser));
    setUser(loggedUser);
    window.dispatchEvent(new Event('caretrack-auth-changed'));

    return loggedUser;
  };

  const logout = () => {
    localStorage.removeItem('caretrackToken');
    localStorage.removeItem('caretrackUser');
    setUser(null);
    window.dispatchEvent(new Event('caretrack-auth-changed'));
  };

  const hasRole = (...roles) => {
    return Boolean(user && roles.includes(user.role));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
};
