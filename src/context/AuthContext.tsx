import React, { createContext, useContext, useState, useEffect } from 'react';
import type { UserProfile } from '../api/auth';
import { authApi } from '../api/auth';

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isDoctor: boolean;
  login: (token: string, user: UserProfile, remember?: boolean) => void;
  logout: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('shiv_user') || sessionStorage.getItem('shiv_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('shiv_token') || sessionStorage.getItem('shiv_token');
  });

  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const handleAuthExpired = () => {
      setToken(null);
      setUser(null);
    };
    window.addEventListener('shiv-auth-expired', handleAuthExpired);
    return () => window.removeEventListener('shiv-auth-expired', handleAuthExpired);
  }, []);

  useEffect(() => {
    if (token) {
      authApi.getMe()
        .then((profile) => {
          setUser(profile);
          const storage = localStorage.getItem('shiv_token') ? localStorage : sessionStorage;
          storage.setItem('shiv_user', JSON.stringify(profile));
        })
        .catch(() => {
          setToken(null);
          setUser(null);
          localStorage.removeItem('shiv_token');
          localStorage.removeItem('shiv_user');
          sessionStorage.removeItem('shiv_token');
          sessionStorage.removeItem('shiv_user');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = (newToken: string, newUser: UserProfile, remember = true) => {
    setToken(newToken);
    setUser(newUser);
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem('shiv_token', newToken);
    storage.setItem('shiv_user', JSON.stringify(newUser));
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore
    } finally {
      setToken(null);
      setUser(null);
      localStorage.removeItem('shiv_token');
      localStorage.removeItem('shiv_user');
      sessionStorage.removeItem('shiv_token');
      sessionStorage.removeItem('shiv_user');
      // Also clear any legacy keys
      sessionStorage.removeItem('shiv-hospital-admin-auth');
    }
  };

  const roles = user?.roles || [];
  const isAdmin = roles.includes('Admin') || roles.includes('Hospital Management');
  const isDoctor = roles.includes('Doctor');

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        isAdmin,
        isDoctor,
        login,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
