import { User } from '../types';
import { StorageService } from './storageService';

export interface AuthService {
  login(user: string, password: string): Promise<User>;
  register(name: string, user: string, password: string): Promise<User>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<User | null>;
  initializeAuth(): Promise<User | null>;
}

export class MockAuthService implements AuthService {
  private storageService: StorageService;

  constructor(storageService: StorageService) {
    this.storageService = storageService;
  }

  async login(user: string, password: string): Promise<User> {
    await new Promise(resolve => setTimeout(resolve, 100));

    const loggedUser: User = {
      id: '1',
      email: user,
      name: 'John Doe',
    };

    await this.storageService.saveUser(loggedUser);
    await this.storageService.saveAuthToken('mock_token_' + Date.now());

    return loggedUser;
  }

  async register(name: string, user: string, password: string): Promise<User> {
    await new Promise(resolve => setTimeout(resolve, 100));

    const newUser: User = {
      id: Date.now().toString(),
      email: user,
      name,
    };

    await this.storageService.saveUser(newUser);
    await this.storageService.saveAuthToken('mock_token_' + Date.now());

    return newUser;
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