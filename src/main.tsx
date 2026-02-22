import { createRoot } from "react-dom/client";
import * as Sentry from "@sentry/react";
import App from "./App.tsx";
import "./index.css";
import { initPostHog } from "./lib/posthog";

// Initialize Sentry
if (import.meta.env.VITE_SENTRY_DSN) {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    environment: import.meta.env.MODE,
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration(),
    ],
    // Performance Monitoring
    tracesSampleRate: import.meta.env.PROD ? 0.1 : 1.0,
    // Session Replay
    replaysSessionSampleRate: 0.1, // 10% of sessions
    replaysOnErrorSampleRate: 1.0, // 100% of sessions with errors
  });
}

// Initialize PostHog
initPostHog();

createRoot(document.getElementById("root")!).render(
  <Sentry.ErrorBoundary
    fallback={({ error }) => (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <h1>Oops! Something went wrong</h1>
        <p>We've been notified and are working on a fix.</p>
        <details style={{ marginTop: "20px", textAlign: "left" }}>
          <summary>Error details</summary>
          <pre style={{ overflow: "auto" }}>{(error as Error)?.message}</pre>
        </details>
        <button onClick={() => window.location.reload()}>Reload Page</button>
      </div>
    )}
  >
    <App />
  </Sentry.ErrorBoundary>
);
