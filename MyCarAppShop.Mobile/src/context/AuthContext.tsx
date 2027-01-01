import React, { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { User } from '../types';
import * as authService from '../services/authService';
import { subscribeToAuthExpiration } from '../config/api';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuthExpiration(() => setUser(null));
    void authService.restoreUser()
      .then(setUser)
      .catch(error => console.error('Could not restore shop session:', error))
      .finally(() => setIsLoading(false));
    return unsubscribe;
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    isLoading,
    login: async (email, password) => setUser(await authService.login(email, password)),
    register: async (name, email, password) => setUser(await authService.register(name, email, password)),
    logout: async () => {
      await authService.logout();
      setUser(null);
    },
  }), [isLoading, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
