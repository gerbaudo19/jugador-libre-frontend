'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../types/auth';
import { authApi, getStoredToken, removeStoredToken, setStoredToken } from '../lib/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ redirectTo: string }>;
  register: (payload: {
    role: 'player' | 'scout' | 'staff' | 'advertiser';
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
    organizationName?: string;
  }) => Promise<{ redirectTo: string }>;
  logout: () => void;
  updateUser: (updatedUser: User) => void;
  switchProfileMode: (role: 'player' | 'staff') => Promise<{ redirectTo: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const savedToken = getStoredToken();
    if (savedToken) {
      setToken(savedToken);
    }

    // DT-04: Si no hay token en memoria ni indicador de sesión previa, evitamos disparar /auth/me
    // lo cual previene errores 401 en consola en visitantes anónimos y Lighthouse
    const hasPreviousSession =
      typeof window !== 'undefined' &&
      (Boolean(savedToken) ||
        localStorage.getItem('jl_has_session') === '1' ||
        document.cookie.includes('jl_has_session=1'));

    if (!hasPreviousSession) {
      setIsLoading(false);
      return;
    }

    authApi
      .getMe()
      .then((res) => {
        if (res.data) {
          setUser(res.data);
        } else {
          setUser(null);
          if (typeof window !== 'undefined') {
            localStorage.removeItem('jl_has_session');
            document.cookie = 'jl_has_session=; path=/; max-age=0';
          }
        }
      })
      .catch(() => {
        removeStoredToken();
        setToken(null);
        setUser(null);
        if (typeof window !== 'undefined') {
          localStorage.removeItem('jl_has_session');
          document.cookie = 'jl_has_session=; path=/; max-age=0';
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const login = async (email: string, password: string) => {
    const res = await authApi.login({ email, password });
    if (res.data) {
      setStoredToken(res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      if (typeof window !== 'undefined') {
        localStorage.setItem('jl_has_session', '1');
        document.cookie = 'jl_has_session=1; path=/; max-age=604800; SameSite=Lax';
      }
      return { redirectTo: res.data.redirectTo };
    }
    throw new Error('Respuesta inválida del servidor');
  };

  const register = async (payload: {
    role: 'player' | 'scout' | 'staff' | 'advertiser';
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
    organizationName?: string;
  }) => {
    const res = await authApi.register(payload);
    if (res.data) {
      setStoredToken(res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      if (typeof window !== 'undefined') {
        localStorage.setItem('jl_has_session', '1');
        document.cookie = 'jl_has_session=1; path=/; max-age=604800; SameSite=Lax';
      }
      return { redirectTo: res.data.redirectTo };
    }
    throw new Error('Respuesta inválida del servidor');
  };

  const logout = () => {
    removeStoredToken();
    setToken(null);
    setUser(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('jl_has_session');
      document.cookie = 'jl_has_session=; path=/; max-age=0';
    }
    authApi.logout().catch(() => {
      // Ignorar fallo de red al limpiar cookie
    });
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  const switchProfileMode = async (role: 'player' | 'staff') => {
    const res = await authApi.switchProfileMode(role);
    if (res.data) {
      setStoredToken(res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      if (typeof window !== 'undefined') {
        localStorage.setItem('jl_has_session', '1');
        document.cookie = 'jl_has_session=1; path=/; max-age=604800; SameSite=Lax';
      }
      return { redirectTo: res.data.redirectTo };
    }
    throw new Error('Respuesta inválida del servidor');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        updateUser,
        switchProfileMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser utilizado dentro de un AuthProvider');
  }
  return context;
};
