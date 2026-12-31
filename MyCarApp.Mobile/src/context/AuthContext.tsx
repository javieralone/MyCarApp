import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { User, UserType } from '../types';
import { AuthService, MockAuthService } from '../services/authService';
import { RealAuthService } from '../services/realAuthService';
import { AsyncStorageService } from '../services/storageService';
import { createApiService } from '../config/api';
import { subscribeToAuthExpiration } from '../services/apiService';
import i18n from '../localization/i18n';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  updateUser: (user: User) => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
  useRealAuth?: boolean; // Flag to switch between mock and real auth
  userType?: UserType;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ 
  children, 
  useRealAuth = false,
  userType = 'Customer',
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void i18n.changeLanguage(user?.preferredLanguage ?? 'en');
  }, [user?.preferredLanguage]);

  useEffect(() => subscribeToAuthExpiration(() => {
    setUser(null);
    setError('Your session has expired. Please sign in again.');
  }), []);

  // Initialize auth service based on configuration
  const authService: AuthService = useMemo(() => {
    const storageService = new AsyncStorageService();
    return useRealAuth
      ? new RealAuthService(createApiService(), storageService, userType)
      : new MockAuthService(storageService);
  }, [useRealAuth, userType]);

  useEffect(() => {
    // Initialize authentication on app startup
    const initializeAuth = async (): Promise<void> => {
      try {
        const currentUser = await authService.initializeAuth();
        if (currentUser) {
          setUser(currentUser);
        }
      } catch (err) {
        console.error('Error initializing auth:', err);
        setError(err instanceof Error ? err.message : 'Failed to initialize authentication');
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, [authService]);

  const login = async (email: string, password: string): Promise<boolean> => {
    setError(null);

    try {
      const loggedUser = await authService.login(email, password);
      setUser(loggedUser);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
      return false;
    }
  };

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    setError(null);

    try {
      const newUser = await authService.register(name, email, password);
      setUser(newUser);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
      return false;
    }
  };

  const logout = async (): Promise<void> => {
    setError(null);
    
    try {
      await authService.logout();
      setUser(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Logout failed');
    }
  };

  const clearError = (): void => {
    setError(null);
  };

  const updateUser = async (updatedUser: User): Promise<void> => {
    await new AsyncStorageService().saveUser(updatedUser);
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      error,
      updateUser,
      login,
      register,
      logout,
      clearError
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}; 