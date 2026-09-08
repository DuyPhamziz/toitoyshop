/**
 * Web Vitals Monitoring
 * Tracks Core Web Vitals: LCP, FID, CLS
 * Reports metrics to monitoring backend
 */

/**
 * initWebVitals - Initialize Core Web Vitals tracking
 * Must be called in early app initialization (main.jsx)
 * 
 * Usage:
 * ```jsx
 * import { initWebVitals } from './monitoring/webVitals';
 * 
 * initWebVitals({
 *   endpoint: 'https://api.example.com/metrics',
 *   projectId: 'toytoishop',
 *   debug: true,
 * });
 * ```
 */
export function initWebVitals(options = {}) {
  const { endpoint, projectId = 'app', debug = false } = options;

  const metrics = {};

  // Largest Contentful Paint (LCP)
  if ('PerformanceObserver' in window) {
    try {
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        const lcp = {
          metric: 'LCP',
          value: lastEntry.renderTime || lastEntry.loadTime,
          entries: lastEntry,
        };

        metrics.lcp = lcp;
        if (debug) console.log('[WebVitals] LCP:', lcp.value);
        reportMetric(lcp, endpoint, projectId, debug);
      });

      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
    } catch (e) {
      if (debug) console.error('[WebVitals] LCP error:', e);
    }
  }

  // First Input Delay (FID) / Interaction to Next Paint (INP)
  if ('PerformanceObserver' in window) {
    try {
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry) => {
          const fid = {
            metric: 'FID',
            value: entry.processingDuration,
            entry,
          };

          metrics.fid = fid;
          if (debug) console.log('[WebVitals] FID:', fid.value || 'N/A');
          reportMetric(fid, endpoint, projectId, debug);
        });
      });

      fidObserver.observe({ entryTypes: ['first-input'] });
    } catch (e) {
      if (debug) console.error('[WebVitals] FID error:', e);
    }
  }

  // Cumulative Layout Shift (CLS)
  if ('PerformanceObserver' in window) {
    try {
      let clsValue = 0;
      const clsObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
          }
        }

        const cls = {
          metric: 'CLS',
          value: clsValue,
        };

        metrics.cls = cls;
        if (debug) console.log('[WebVitals] CLS:', cls.value);
        reportMetric(cls, endpoint, projectId, debug);
      });

      clsObserver.observe({ entryTypes: ['layout-shift'] });
    } catch (e) {
      if (debug) console.error('[WebVitals] CLS error:', e);
    }
  }

  // First Contentful Paint (FCP)
  if ('PerformanceObserver' in window) {
    try {
      const fcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const fcp = {
          metric: 'FCP',
          value: entries[entries.length - 1].startTime,
        };

        metrics.fcp = fcp;
        if (debug) console.log('[WebVitals] FCP:', fcp.value);
        reportMetric(fcp, endpoint, projectId, debug);
      });

      fcpObserver.observe({ entryTypes: ['paint'] });
    } catch (e) {
      if (debug) console.error('[WebVitals] FCP error:', e);
    }
  }

  // Navigation Timing (page load)
  window.addEventListener('load', () => {
    if (performance.timing) {
      const navTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
      const navigation = {
        metric: 'Navigation',
        value: navTime > 0 ? navTime : undefined,
        details: {
          domContentLoaded: performance.timing.domContentLoadedEventEnd - performance.timing.navigationStart,
          firstPaint: performance.getEntriesByName('first-paint')[0]?.startTime,
        },
      };

      if (debug) console.log('[WebVitals] Navigation:', navigation.value || 'N/A');
      if (navigation.value) {
        reportMetric(navigation, endpoint, projectId, debug);
      }
    }
  });

  return metrics;
}

/**
 * Report metric to backend
 */
async function reportMetric(metric, endpoint, projectId, debug = false) {
  if (!endpoint) return;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        projectId,
        ...metric,
        timestamp: new Date().toISOString(),
        url: window.location.href,
        userAgent: navigator.userAgent,
      }),
    });

    if (!response.ok && debug) {
      console.warn(`[WebVitals] Metrics endpoint returned ${response.status}`);
    }
  } catch (error) {
    if (debug) {
      console.warn('[WebVitals] Failed to report metrics:', error.message);
    }
  }
}

/**
 * React component for monitoring render performance
 */
import { useEffect } from 'react';

export function PerformanceMonitor({ componentName }) {
  useEffect(() => {
    const startTime = performance.now();

    return () => {
      const endTime = performance.now();
      const time = endTime - startTime;

      if (time > 16) {
        // Slower than 60fps (16ms)
        console.warn(
          `[Performance] ${componentName} took ${time.toFixed(2)}ms to render`
        );
      }
    };
  }, [componentName]);

  return null;
}

export default { initWebVitals, PerformanceMonitor };
