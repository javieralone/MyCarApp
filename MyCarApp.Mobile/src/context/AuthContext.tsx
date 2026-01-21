import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { AuthService, MockAuthService } from '../services/authService';
import { RealAuthService } from '../services/realAuthService';
import { AsyncStorageService } from '../services/storageService';
import { createApiService } from '../config/api';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
  useRealAuth?: boolean; // Flag to switch between mock and real auth
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ 
  children, 
  useRealAuth = false 
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize auth service based on configuration
  const storageService = new AsyncStorageService();
  const authService: AuthService = useRealAuth 
    ? new RealAuthService(createApiService(), storageService)
    : new MockAuthService(storageService);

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
      const user = await authService.login(email, password);
      setUser(user);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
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

  return (
    <AuthContext.Provider value={{ 
      user, 
      isLoading, 
      error, 
      login, 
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