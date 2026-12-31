import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import { StorageService } from './storageService';

interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}

type RetryableRequestConfig = InternalAxiosRequestConfig & { _authRetry?: boolean };

export interface ApiError {
  message: string;
  code?: string;
  details?: unknown;
}

const authExpirationListeners = new Set<() => void>();
let refreshInFlight: Promise<string> | null = null;

export const subscribeToAuthExpiration = (listener: () => void): (() => void) => {
  authExpirationListeners.add(listener);
  return () => authExpirationListeners.delete(listener);
};

export class ApiService {
  private api: AxiosInstance;
  private storageService: StorageService;
  private baseURL: string;

  constructor(baseURL: string, storageService: StorageService) {
    this.storageService = storageService;
    this.baseURL = baseURL.replace(/\/+$/, '');

    this.api = axios.create({
      baseURL: this.baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      async (config) => {
        const token = await this.storageService.getAuthToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle errors
    this.api.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error: unknown) => {
        if (!axios.isAxiosError(error) || error.response?.status !== 401) {
          return Promise.reject(error);
        }

        const request = error.config as RetryableRequestConfig | undefined;
        if (!request || this.isAuthEndpoint(request.url)) {
          return Promise.reject(error);
        }

        if (request._authRetry) {
          await this.clearAuthSession();
          return Promise.reject(error);
        }

        request._authRetry = true;
        try {
          const accessToken = await this.getRefreshedAccessToken();
          request.headers.Authorization = `Bearer ${accessToken}`;
          return this.api.request(request);
        } catch (refreshError) {
          if (this.shouldExpireSession(refreshError)) {
            await this.clearAuthSession();
          }
          return Promise.reject(refreshError);
        }
      }
    );
  }

  private isAuthEndpoint(url?: string): boolean {
    const path = url?.split('?')[0].replace(/\/+$/, '');
    return path === '/register' || path === '/login' || path?.startsWith('/login/') === true;
  }

  private getRefreshedAccessToken(): Promise<string> {
    if (!refreshInFlight) {
      refreshInFlight = this.requestTokenRefresh().finally(() => {
        refreshInFlight = null;
      });
    }
    return refreshInFlight;
  }

  private async requestTokenRefresh(): Promise<string> {
    const refreshToken = await this.storageService.getRefreshToken();
    if (!refreshToken) {
      throw new Error('Your session has expired. Please sign in again.');
    }

    const response = await axios.post<RefreshTokenResponse>(
      `${this.baseURL}/login/refresh`,
      { token: refreshToken },
      { timeout: 10000, headers: { 'Content-Type': 'application/json' } },
    );

    if (!response.data.accessToken || !response.data.refreshToken) {
      throw new Error('The server returned an invalid token refresh response.');
    }

    await this.storageService.saveAuthToken(response.data.accessToken);
    await this.storageService.saveRefreshToken(response.data.refreshToken);
    return response.data.accessToken;
  }

  private shouldExpireSession(error: unknown): boolean {
    if (!axios.isAxiosError(error)) {
      return true;
    }

    const status = error.response?.status;
    return status !== undefined && [400, 401, 403, 404].includes(status);
  }

  private async clearAuthSession(): Promise<void> {
    await Promise.all([
      this.storageService.removeUser(),
      this.storageService.removeAuthToken(),
      this.storageService.removeRefreshToken(),
    ]);
    authExpirationListeners.forEach(listener => listener());
  }

  private handleApiError(error: unknown): ApiError {
    if (
      typeof error === 'object' &&
      error !== null &&
      'message' in error &&
      typeof error.message === 'string'
    ) {
      return {
        message: error.message,
        code: 'code' in error && typeof error.code === 'string' ? error.code : 'UNKNOWN_ERROR',
        details: 'details' in error ? error.details : undefined,
      };
    }

    if (!axios.isAxiosError(error)) {
      return {
        message: error instanceof Error ? error.message : 'Unknown error occurred',
        code: 'UNKNOWN_ERROR',
      };
    }

    if (error.response) {
      // Server responded with error status
      return {
        message: error.response.data?.detail || error.response.data?.title || error.response.data?.message || 'Server error',
        code: error.response.status.toString(),
        details: error.response.data,
      };
    }

    if (error.request) {
      // Network error
      return {
        message: 'Network error - please check your connection',
        code: 'NETWORK_ERROR',
      };
    }

    return { message: error.message, code: 'UNKNOWN_ERROR' };
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response = await this.api.get<T>(url, config);
      return response.data;
    } catch (error) {
      throw this.handleApiError(error);
    }
  }

  async getOptional<T>(url: string, config?: AxiosRequestConfig): Promise<T | null> {
    try {
      const response = await this.api.get<T | null>(url, config);
      return response.status === 204 ? null : response.data;
    } catch (error) {
      throw this.handleApiError(error);
    }
  }

  async post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response = await this.api.post<T>(url, data, config);
      return response.data;
    } catch (error) {
      throw this.handleApiError(error);
    }
  }

  async put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response = await this.api.put<T>(url, data, config);
      return response.data;
    } catch (error) {
      throw this.handleApiError(error);
    }
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response = await this.api.delete<T>(url, config);
      return response.data;
    } catch (error) {
      throw this.handleApiError(error);
    }
  }

  async patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response = await this.api.patch<T>(url, data, config);
      return response.data;
    } catch (error) {
      throw this.handleApiError(error);
    }
  }
} 