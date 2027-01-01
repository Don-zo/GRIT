import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, TriangleAlert } from "lucide-react";

export type ToastPayload = {
  key: number;
  text: string;
  variant: "success" | "error";
};

type ToastProps = {
  toast: ToastPayload | null;
  onClear: () => void;
};

export default function Toast({ toast, onClear }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(onClear, 2800);
    return () => window.clearTimeout(id);
  }, [toast, onClear]);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-20 z-[var(--z-toast)] flex justify-center px-4 md:top-24"
      aria-live={toast?.variant === "error" ? "assertive" : "polite"}
    >
      <AnimatePresence mode="wait">
        {toast ? (
          <motion.div
            key={toast.key}
            role={toast.variant === "error" ? "alert" : "status"}
            initial={{ opacity: 0, y: -14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="flex max-w-[min(100%,26rem)] items-center gap-2.5 rounded-3xl bg-[#31353f]/90 py-2 pl-2 pr-5 text-white shadow-[0_16px_44px_-10px_rgba(0,0,0,0.55)] ring-1 ring-inset ring-white/10 backdrop-blur-xl"
          >
            <span
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${
                toast.variant === "success"
                  ? "bg-green-normal text-green-darkest"
                  : "bg-tomato text-white"
              }`}
              aria-hidden
            >
              {toast.variant === "success" ? (
                <Check size={15} strokeWidth={2.75} />
              ) : (
                <TriangleAlert size={14} strokeWidth={2.25} />
              )}
            </span>
            <span className="min-w-0 break-keep text-bodyMd font-medium leading-snug">
              {toast.text}
            </span>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
