/**
 * Memory Leak Detection & Cleanup Utilities
 * Helps identify and fix common memory leaks in React components
 */

import { useEffect, useRef } from 'react';

/**
 * useUnmountRef - Track if component is mounted
 * Prevents setting state on unmounted components (common memory leak)
 * 
 * Example:
 * ```jsx
 * const isMounted = useUnmountRef();
 * 
 * useEffect(() => {
 *   fetchData().then(data => {
 *     if (isMounted.current) {
 *       setData(data); // Safe: won't set if component unmounted
 *     }
 *   });
 * }, []);
 * ```
 */
export function useUnmountRef() {
  const isMountedRef = useRef(true);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  return isMountedRef;
}

/**
 * useInterval - Cleanup interval hook
 * Automatically clears interval on unmount
 * 
 * Example:
 * ```jsx
 * useInterval(() => {
 *   setCount(c => c + 1);
 * }, 1000); // 1 second interval
 * ```
 */
export function useInterval(callback, delay) {
  const savedCallback = useRef();

  // Remember the latest callback
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  // Set up the interval
  useEffect(() => {
    function tick() {
      savedCallback.current?.();
    }

    if (delay !== null) {
      let id = setInterval(tick, delay);
      return () => clearInterval(id);
    }
  }, [delay]);
}

/**
 * useTimeout - Cleanup setTimeout hook
 * Automatically clears timeout on unmount
 */
export function useTimeout(callback, delay) {
  const savedCallback = useRef();

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    function tick() {
      savedCallback.current?.();
    }

    if (delay !== null) {
      let id = setTimeout(tick, delay);
      return () => clearTimeout(id);
    }
  }, [delay]);
}

/**
 * useEventListener - Safe event listener hook
 * Automatically removes listener on unmount
 * 
 * Example:
 * ```jsx
 * useEventListener('resize', handleResize);
 * useEventListener('scroll', handleScroll, window);
 * ```
 */
export function useEventListener(eventName, handler, element = window) {
  const savedHandler = useRef();

  useEffect(() => {
    savedHandler.current = handler;
  }, [handler]);

  useEffect(() => {
    const isSupported = element?.addEventListener;
    if (!isSupported) return;

    const eventListener = (event) => savedHandler.current?.(event);
    element.addEventListener(eventName, eventListener, { passive: true });

    return () => {
      element.removeEventListener(eventName, eventListener);
    };
  }, [eventName, element]);
}

/**
 * useDebugMemory - Log memory usage (dev only)
 * Helps identify memory leaks during development
 */
export function useDebugMemory(componentName) {
  useEffect(() => {
    if (import.meta.env.DEV && performance.memory) {
      const initial = {
        jsHeapSizeLimit: performance.memory.jsHeapSizeLimit,
        totalJSHeapSize: performance.memory.totalJSHeapSize,
        usedJSHeapSize: performance.memory.usedJSHeapSize,
      };

      console.log(
        `[${componentName}] Memory at mount:`,
        `Used: ${Math.round(initial.usedJSHeapSize / 1024 / 1024)}MB`
      );

      return () => {
        const final = {
          jsHeapSizeLimit: performance.memory.jsHeapSizeLimit,
          totalJSHeapSize: performance.memory.totalJSHeapSize,
          usedJSHeapSize: performance.memory.usedJSHeapSize,
        };

        const diff = final.usedJSHeapSize - initial.usedJSHeapSize;
        if (Math.abs(diff) > 1024 * 1024) {
          console.warn(
            `[${componentName}] Memory change: ${Math.round(diff / 1024 / 1024)}MB`
          );
        }
      };
    }
  }, [componentName]);
}

export default {
  useUnmountRef,
  useInterval,
  useTimeout,
  useEventListener,
  useDebugMemory,
};
