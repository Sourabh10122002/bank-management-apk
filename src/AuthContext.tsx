import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User } from './types';
import { login as apiLogin, register as apiRegister, me as apiMe } from './api';

type AuthContextType = {
  token: string | null;
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem('auth_token');
        if (saved) {
          setToken(saved);
          const { user } = await apiMe(saved).catch(() => ({ user: null } as any));
          setUser(user ?? null);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const value = useMemo<AuthContextType>(() => ({
    token,
    user,
    loading,
    async login(email, password) {
      const { token, user } = await apiLogin(email, password);
      setToken(token);
      setUser(user);
      await AsyncStorage.setItem('auth_token', token);
    },
    async register(username, email, password) {
      const { token, user } = await apiRegister(username, email, password);
      setToken(token);
      setUser(user);
      await AsyncStorage.setItem('auth_token', token);
    },
    async logout() {
      setToken(null);
      setUser(null);
      await AsyncStorage.removeItem('auth_token');
    },
  }), [token, user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}