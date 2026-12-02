import { captureException, dedupeIntegration, globalHandlersIntegration, init, reactErrorHandler } from "@sentry/react";
import { sanitizeEvent } from "./sentryEvent";

const enabled = import.meta.env.PROD && !!import.meta.env.VITE_SENTRY_DSN;

if (enabled) {
  init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    release: import.meta.env.VITE_SENTRY_RELEASE,
    environment: "production",
    defaultIntegrations: false,
    integrations: [globalHandlersIntegration(), dedupeIntegration()],
    sendDefaultPii: false,
    transportOptions: { fetchOptions: { referrerPolicy: "no-referrer" } },
    beforeSend: sanitizeEvent,
  });
}

export const rootErrorHandlers = enabled ? {
  onCaughtError: reactErrorHandler(),
  onUncaughtError: reactErrorHandler(),
  onRecoverableError: reactErrorHandler(),
} : undefined;

// React already reports render errors through onCaughtError.
export const reportRouterError = enabled
  ? (error: unknown, info: { errorInfo?: unknown }) => {
      if (!info.errorInfo && error instanceof Error) captureException(error);
    }
  : undefined;
