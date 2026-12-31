import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { StorageService } from './storageService';

export interface ApiError {
  message: string;
  code?: string;
  details?: unknown;
}

export class ApiService {
  private api: AxiosInstance;
  private storageService: StorageService;

  constructor(baseURL: string, storageService: StorageService) {
    this.storageService = storageService;
    
    this.api = axios.create({
      baseURL,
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
      async (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid, clear storage
          await this.storageService.removeUser();
          await this.storageService.removeAuthToken();
        }
        return Promise.reject(error);
      }
    );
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