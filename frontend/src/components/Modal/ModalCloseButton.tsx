import { X } from "lucide-react";
import { useModalContext } from "./index";

type ModalCloseButtonProps = {
  className?: string;
};

export function ModalCloseButton({ className = "" }: ModalCloseButtonProps) {
  const { onClose } = useModalContext();
  return (
    <button
      type="button"
      onClick={onClose}
      aria-label="닫기"
      className={`absolute right-4 top-4 z-10 grid h-9 w-9 cursor-pointer place-items-center rounded-full opacity-50 outline-none transition hover:bg-current/10 hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-green-normal sm:right-5 sm:top-5 ${className}`}
    >
      <X size={20} strokeWidth={1.75} />
    </button>
  );
}
