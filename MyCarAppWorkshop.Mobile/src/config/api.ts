import { ApiService } from '../services/apiService';
import { AsyncStorageService } from '../services/storageService';

const API_ORIGIN =
  process.env.EXPO_PUBLIC_API_URL ??
  'http://192.168.1.163:51852/';

// API Configuration
export const API_CONFIG = {
  BASE_URL: `${API_ORIGIN.replace(/\/+$/, '')}/api/v1`,
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
} as const;

// Create API service instance
export const createApiService = (): ApiService => {
  const storageService = new AsyncStorageService();
  return new ApiService(API_CONFIG.BASE_URL, storageService);
};

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/login',
    LOGOUT: '/login/revoke',
    ME: '/users/me',
    REFRESH: '/login/refresh',
  },
  USER: {
    PROFILE: '/users/me',
  },
} as const; 