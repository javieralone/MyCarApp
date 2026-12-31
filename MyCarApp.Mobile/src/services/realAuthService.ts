import { User } from '../types';
import { AuthService } from './authService';
import { ApiService } from './apiService';
import { StorageService } from './storageService';

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  userId: string;
  name: string;
  email: string;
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
      const response = await this.apiService.post<AuthResponse>('/login', { user: email, password });

      const loggedUser: User = { id: response.userId, email: response.email, name: response.name };

      await this.storageService.saveUser(loggedUser);
      await this.storageService.saveAuthToken(response.accessToken);
      await this.storageService.saveRefreshToken(response.refreshToken);

      return loggedUser;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  async register(name: string, email: string, password: string): Promise<User> {
    try {
      const response = await this.apiService.post<AuthResponse>('/register', { name, email, password });

      const registeredUser: User = { id: response.userId, email: response.email, name: response.name };

      await this.storageService.saveUser(registeredUser);
      await this.storageService.saveAuthToken(response.accessToken);
      await this.storageService.saveRefreshToken(response.refreshToken);

      return registeredUser;
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    }
  }

  async logout(): Promise<void> {
    try {
      const refreshToken = await this.storageService.getRefreshToken();
      if (refreshToken) {
        await this.apiService.post<void>('/login/revoke', { token: refreshToken });
      }
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      await this.storageService.removeUser();
      await this.storageService.removeAuthToken();
      await this.storageService.removeRefreshToken();
    }
  }

  async getCurrentUser(): Promise<User | null> {
    return await this.storageService.getUser();
  }

  async initializeAuth(): Promise<User | null> {
    const user = await this.storageService.getUser();
    const token = await this.storageService.getAuthToken();

    if (user && token) {
      return user;
    }

    return null;
  }
}
