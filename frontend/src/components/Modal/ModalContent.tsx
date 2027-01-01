import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

type ModalContentProps = {
  children: ReactNode;
  className?: string;
  tone?: "dark" | "light";
};

const toneClasses = {
  dark: "bg-[#2a2d36] bg-gradient-to-b from-white/[0.04] to-transparent to-40% text-white ring-white/[0.08]",
  light: "bg-[#f6f7f6] text-gray-darkest ring-black/5",
};

export function ModalContent({
  children,
  className = "w-[440px]",
  tone = "dark",
}: ModalContentProps) {
  const reduceMotion = useReducedMotion();
  const closed = reduceMotion
    ? { opacity: 0 }
    : { opacity: 0, y: 14, scale: 0.97 };

  return (
    <motion.div
      variants={{ closed, open: { opacity: 1, y: 0, scale: 1 } }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className={`relative flex max-h-full max-w-full flex-col overflow-hidden rounded-3xl shadow-[0_32px_80px_-16px_rgba(0,0,0,0.6)] ring-1 ring-inset ${toneClasses[tone]} ${className}`}
    >
      {children}
    </motion.div>
  );
}
