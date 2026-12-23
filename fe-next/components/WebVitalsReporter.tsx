'use client';

import { useEffect } from 'react';
import { useReportWebVitals } from 'next/web-vitals';
import { onCLS, onINP } from 'web-vitals/attribution';
import { summarizeInpAttribution } from '@/lib/webVitals/inpAttribution';
import { trackEvent } from './GoogleAnalytics';
import { getPerfVariant } from '@/utils/perfVariant';
import { hideUrlSecrets } from '@/lib/analytics/hideUrlSecrets';

// Backgrounded-tab tracker. A tab opened in the background does not paint until
// it is first shown, so Chrome stamps LCP with the time since NAVIGATION — we
// recorded real rows of 3,403,116ms (56 min) and 471,600ms where TTFB was ~250ms
// and loadEventEnd ~2.4s. Those rows are not load-speed signal; a handful of
// them single-handedly pushed the homepage field p75 to a fake 68s (growth-radar
// opportunity #2274). Any hidden period before the LCP entry invalidates the
// value, so LCP is simply not reported for such page views (CLS/INP/FCP/TTFB are
// unaffected — layout shifts and input don't happen while hidden).
const pageHiddenTracker = { wasHidden: false };
if (typeof document !== 'undefined') {
  pageHiddenTracker.wasHidden = document.visibilityState === 'hidden';
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') pageHiddenTracker.wasHidden = true;
  });
}

/**
 * Web Vitals Reporter Component
 *
 * Tracks Core Web Vitals (CWV) and sends them to Google Analytics and Supabase.
 * Metrics tracked:
 * - LCP (Largest Contentful Paint): Loading performance
 * - FID (First Input Delay): Interactivity
 * - CLS (Cumulative Layout Shift): Visual stability
 * - FCP (First Contentful Paint): Initial render
 * - TTFB (Time to First Byte): Server response time
 * - INP (Interaction to Next Paint): Responsiveness (new Core Web Vital)
 */

// Get device type from user agent
function getDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const ua = navigator.userAgent;
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
    return 'tablet';
  }
  if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(ua)) {
    return 'mobile';
  }
  return 'desktop';
}

// Get connection type if available
function getConnectionType(): string | null {
  if (typeof window === 'undefined') return null;
  if ('connection' in navigator) {
    const conn = (navigator as Navigator & { connection?: { effectiveType?: string } }).connection;
    return conn?.effectiveType || null;
  }
  return null;
}

function getNavigationTiming(): Record<string, number> | null {
  if (typeof performance === 'undefined') return null;
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (!nav) return null;

  return {
    redirect: nav.redirectEnd - nav.redirectStart,
    dns: nav.domainLookupEnd - nav.domainLookupStart,
    connect: nav.connectEnd - nav.connectStart,
    tls: nav.secureConnectionStart > 0 ? nav.connectEnd - nav.secureConnectionStart : 0,
    request: nav.responseStart - nav.requestStart,
    response: nav.responseEnd - nav.responseStart,
    domInteractive: nav.domInteractive,
    domContentLoaded: nav.domContentLoadedEventEnd,
    loadEventEnd: nav.loadEventEnd,
  };
}

// Get or create session ID (persists for 30 minutes)
function getSessionId(): string {
  if (typeof window === 'undefined') return 'server';
  const SESSION_KEY = 'web_vitals_session';
  const SESSION_DURATION = 30 * 60 * 1000; // 30 minutes

  const stored = sessionStorage.getItem(SESSION_KEY);
  if (stored) {
    try {
      const { id, timestamp } = JSON.parse(stored);
      if (Date.now() - timestamp < SESSION_DURATION) {
        return id;
      }
    } catch (e) {
      // Invalid stored session, create new one
    }
  }

  const newSessionId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({
    id: newSessionId,
    timestamp: Date.now()
  }));
  return newSessionId;
}

/**
 * Persist one metric to `public.web_vitals`.
 *
 * Extracted so the INP path can reuse it: INP is reported through
 * `web-vitals/attribution` rather than `useReportWebVitals`, because Next
 * bundles its own copy of web-vitals with attribution stripped out — there is no
 * way to merge the two after the fact (the metric `id`s come from different
 * library instances and do not match).
 */
interface ReportableMetric {
  name: string;
  value: number;
  rating?: string;
  delta: number;
  id: string;
  navigationType?: string;
}

function sendToSupabase(
  metric: ReportableMetric,
  perfVariant: string | null | undefined,
  extraMetadata?: Record<string, unknown>,
): void {
  const data = {
    metric_name: metric.name,
    metric_value: metric.value,
    metric_rating: metric.rating || 'poor',
    page_url: hideUrlSecrets(window.location.href),
    page_path: window.location.pathname,
    device_type: getDeviceType(),
    connection_type: getConnectionType(),
    navigation_type: metric.navigationType,
    session_id: getSessionId(),
    user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
    metadata: {
      id: metric.id,
      navigationType: metric.navigationType,
      delta: metric.delta,
      perfVariant,
      navigationTiming: getNavigationTiming(),
      ...extraMetadata,
    },
  };

  // Fire and forget - don't block user experience
  fetch('/api/web-vitals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    keepalive: true,
  }).catch(() => {
    // Silently fail - tracking should never break the app
  });
}

// Page-wide, not per mount: each remount registered new observers and the same CLS/INP
// landed 2-6 times in the table.
const reported = { current: new Set<string>() };
let observing = false;

export function WebVitalsReporter() {

  // INP and CLS with attribution. `useReportWebVitals` cannot supply this — Next
  // bundles web-vitals without the attribution build — so both are reported from
  // here instead, and skipped in the callback below.
  useEffect(() => {
    if (observing) return;
    observing = true;
    try {
      onINP((metric) => {
        const key = `INP-${metric.id}`;
        if (reported.current.has(key)) return;
        reported.current.add(key);
        sendToSupabase(metric, getPerfVariant(), {
          inpAttribution: summarizeInpAttribution(metric.attribution),
        });
      });
      onCLS((metric) => {
        const key = `CLS-${metric.id}`;
        if (reported.current.has(key)) return;
        reported.current.add(key);
        const a = metric.attribution;
        sendToSupabase(metric, getPerfVariant(), {
          clsAttribution: {
            target: a.largestShiftTarget?.slice(0, 120),
            time: a.largestShiftTime === undefined ? undefined : Math.round(a.largestShiftTime),
            value: a.largestShiftValue,
            loadState: a.loadState,
          },
        });
      });
    } catch {
      // Older browsers lack the entry types web-vitals needs; INP and CLS simply
      // go unreported rather than breaking the page.
    }
  }, []);

  useReportWebVitals((metric) => {
    // Drop backgrounded-tab LCP entirely (GA + Supabase) — see pageHiddenTracker.
    if (metric.name === 'LCP' && pageHiddenTracker.wasHidden) return;
    const perfVariant = getPerfVariant();
    // Send to Google Analytics
    trackEvent('web_vitals', {
      metric_name: metric.name,
      metric_value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
      metric_rating: metric.rating,
      metric_delta: Math.round(metric.delta),
      metric_id: metric.id,
      perf_variant: perfVariant || 'control',
    });

    // Log to console in development for debugging
    if (process.env.NODE_ENV === 'development') {
      console.log('[Web Vitals]', {
        name: metric.name,
        value: metric.value,
        rating: metric.rating,
        delta: metric.delta,
        device: getDeviceType(),
        connection: getConnectionType(),
      });
    }

    // Send to Supabase for persistent storage and admin dashboard (only once per metric)
    const metricKey = `${metric.name}-${metric.id}`;
    if (!reported.current.has(metricKey)) {
      reported.current.add(metricKey);

      // INP and CLS are reported by the attribution effect above, which carries
      // the slow interaction or shifted element. Skip them here or the row lands
      // twice, once without attribution.
      if (metric.name !== 'INP' && metric.name !== 'CLS') sendToSupabase(metric, perfVariant);
    }

    // Send to custom endpoint if configured (for advanced analytics)
    if (process.env.NEXT_PUBLIC_WEB_VITALS_ENDPOINT) {
      const body = JSON.stringify({
        name: metric.name,
        value: metric.value,
        rating: metric.rating,
        delta: metric.delta,
        id: metric.id,
        url: hideUrlSecrets(window.location.href),
        timestamp: Date.now(),
      });

      // Use sendBeacon if available, otherwise fetch
      if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
        navigator.sendBeacon(process.env.NEXT_PUBLIC_WEB_VITALS_ENDPOINT, body);
      } else {
        fetch(process.env.NEXT_PUBLIC_WEB_VITALS_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
          keepalive: true,
        }).catch(console.error);
      }
    }
  });

  return null;
}

/**
 * Web Vitals thresholds for rating metrics
 * Based on Chrome User Experience Report (CrUX) percentiles
 */
export const WEB_VITALS_THRESHOLDS = {
  LCP: {
    good: 2500, // 2.5s
    needsImprovement: 4000, // 4s
  },
  FID: {
    good: 100, // 100ms
    needsImprovement: 300, // 300ms
  },
  CLS: {
    good: 0.1,
    needsImprovement: 0.25,
  },
  FCP: {
    good: 1800, // 1.8s
    needsImprovement: 3000, // 3s
  },
  TTFB: {
    good: 800, // 800ms
    needsImprovement: 1800, // 1.8s
  },
  INP: {
    good: 200, // 200ms
    needsImprovement: 500, // 500ms
  },
};

/**
 * Hook to manually track performance metrics
 */
export function usePerformanceMetrics() {
  useEffect(() => {
    // Track long tasks (tasks that block main thread > 50ms)
    if (!('PerformanceObserver' in window)) {
      return;
    }

    let longTaskObserver: PerformanceObserver | null = null;
    try {
      longTaskObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration > 50) {
            trackEvent('long_task', {
              duration: Math.round(entry.duration),
              name: entry.name,
            });
          }
        }
      });
      longTaskObserver.observe({ entryTypes: ['longtask'] });
    } catch {
      // longtask not supported in this browser
    }

    return () => {
      longTaskObserver?.disconnect();
    };
  }, []);
}

export default WebVitalsReporter;
