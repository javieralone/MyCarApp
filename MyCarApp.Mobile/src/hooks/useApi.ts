import { useState, useCallback } from 'react';
import { ApiService, ApiResponse, ApiError } from '../services/apiService';

export interface UseApiReturn<T> {
  data: T | null;
  loading: boolean;
  error: ApiError | null;
  execute: (...args: any[]) => Promise<T | null>;
  reset: () => void;
}

export const useApi = <T>(
  apiService: ApiService,
  apiCall: (api: ApiService, ...args: any[]) => Promise<ApiResponse<T>>
): UseApiReturn<T> => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<ApiError | null>(null);

  const execute = useCallback(
    async (...args: any[]): Promise<T | null> => {
      setLoading(true);
      setError(null);

      try {
        const response = await apiCall(apiService, ...args);
        
        if (response.success) {
          setData(response.data);
          return response.data;
        } else {
          const apiError: ApiError = {
            message: response.message || 'API call failed',
            code: 'API_ERROR',
          };
          setError(apiError);
          return null;
        }
      } catch (err) {
        const apiError = err as ApiError;
        setError(apiError);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [apiService, apiCall]
  );

  const reset = useCallback((): void => {
    setData(null);
    setLoading(false);
    setError(null);
  }, []);

  return {
    data,
    loading,
    error,
    execute,
    reset,
  };
}; 