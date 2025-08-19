import { useState, useCallback } from 'react';

interface UseAsyncStateOptions {
  initialLoading?: boolean;
}

interface UseAsyncStateReturn<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  setData: (data: T | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  execute: <R>(asyncFunction: () => Promise<R>) => Promise<R | null>;
  executeWithData: <R>(asyncFunction: () => Promise<R>) => Promise<R | null>;
  reset: () => void;
}

export function useAsyncState<T = unknown>(
  options: UseAsyncStateOptions = {}
): UseAsyncStateReturn<T> {
  const { initialLoading = false } = options;
  
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(initialLoading);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async <R>(asyncFunction: () => Promise<R>): Promise<R | null> => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await asyncFunction();
      
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      console.error('Async operation failed:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const executeWithData = useCallback(async <R>(asyncFunction: () => Promise<R>): Promise<R | null> => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await asyncFunction();
      setData(result as unknown as T);
      
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMessage);
      setData(null);
      console.error('Async operation failed:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setLoading(false);
    setError(null);
  }, []);

  return {
    data,
    loading,
    error,
    setData,
    setLoading,
    setError,
    execute,
    executeWithData,
    reset
  };
}
