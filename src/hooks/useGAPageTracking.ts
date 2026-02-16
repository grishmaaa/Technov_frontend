import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { trackPageView } from '@/lib/gtag';

/**
 * Sends a GA4 page_view on every React Router route change.
 * Must be rendered inside <BrowserRouter>.
 */
export function useGAPageTracking() {
  const location = useLocation();

  useEffect(() => {
    trackPageView(location.pathname + location.search);
  }, [location]);
}
