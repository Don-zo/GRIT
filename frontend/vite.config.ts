import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

import { sentryVitePlugin } from "@sentry/vite-plugin";

const { VITE_SENTRY_DSN, VITE_SENTRY_RELEASE, SENTRY_AUTH_TOKEN, SENTRY_ORG, SENTRY_PROJECT } = process.env;
const upload = Boolean(VITE_SENTRY_DSN && VITE_SENTRY_RELEASE && SENTRY_AUTH_TOKEN && SENTRY_ORG && SENTRY_PROJECT);

export default defineConfig({
  build: { sourcemap: upload ? "hidden" : false },
  plugins: [
    react(),
    tailwindcss(),
    upload && sentryVitePlugin({
      authToken: SENTRY_AUTH_TOKEN,
      org: SENTRY_ORG,
      project: SENTRY_PROJECT,
      telemetry: false,
      release: { name: VITE_SENTRY_RELEASE },
      sourcemaps: { filesToDeleteAfterUpload: ["./dist/**/*.map"] },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
