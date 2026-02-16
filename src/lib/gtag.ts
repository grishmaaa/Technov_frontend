/**
 * Google Analytics 4 helper for SPA route tracking.
 *
 * GA4 is loaded via index.html script tag. This module provides
 * typed wrappers for gtag() calls within the React app.
 *
 * GA4 only fires page_view on initial load. For React Router
 * route changes, we must manually send page_view events.
 */

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
  }
}

function isGtagAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.gtag === 'function';
}

/**
 * Send a page_view event to GA4 on SPA route change.
 */
export function trackPageView(path: string) {
  if (!isGtagAvailable()) return;
  window.gtag!('event', 'page_view', {
    page_path: path,
    page_location: window.location.href,
  });
}

/**
 * Send a custom GA4 event (for conversion tracking).
 */
export function trackGA4Event(eventName: string, params?: Record<string, any>) {
  if (!isGtagAvailable()) return;
  window.gtag!('event', eventName, params);
}
