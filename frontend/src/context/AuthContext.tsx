import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';
import type { UserDto } from '../types/api';

interface AuthContextValue {
  user: UserDto | null;
  token: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  hasRole: (...roles: string[]) => boolean;
  hasPermission: (...permissions: string[]) => boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('pestitrack_token'));
  const [user, setUser] = useState<UserDto | null>(() => {
    const raw = localStorage.getItem('pestitrack_user');
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserDto;
    } catch {
      return null;
    }
  });

  const refreshUser = useCallback(async () => {
    if (!localStorage.getItem('pestitrack_token')) return;
    try {
      const freshUser = await api.getCurrentUser();
      localStorage.setItem('pestitrack_user', JSON.stringify(freshUser));
      setUser(freshUser);
    } catch {
      // Unauthorized errors are handled by the global event listener
    }
  }, []);

  useEffect(() => {
    const onUnauthorized = () => {
      setToken(null);
      setUser(null);
    };
    window.addEventListener('pestitrack:unauthorized', onUnauthorized);
    return () => window.removeEventListener('pestitrack:unauthorized', onUnauthorized);
  }, []);

  useEffect(() => {
    if (token) {
      void refreshUser();
    }
  }, [token, refreshUser]);

  const login = async (username: string, password: string) => {
    const res = await api.login(username, password);
    localStorage.setItem('pestitrack_token', res.token);
    localStorage.setItem('pestitrack_user', JSON.stringify(res.user));
    setToken(res.token);
    setUser(res.user);
  };

  const logout = () => {
    localStorage.removeItem('pestitrack_token');
    localStorage.removeItem('pestitrack_user');
    setToken(null);
    setUser(null);
  };

  const hasRole = (...roles: string[]) => {
    if (!user) return false;
    return roles.some((r) => user.roles.includes(r));
  };

  const hasPermission = (...permissions: string[]) => {
    if (!user || !user.permissions) return false;
    return permissions.some((p) => user.permissions!.includes(p));
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, hasRole, hasPermission, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
