import { useMemo, useState } from 'react';
import { useSearchProducts } from './useApi';
import { useDebounce } from './useDebounce';

/**
 * useSearch - Custom hook combining search with debounce
 * Prevents excessive API calls while user is typing
 * 
 * @param {Object} options - Configuration options
 * @param {number} options.debounceDelay - Debounce delay in ms (default: 300)
 * @param {number} options.minChars - Minimum characters before search (default: 2)
 * @returns {Object} - { query, debouncedQuery, isSearching, results, error }
 */
export function useSearch(options = {}) {
  const { debounceDelay = 300, minChars = 2 } = options;
  
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, debounceDelay);

  // Only fetch when debounced query meets minimum length
  const { data, isLoading, error } = useSearchProducts(
    debouncedQuery.length >= minChars ? debouncedQuery : '',
    {
      enabled: debouncedQuery.length >= minChars,
    }
  );

  const results = useMemo(() => data?.content || [], [data]);

  return {
    query,
    setQuery,
    debouncedQuery,
    isSearching: isLoading,
    results,
    error,
    hasResults: results.length > 0,
    isEmpty: debouncedQuery.length > 0 && results.length === 0,
  };
}

export default useSearch;
