import React from 'react';

/**
 * Debounce hook - delays function execution until user stops action
 * Useful for search inputs, autocomplete, resize handlers
 */
export function useDebounce(value, delay = 500) {
  const [debouncedValue, setDebouncedValue] = React.useState(value);

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

/**
 * Debounce callback - memoized debounced function
 * Useful for API calls, event handlers
 */
export function useDebouncedCallback(callback, delay = 500) {
  const timeoutRef = React.useRef(null);

  const debouncedCallback = React.useCallback(
    (...args) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        callback(...args);
      }, delay);
    },
    [callback, delay]
  );

  // Cleanup on unmount
  React.useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return debouncedCallback;
}

/**
 * Throttle callback - limits function execution frequency
 * Useful for scroll, resize events
 */
export function useThrottledCallback(callback, delay = 500) {
  const lastRunRef = React.useRef(0);

  const throttledCallback = React.useCallback(
    (...args) => {
      const now = Date.now();
      if (now - lastRunRef.current >= delay) {
        lastRunRef.current = now;
        callback(...args);
      }
    },
    [callback, delay]
  );

  return throttledCallback;
}
