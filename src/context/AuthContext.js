import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ka_admin')) || null; } catch { return null; }
  });
  const [token, setToken] = useState(() => localStorage.getItem('ka_admin_token') || null);

  const login = (userData, authToken) => {
    setAdmin(userData);
    setToken(authToken);
    localStorage.setItem('ka_admin', JSON.stringify(userData));
    localStorage.setItem('ka_admin_token', authToken);
  };

  const logout = () => {
    setAdmin(null);
    setToken(null);
    localStorage.removeItem('ka_admin');
    localStorage.removeItem('ka_admin_token');
  };

  return (
    <AuthContext.Provider value={{ admin, token, login, logout, isLoggedIn: !!admin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
