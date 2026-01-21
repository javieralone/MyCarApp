import { useState, useCallback } from 'react';

export const useErrorHandler = () => {
  const [error, setError] = useState<string | null>(null);

  const handleError = useCallback((err: unknown): void => {
    const message = err instanceof Error ? err.message : 'An error occurred';
    setError(message);
  }, []);

  const clearError = useCallback((): void => {
    setError(null);
  }, []);

  return {
    error,
    handleError,
    clearError,
  };
}; 