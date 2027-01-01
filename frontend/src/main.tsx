import { rootErrorHandlers, reportRouterError } from "./sentry";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Check, TriangleAlert } from "lucide-react";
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
      <Toaster
        position="top-center"
        offset={96}
        mobileOffset={80}
        icons={{
          success: <Check size={15} strokeWidth={2.75} />,
          error: <TriangleAlert size={14} strokeWidth={2.25} />,
        }}
        toastOptions={{
          unstyled: true,
          classNames: {
            toast:
              "inset-x-0 mx-auto flex w-fit max-w-full items-center gap-2.5 rounded-3xl bg-[#31353f]/90 py-2 pl-2 pr-5 font-sans text-white shadow-[0_16px_44px_-10px_rgba(0,0,0,0.55)] ring-1 ring-inset ring-white/10 backdrop-blur-xl",
            title: "break-keep text-bodyMd font-medium leading-snug",
            description: "break-keep text-bodySm text-white/60",
            success:
              "[&_[data-icon]]:bg-green-normal [&_[data-icon]]:text-green-darkest",
            error: "[&_[data-icon]]:bg-tomato",
            icon: "grid h-7 w-7 shrink-0 place-items-center rounded-full",
          },
        }}
      />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </StrictMode>,
);
