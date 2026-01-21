import { User } from '../types';
import { StorageService } from './storageService';

export interface AuthService {
  login(email: string, password: string): Promise<User>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<User | null>;
  initializeAuth(): Promise<User | null>;
}

export class MockAuthService implements AuthService {
  private storageService: StorageService;

  constructor(storageService: StorageService) {
    this.storageService = storageService;
  }

  async login(email: string, password: string): Promise<User> {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const user: User = {
      id: '1',
      email,
      name: 'John Doe',
    };
    
    // Save user and token to storage
    await this.storageService.saveUser(user);
    await this.storageService.saveAuthToken('mock_token_' + Date.now());
    
    return user;
  }

  async logout(): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 50));
    
    // Clear user data from storage
    await this.storageService.removeUser();
    await this.storageService.removeAuthToken();
  }

  async getCurrentUser(): Promise<User | null> {
    return await this.storageService.getUser();
  }

  async initializeAuth(): Promise<User | null> {
    // Check if user exists in storage on app startup
    const user = await this.storageService.getUser();
    const token = await this.storageService.getAuthToken();
    
    if (user && token) {
      return user;
    }
    
    return null;
  }
} 