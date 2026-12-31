import { AppLanguage, User, UserType } from '../types';
import { AuthService } from './authService';
import { ApiService } from './apiService';
import { StorageService } from './storageService';

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  userId: string;
  name: string;
  email: string;
  userType: UserType;
  preferredLanguage: AppLanguage;
  darkMode: boolean;
}

interface UserProfileResponse {
  id: string;
  name: string;
  email: string;
  userType: UserType;
  phoneNumber?: string | null;
  preferredLanguage: AppLanguage;
  darkMode: boolean;
}

export class RealAuthService implements AuthService {
  private apiService: ApiService;
  private storageService: StorageService;
  private userType: UserType;

  constructor(apiService: ApiService, storageService: StorageService, userType: UserType = 'Customer') {
    this.apiService = apiService;
    this.storageService = storageService;
    this.userType = userType;
  }

  async login(email: string, password: string): Promise<User> {
    try {
      const response = await this.apiService.post<AuthResponse>('/login', {
        user: email,
        password,
        userType: this.userType,
      });

      const loggedUser: User = {
        id: response.userId,
        email: response.email,
        name: response.name,
        userType: response.userType,
        preferredLanguage: response.preferredLanguage,
        darkMode: response.darkMode,
      };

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
      const response = await this.apiService.post<AuthResponse>('/register', {
        name,
        email,
        password,
        userType: this.userType,
      });

      const registeredUser: User = {
        id: response.userId,
        email: response.email,
        name: response.name,
        userType: response.userType,
        preferredLanguage: response.preferredLanguage,
        darkMode: response.darkMode,
      };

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

    if (!user || !token) {
      return null;
    }

    const profile = await this.apiService.get<UserProfileResponse>('/users/me');
    const currentUser: User = {
      id: profile.id,
      name: profile.name,
      email: profile.email,
      userType: profile.userType,
      phoneNumber: profile.phoneNumber ?? null,
      preferredLanguage: profile.preferredLanguage,
      darkMode: profile.darkMode,
    };
    await this.storageService.saveUser(currentUser);
    return currentUser;
  }
}
