import { rootErrorHandlers, reportRouterError } from "./sentry";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Toaster } from "sonner";
import { ToastProvider } from "@/contexts/ToastContext";
import "@/index.css";
import { router } from "@/routes";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!, rootErrorHandlers).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <RouterProvider router={router} onError={reportRouterError} />
      </ToastProvider>
      <Toaster position="top-right" richColors />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </StrictMode>,
);
