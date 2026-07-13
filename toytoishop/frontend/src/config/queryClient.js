import { QueryClient } from '@tanstack/react-query';
import axios from 'axios';

/**
 * Global QueryClient configuration
 * Centralized caching, retry, and error handling
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Cache time (stale time) - how long data is considered fresh
      staleTime: 5 * 60 * 1000, // 5 minutes (configurable per query)
      
      // Garbage collection time (formerly cacheTime) - how long unused data stays in cache
      gcTime: 10 * 60 * 1000, // 10 minutes
      
      // Auto-retry failed queries
      retry: (failureCount, error) => {
        // Don't retry on 4xx errors
        if (axios.isAxiosError(error) && error.response?.status >= 400 && error.response?.status < 500) {
          return false;
        }
        return failureCount < 2;
      },
      
      // Retry delay increases exponentially
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
    mutations: {
      // Retry mutations on network errors only
      retry: (failureCount, error) => {
        if (axios.isAxiosError(error) && !error.response) {
          return failureCount < 1;
        }
        return false;
      },
    },
  },
});

export default queryClient;
