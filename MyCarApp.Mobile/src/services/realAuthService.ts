import { User } from '../types';
import { AuthService } from './authService';
import { ApiService } from './apiService';
import { StorageService } from './storageService';

interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  user: User;
  token: string;
}

export class RealAuthService implements AuthService {
  private apiService: ApiService;
  private storageService: StorageService;

  constructor(apiService: ApiService, storageService: StorageService) {
    this.apiService = apiService;
    this.storageService = storageService;
  }

  async login(email: string, password: string): Promise<User> {
    try {
      const response = await this.apiService.post<LoginResponse>('/auth/login', {
        email,
        password,
      });

      if (response.success && response.data) {
        const { user, token } = response.data;
        
        // Save user and token to storage
        await this.storageService.saveUser(user);
        await this.storageService.saveAuthToken(token);
        
        return user;
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  async logout(): Promise<void> {
    try {
      // Call logout endpoint if available
      await this.apiService.post('/auth/logout');
    } catch (error) {
      console.error('Logout API error:', error);
      // Continue with local logout even if API fails
    } finally {
      // Clear local storage
      await this.storageService.removeUser();
      await this.storageService.removeAuthToken();
    }
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      // Try to get user from API to validate token
      const response = await this.apiService.get<User>('/auth/me');
      
      if (response.success && response.data) {
        // Update stored user data
        await this.storageService.saveUser(response.data);
        return response.data;
      }
      
      return null;
    } catch (error) {
      console.error('Get current user error:', error);
      // Fallback to stored user
      return await this.storageService.getUser();
    }
  }

  async initializeAuth(): Promise<User | null> {
    const user = await this.storageService.getUser();
    const token = await this.storageService.getAuthToken();
    
    if (user && token) {
      // Validate token with server
      try {
        return await this.getCurrentUser();
      } catch (error) {
        console.error('Token validation failed:', error);
        // Clear invalid data
        await this.storageService.removeUser();
        await this.storageService.removeAuthToken();
        return null;
      }
    }
    
    return null;
  }
} 