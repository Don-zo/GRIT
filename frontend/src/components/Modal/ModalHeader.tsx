import type { ReactNode } from "react";

type ModalHeaderProps = {
  children: ReactNode;
  className?: string;
};

export function ModalHeader({ children, className = "" }: ModalHeaderProps) {
  return (
    <div className={`shrink-0 px-6 pr-16 pt-6 sm:px-7 sm:pr-16 sm:pt-7 ${className}`}>
      {children}
    </div>
  );
}
