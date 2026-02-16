import posthog from 'posthog-js';

/**
 * Initialize PostHog analytics
 * Only initializes if VITE_POSTHOG_KEY is provided
 */
export function initPostHog() {
    const apiKey = import.meta.env.VITE_POSTHOG_KEY;
    const apiHost = import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com';

    if (!apiKey) {
        console.warn('VITE_POSTHOG_KEY not set - analytics disabled');
        return;
    }

    try {
        posthog.init(apiKey, {
            api_host: apiHost,

            // Autocapture settings
            capture_pageview: true, // Automatically capture page views
            capture_pageleave: true, // Capture when users leave pages
            autocapture: true, // Auto-capture clicks, form submissions, etc.

            // Session recording (optional - can be expensive)
            disable_session_recording: import.meta.env.PROD ? false : true,

            // Performance
            loaded: (posthog) => {
                if (import.meta.env.DEV) {
                    console.log('PostHog initialized');
                }
            },
        });
    } catch (error) {
        console.error('Failed to initialize PostHog:', error);
    }
}

/**
 * Track a custom event
 */
export function trackEvent(eventName: string, properties?: Record<string, any>) {
    if (!import.meta.env.VITE_POSTHOG_KEY) return;

    try {
        posthog.capture(eventName, properties);
    } catch (error) {
        console.error('Failed to track event:', error);
    }
}

/**
 * Identify a user
 */
export function identifyUser(userId: string, properties?: Record<string, any>) {
    if (!import.meta.env.VITE_POSTHOG_KEY) return;

    try {
        posthog.identify(userId, properties);
    } catch (error) {
        console.error('Failed to identify user:', error);
    }
}

/**
 * Reset PostHog (call on logout)
 */
export function resetPostHog() {
    if (!import.meta.env.VITE_POSTHOG_KEY) return;

    try {
        posthog.reset();
    } catch (error) {
        console.error('Failed to reset PostHog:', error);
    }
}

export default posthog;
