import type { ErrorEvent } from "@sentry/react";

// Keep only Vite bundle locations. Page URLs may contain OAuth codes or IDs.
function bundleUrl(value?: string) {
  if (!value) return;
  try {
    const url = new URL(value, location.origin);
    if (url.origin === location.origin && /^\/assets\/[\w.-]+\.js$/.test(url.pathname)) {
      return url.origin + url.pathname;
    }
  } catch {
    return;
  }
}

const errorTypes = new Set([
  "TypeError", "ReferenceError", "SyntaxError", "RangeError", "URIError",
  "EvalError", "AggregateError", "DOMException", "AxiosError",
]);

// Free-form exception messages and SDK context can contain user input.
export function sanitizeEvent(event: ErrorEvent): ErrorEvent | null {
  if (!event.exception?.values?.length) return null;
  return {
    type: event.type,
    event_id: event.event_id,
    timestamp: event.timestamp,
    platform: event.platform,
    release: event.release,
    environment: event.environment,
    level: event.level,
    exception: {
      values: event.exception.values.map(({ type, stacktrace, mechanism }) => ({
        type: type && errorTypes.has(type) ? type : "Error",
        value: "Frontend exception",
        mechanism: mechanism && { type: mechanism.type, handled: mechanism.handled },
        stacktrace: stacktrace && {
          frames: stacktrace.frames?.flatMap(({ filename, lineno, colno, in_app }) => {
            const file = bundleUrl(filename);
            return file ? [{ filename: file, lineno, colno, in_app }] : [];
          }),
        },
      })),
    },
    debug_meta: {
      images: event.debug_meta?.images?.flatMap(image => {
        if (image.type !== "sourcemap") return [];
        const file = bundleUrl(image.code_file);
        return file ? [{ type: image.type, code_file: file, debug_id: image.debug_id }] : [];
      }),
    },
  };
}
