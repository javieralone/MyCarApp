import axios, { InternalAxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const apiOrigin =
  process.env.EXPO_PUBLIC_API_URL ??
  'http://192.168.1.163:51852';
const apiBaseUrl = `${apiOrigin.replace(/\/+$/, '')}/api/v1`;
const apiTimeout = 15000;

export const api = axios.create({
  baseURL: apiBaseUrl,
  timeout: apiTimeout,
});

interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}

type RetryableRequest = InternalAxiosRequestConfig & { authRetried?: boolean };
const authExpirationListeners = new Set<() => void>();
let refreshInFlight: Promise<string> | null = null;

api.interceptors.request.use(async config => {
  const token = await AsyncStorage.getItem('shop_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(response => response, async (error: unknown) => {
  if (!axios.isAxiosError(error) || error.response?.status !== 401) {
    return Promise.reject(error);
  }

  const request = error.config as RetryableRequest | undefined;
  const path = request?.url?.split('?')[0].replace(/\/+$/, '');
  if (!request || path === '/login' || path === '/register' || path?.startsWith('/login/') === true) {
    return Promise.reject(error);
  }
  if (request.authRetried) {
    await clearAuthSession();
    return Promise.reject(error);
  }

  request.authRetried = true;
  try {
    if (!refreshInFlight) {
      refreshInFlight = refreshAccessToken().finally(() => {
        refreshInFlight = null;
      });
    }
    const accessToken = await refreshInFlight;
    request.headers.Authorization = `Bearer ${accessToken}`;
    return await api.request(request);
  } catch (refreshError) {
    if (!axios.isAxiosError(refreshError)
      || (refreshError.response?.status !== undefined
        && [400, 401, 403, 404].includes(refreshError.response.status))) {
      await clearAuthSession();
    }
    return Promise.reject(refreshError);
  }
});

const refreshAccessToken = async (): Promise<string> => {
  const refreshToken = await AsyncStorage.getItem('shop_refresh_token');
  if (!refreshToken) throw new Error('Your session has expired. Please sign in again.');

  const response = await axios.post<RefreshTokenResponse>(
    `${apiBaseUrl}/login/refresh`,
    { token: refreshToken },
    { timeout: apiTimeout, headers: { 'Content-Type': 'application/json' } },
  );
  if (!response.data.accessToken || !response.data.refreshToken) {
    throw new Error('The server returned an invalid token refresh response.');
  }
  await Promise.all([
    AsyncStorage.setItem('shop_access_token', response.data.accessToken),
    AsyncStorage.setItem('shop_refresh_token', response.data.refreshToken),
  ]);
  return response.data.accessToken;
};

const clearAuthSession = async (): Promise<void> => {
  await Promise.all([
    AsyncStorage.removeItem('shop_access_token'),
    AsyncStorage.removeItem('shop_refresh_token'),
    AsyncStorage.removeItem('shop_user'),
  ]);
  authExpirationListeners.forEach(listener => listener());
};

export const subscribeToAuthExpiration = (listener: () => void): (() => void) => {
  authExpirationListeners.add(listener);
  return () => authExpirationListeners.delete(listener);
};

export const errorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    if (typeof data === 'string' && data.length > 0) return data;
    if (data && typeof data === 'object' && 'detail' in data && typeof data.detail === 'string') {
      return data.detail;
    }
    return error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
};
