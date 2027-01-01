import type { ReactNode } from "react";

type ModalFooterProps = {
  children: ReactNode;
  className?: string;
};

export function ModalFooter({ children, className = "" }: ModalFooterProps) {
  return (
    <div className={`flex shrink-0 gap-2.5 px-6 pb-6 sm:px-7 sm:pb-7 ${className}`}>
      {children}
    </div>
  );
}
