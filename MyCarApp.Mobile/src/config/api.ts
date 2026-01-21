import { ApiService } from '../services/apiService';
import { AsyncStorageService } from '../services/storageService';

// API Configuration
export const API_CONFIG = {
  BASE_URL: 'https://api.mycarapp.com', // Replace with your actual API URL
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
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
    REFRESH: '/auth/refresh',
  },
  USER: {
    PROFILE: '/user/profile',
    UPDATE: '/user/update',
    SETTINGS: '/user/settings',
  },
  DASHBOARD: {
    DATA: '/dashboard/data',
    STATS: '/dashboard/stats',
  },
} as const; 