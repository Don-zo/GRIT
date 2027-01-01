import { motion } from "motion/react";
import { useModalContext } from "./index";

type ModalOverlayProps = {
  className?: string;
};

export function ModalOverlay({ className = "" }: ModalOverlayProps) {
  const { onClose } = useModalContext();

  return (
    <motion.button
      type="button"
      tabIndex={-1}
      aria-label="오버레이 닫기"
      variants={{ closed: { opacity: 0 }, open: { opacity: 1 } }}
      transition={{ duration: 0.18 }}
      className={`absolute inset-0 bg-[#0d0f14]/65 backdrop-blur-[6px] ${className}`}
      onClick={onClose}
    />
  );
}
